// Regenerates the pictures of the in-app tutorials.
//   pnpm dev   (in another terminal)
//   node scripts/tutorials/capture.mjs
// The backend is faked in the browser: no real client data ever appears and
// nothing is written anywhere.
import { writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const VIEWPORT = { width: 375, height: 640 };

const day = (offset) =>
  new Date(Date.now() + offset * 86_400_000).toISOString();
const dateKey = (offset) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(
    new Date(Date.now() + offset * 86_400_000),
  );

const order = (status, code) => ({
  id: code,
  code,
  status,
  clientId: null,
  clientName: "Clienta de ejemplo",
  phone: "573000000000",
  lid: null,
  request: null,
  notes: null,
  total: 98000,
  priceHeldUntil: null,
  proofImageUrl: "https://example.test/comprobante.jpg",
  proofAmount: 98000,
  proofReceivedAt: day(0),
  amountMatches: true,
  rejectionReason: null,
  fulfillment: "RECOGER",
  paymentMethod: "TRANSFERENCIA",
  deliveryAddress: null,
  verifiedAt: null,
  deliveredAt: null,
  cancelledAt: null,
  createdAt: day(0),
  updatedAt: day(0),
  items: [
    {
      id: "i1",
      productName: "Shampoo hidratante",
      presentation: "500 ml",
      quantity: 1,
      unitPrice: 98000,
      promoPrice: null,
      promotion: null,
      priced: true,
    },
  ],
});

const categories = [
  { id: "cat1", name: "Spa Capilar", slug: "spa", isActive: true },
];
const treatments = [
  {
    id: "t1",
    name: "Hidratación profunda",
    categoryId: "cat1",
    isActive: true,
  },
];
const templates = [
  {
    code: "PROMO",
    name: "promocion",
    description: "Anunciar una promoción",
    configured: true,
    needsPromotion: false,
    needsVisit: false,
    body: "Hola {{nombre}}, este mes tenemos algo para ti.",
  },
  {
    code: "REACTIVAR",
    name: "reactivacion",
    description: "Invitar a volver",
    configured: true,
    needsPromotion: false,
    needsVisit: false,
    body: "Hola {{nombre}}, hace tiempo no te vemos.",
  },
];
const settings = {
  sendWindows: [{ startMinute: 540, endMinute: 1140 }],
  maxPerDay: 40,
  marketingCooldownDays: 15,
};
const audience = {
  total: 24,
  excluded: { withoutWhatsapp: 0, withoutConsent: 2, recentlyMessaged: 1 },
  sample: [],
};

function respond(path, query) {
  if (path.endsWith("/auth/me"))
    return {
      id: "u1",
      email: "ejemplo@leonice.test",
      name: "Ejemplo",
      role: "ADMIN",
    };
  if (path.endsWith("/product-orders/summary"))
    return {
      counts: {
        PENDIENTE_PAGO: 0,
        PAGO_EN_REVISION: 1,
        PAGADO: 1,
        ENTREGADO: 3,
        CANCELADO: 0,
      },
      toVerify: 1,
      awaitingPayment: 0,
      toDeliver: 1,
    };
  if (path.endsWith("/product-orders")) {
    const paid = query.get("status") === "PAGADO";
    return {
      items: [
        order(paid ? "PAGADO" : "PAGO_EN_REVISION", paid ? "A102" : "A103"),
      ],
      total: 1,
      page: 1,
      pageSize: 50,
    };
  }
  if (path.endsWith("/categories/admin") || path.endsWith("/categories"))
    return categories;
  if (path.endsWith("/treatments/admin") || path.endsWith("/treatments"))
    return treatments;
  if (path.endsWith("/campaigns/templates")) return templates;
  if (path.endsWith("/automation-rules/templates"))
    return [
      {
        code: "MANTENIMIENTO",
        label: "Recordar el mantenimiento",
        description: "Invita a volver",
        body: "Hola {{nombre}}, ya es hora de tu mantenimiento.",
        needsPromotion: false,
      },
    ];
  if (path.endsWith("/automatic-messages"))
    return {
      data: [],
      pagination: { page: 1, pageSize: 20, total: 0, totalPages: 1 },
    };
  if (path.endsWith("/campaigns/settings")) return settings;
  if (path.endsWith("/campaigns/estimate"))
    return {
      audience,
      schedule: { count: 24, firstAt: day(0), lastAt: day(1), days: 1 },
      settings,
    };
  if (path.endsWith("/audiences/preview")) return audience;
  if (path.endsWith("/admin-notification-recipients"))
    return [
      {
        id: "r1",
        name: "Recepción",
        phone: "573000000001",
        email: null,
        isActive: true,
        createdAt: day(-30),
        updatedAt: day(-30),
      },
    ];
  if (path.endsWith("/overview"))
    return {
      reachable: true,
      health: { status: "ok" },
      connection: {
        id: "c",
        name: "spa",
        phoneNumber: "573000000009",
        status: "CONNECTED",
        warmupLevel: "TRUSTED",
        campaignPolicy: "INBOUND_ONLY",
        inboundLookbackDays: 180,
      },
      connectionHealth: null,
      bot: { status: "ACTIVE", humanTakeoverMinutes: 30 },
      errors: {},
      templates: [],
      systemPause: { paused: false, pausedAt: null },
    };
  if (path.endsWith("/conversations"))
    return { data: [], meta: { total: 0, page: 1 } };
  if (path.endsWith("/contacts"))
    return { data: [], meta: { total: 0, page: 1 } };
  if (
    /\/(promotions|promo-events|campaigns|testimonials\/admin|automation-rules|automation-rules\/templates|products\/admin|products\/categories\/admin|escalation-contacts)$/.test(
      path,
    )
  )
    return [];
  // Anything else fails on purpose: the panel copes with an error, not with
  // data of the wrong shape.
  return undefined;
}

const click = (name) => (page) =>
  page.getByRole("button", { name }).first().click();
const next = (page) => page.locator('[data-tour="step-next"]').click();
const fill = (selector, value) => (page) => page.locator(selector).fill(value);
const select = (selector, index) => (page) =>
  page.locator(selector).selectOption({ index });

// Each shot continues from the previous one when it has no `path`.
const SHOTS = [
  { id: "orders-1", path: "/admin/orders", target: '[data-tour="order-tabs"]' },
  { id: "orders-2", target: '[data-tour="proof"]' },
  { id: "orders-3", target: '[data-tour="verify"]' },
  {
    id: "orders-4",
    run: [(page) => page.getByRole("tab", { name: /Por entregar/ }).click()],
    target: '[data-tour="deliver"]',
  },

  {
    id: "promotions-1",
    path: "/admin/promotions",
    target: '[data-tour="create"]',
  },
  {
    id: "promotions-2",
    run: [click("Nueva promoción"), select("#promotion-category", 1)],
    target: "#promotion-category",
  },
  {
    id: "promotions-3",
    run: [
      next,
      fill("#promotion-name", "Mes del cabello"),
      fill("#promotion-discount", "15"),
    ],
    target: "#promotion-discount",
  },
  {
    id: "promotions-4",
    run: [next, fill("#promotion-to", dateKey(15))],
    target: "#promotion-to",
  },
  { id: "promotions-5", run: [next], target: '[data-tour="step-next"]' },

  { id: "events-1", path: "/admin/events", target: '[data-tour="create"]' },
  {
    id: "events-2",
    run: [
      click("Nuevo evento"),
      fill("#event-name", "Rifa de aniversario"),
      fill(
        "#event-description",
        "Cada visita en este mes te da una boleta para la rifa.",
      ),
    ],
    target: "#event-description",
  },
  {
    id: "events-3",
    run: [next, fill("#event-to", dateKey(20))],
    target: "#event-to",
  },
  {
    id: "events-4",
    run: [next, fill("#event-prizes", "Un kit de productos")],
    target: "#event-prizes",
  },
  { id: "events-5", run: [next], target: '[data-tour="step-next"]' },

  {
    id: "campaigns-1",
    path: "/admin/campaigns",
    target: '[data-tour="create"]',
  },
  {
    id: "campaigns-2",
    path: "/admin/campaigns/new",
    run: [
      fill("#campaign-name", "Invitación de este mes"),
      (page) =>
        page.getByRole("radio", { name: /Anunciar una promoción/ }).click(),
    ],
    target: '[role="radiogroup"][aria-label="Mensaje"]',
  },
  { id: "campaigns-3", run: [next], target: '[data-tour="step-next"]' },
  {
    id: "campaigns-4",
    run: [next],
    target: '[role="radiogroup"][aria-label="Ritmo de envío"]',
  },
  { id: "campaigns-5", run: [next], target: '[data-tour="launch"]' },

  {
    id: "automatic-1",
    path: "/admin/campaigns/automatic",
    target: 'nav[aria-label="Mensajes"]',
  },
  { id: "automatic-2", target: "#rule-days" },

  {
    id: "testimonials-1",
    path: "/admin/testimonials",
    target: '[data-tour="create"]',
  },
  {
    id: "testimonials-2",
    run: [
      click("Nuevo testimonio"),
      fill("#testimonial-author", "M. R."),
      fill("#testimonial-treatment", "Hidratación profunda"),
    ],
    target: "#testimonial-treatment",
  },
  {
    id: "testimonials-3",
    run: [
      next,
      fill(
        "#testimonial-quote",
        "Mi cabello quedó suave y con mucho brillo desde la primera sesión.",
      ),
    ],
    target: "#testimonial-quote",
  },
  { id: "testimonials-4", run: [next], target: '[data-tour="step-next"]' },
  {
    id: "testimonials-5",
    run: [next],
    target: 'label[for="testimonial-consent"]',
  },

  {
    id: "settings-1",
    path: "/admin/settings",
    target: '[data-tour="recipients"] ul >> nth=1',
  },
  { id: "settings-2", target: '[data-tour="add-person"]' },
  {
    id: "settings-3",
    run: [
      click("Agregar persona"),
      fill("#recipient-name", "Laura"),
      fill("#recipient-phone", "3000000000"),
    ],
    target: "#recipient-phone",
  },
  {
    id: "settings-4",
    path: "/admin/settings",
    target: 'input[type="password"] >> nth=0',
  },
];

const only = process.argv[2];
const browser = await chromium.launch({
  // Date fields follow the browser language, not the page locale.
  args: ["--lang=es-CO"],
  env: { ...process.env, LANG: "es_CO.UTF-8" },
});
const context = await browser.newContext({
  viewport: VIEWPORT,
  deviceScaleFactor: 2,
  locale: "es-CO",
  timezoneId: "America/Bogota",
  reducedMotion: "reduce",
});
await context.addInitScript(() => {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
  }).format(new Date());
  localStorage.setItem("leonice:daily-report-seen:u1", today);
});
await context.route(/\/api\/v1\//, async (route) => {
  const url = new URL(route.request().url());
  const headers = {
    "access-control-allow-origin": BASE,
    "access-control-allow-credentials": "true",
    "access-control-allow-headers": "*",
    "access-control-allow-methods": "*",
  };
  if (route.request().method() === "OPTIONS")
    return route.fulfill({ status: 204, headers });
  const data = respond(url.pathname, url.searchParams);
  if (data === undefined)
    return route.fulfill({ status: 500, headers, body: "{}" });
  return route.fulfill({
    status: 200,
    headers,
    contentType: "application/json",
    body: JSON.stringify(data),
  });
});

const page = await context.newPage();
page.setDefaultTimeout(20_000);
const shots = {};
let failed = false;

for (const shot of SHOTS) {
  if (only && !shot.id.startsWith(only)) continue;
  try {
    if (shot.path) {
      await page.goto(BASE + shot.path, { waitUntil: "networkidle" });
      await page.addStyleTag({
        // The pictures show the screen only: no dev badge, no bottom menu.
        content:
          'nextjs-portal,nav[aria-label="Navegación del panel"]{display:none!important}',
      });
      await page.waitForTimeout(2500);
      // The once-a-day summary covers the screen on a fresh browser.
      const report = page.getByRole("button", { name: "Empezar el día" });
      if (await report.isVisible()) {
        await report.click();
        await page.waitForTimeout(800);
      }
    }
    for (const action of shot.run ?? []) await action(page);
    const target = page.locator(shot.target).first();
    await target.evaluate((element) =>
      element.scrollIntoView({ block: "center" }),
    );
    await page.waitForTimeout(500);
    const box = await target.boundingBox();
    if (!box) throw new Error("target has no box");
    await page.screenshot({
      path: `public/tutorials/${shot.id}.jpg`,
      type: "jpeg",
      quality: 72,
    });
    const pad = 4;
    const clamp = (value) => Math.min(Math.max(value, 0), 1);
    const x = clamp((box.x - pad) / VIEWPORT.width);
    const y = clamp((box.y - pad) / VIEWPORT.height);
    shots[shot.id] = {
      width: VIEWPORT.width,
      height: VIEWPORT.height,
      box: {
        x: +x.toFixed(4),
        y: +y.toFixed(4),
        width: +clamp(
          Math.min((box.width + pad * 2) / VIEWPORT.width, 1 - x),
        ).toFixed(4),
        height: +clamp(
          Math.min((box.height + pad * 2) / VIEWPORT.height, 1 - y),
        ).toFixed(4),
      },
    };
    console.log("ok", shot.id);
  } catch (error) {
    failed = true;
    console.log("FAIL", shot.id, String(error).split("\n")[0]);
    await page.screenshot({
      path: `${process.env.FAIL_DIR ?? "/tmp"}/fail-${shot.id}.png`,
    });
  }
}

await browser.close();
if (!only) {
  await writeFile(
    "src/features/admin/tutorials/shots.json",
    `${JSON.stringify(shots, null, 2)}\n`,
  );
}
process.exit(failed ? 1 : 0);
