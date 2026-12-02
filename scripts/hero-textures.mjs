/* Genera el mármol del hero: node scripts/hero-textures.mjs → public/hero/marmol.webp
 * Mármol beige cálido con nubes alargadas y vetas verde oscuro y ocre dorado. Las vetas son
 * trazos que avanzan, se ramifican y se desvanecen, para que el navegador solo pinte una
 * imagen liviana. */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

function draw() {
  const WIDTH = 1600;
  const TALL = 1100;
  let state = 11;
  const grid = Array.from({ length: 256 * 256 }, () => (state = (state * 16807) % 2147483647) / 2147483647);
  const smooth = (t) => t * t * (3 - 2 * t);
  const at = (x, y) => grid[(y & 255) * 256 + (x & 255)];
  const noise = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = smooth(x - xi);
    const v = smooth(y - yi);
    const top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * u;
    const bottom = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * u;
    return top + (bottom - top) * v;
  };
  const fbm = (x, y, octaves = 5) => {
    let sum = 0;
    let weight = 0.5;
    let total = 0;
    for (let i = 0; i < octaves; i += 1) {
      sum += noise(x, y) * weight;
      total += weight;
      weight *= 0.5;
      const nx = x * 1.9 + y * 0.45 + 17.3;
      y = y * 1.9 - x * 0.45 + 9.1;
      x = nx;
    }
    return sum / total;
  };
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const layer = () => Object.assign(document.createElement("canvas"), { width: WIDTH, height: TALL });

  const canvas = layer();
  const context = canvas.getContext("2d");
  const image = context.createImageData(WIDTH, TALL);

  // Piedra de fondo: manchas estiradas en la misma diagonal que las vetas.
  const angle = -0.6;
  for (let py = 0; py < TALL; py += 1) {
    for (let px = 0; px < WIDTH; px += 1) {
      const along = (px * Math.cos(angle) + py * Math.sin(angle)) / 520;
      const across = (py * Math.cos(angle) - px * Math.sin(angle)) / 250;
      const bend = fbm(along * 1.3 + 4, across * 1.3 + 8) - 0.5;
      const u = along + bend * 0.8;
      const v = across + bend * 1.2;
      let color = mix([184, 157, 115], [147, 117, 77], clamp((fbm(u, v, 6) - 0.4) * 2.8));
      color = mix(color, [205, 184, 146], clamp((fbm(u * 1.4 + 31, v * 1.4 + 7, 6) - 0.5) * 3.2));
      color = mix(color, [122, 89, 52], clamp((fbm(u * 2.2 + 3, v * 2.2 + 40, 6) - 0.57) * 2.6) * 0.75);
      color = mix(color, [100, 106, 78], clamp((fbm(u * 1.1 + 90, v * 1.5 + 13) - 0.58) * 2.8) * 0.4);
      // Cristales de la piedra.
      const grain = (fbm(px / 9, py / 9, 3) - 0.5) * 22 + (noise(px / 1.7, py / 1.7) - 0.5) * 9;
      image.data.set([color[0] + grain, color[1] + grain, color[2] + grain * 0.8, 255], (py * WIDTH + px) * 4);
    }
  }
  context.putImageData(image, 0, 0);

  // Una veta es una grieta fractal: cada tramo se parte por la mitad y se desvía al azar,
  // lo que da quiebres a varias escalas en vez de curvas lisas.
  const crack = (from, to, rough) => {
    let line = [from, to];
    for (let level = 0; level < 9; level += 1) {
      const next = [line[0]];
      for (let i = 1; i < line.length; i += 1) {
        const [ax, ay] = line[i - 1];
        const [bx, by] = line[i];
        const long = Math.hypot(bx - ax, by - ay);
        if (long > 6) {
          const off = (random() - 0.5) * long * rough;
          next.push([(ax + bx) / 2 - ((by - ay) / long) * off, (ay + by) / 2 + ((bx - ax) / long) * off]);
        }
        next.push(line[i]);
      }
      line = next;
    }
    return line;
  };

  // Grosor y opacidad cambian a lo largo; de la veta principal salen ramas finas.
  const vein = (from, to, width, depth = 0, paths = []) => {
    const line = crack(from, to, depth ? 0.5 : 0.42);
    const seed = random() * 200;
    paths.push(
      line.map(([x, y], i) => {
        const swell = 0.15 + clamp(fbm(seed + i / 14, seed) * 2.2 - 0.6) ** 2 * 3.4;
        const fade = Math.min(1, depth ? (line.length - i) / (line.length * 0.7) : 1);
        return { x, y, w: width * swell * (0.4 + fade * 0.6), a: fade * clamp(fbm(seed, i / 22) * 2.6 - 0.6) };
      }),
    );
    if (depth < 2) {
      const heading = Math.atan2(to[1] - from[1], to[0] - from[0]);
      for (let k = 0; k < (depth ? 2 : 7); k += 1) {
        const start = line[Math.floor(random() * line.length)];
        const angle = heading + (random() < 0.5 ? -1 : 1) * (0.2 + random() * 0.55);
        const reach = (depth ? 60 : 120) + random() * (depth ? 90 : 240);
        vein(start, [start[0] + Math.cos(angle) * reach, start[1] + Math.sin(angle) * reach], width * 0.4, depth + 1, paths);
      }
    }
    return paths;
  };

  // Cada pasada se dibuja aparte y se funde entera, con su propio desenfoque.
  const stroke = (paths, color, scale, alpha, blur, shift = 0) => {
    const pass = layer();
    const pen = pass.getContext("2d");
    pen.strokeStyle = color;
    pen.lineCap = "round";
    for (const points of paths) {
      for (let i = 1; i < points.length; i += 1) {
        pen.globalAlpha = points[i].a;
        pen.lineWidth = Math.max(0.3, points[i].w * scale);
        pen.beginPath();
        pen.moveTo(points[i - 1].x + shift, points[i - 1].y + shift * 0.5);
        pen.lineTo(points[i].x + shift, points[i].y + shift * 0.5);
        pen.stroke();
      }
    }
    context.globalAlpha = alpha;
    context.filter = `blur(${blur}px)`;
    context.drawImage(pass, 0, 0);
    context.filter = "none";
    context.globalAlpha = 1;
  };

  const green = [
    ...vein([-60, 600], [820, -60], 3.4),
    ...vein([430, 1160], [1660, 240], 3),
    ...vein([-60, 1060], [330, 760], 1.8),
  ];
  const gold = [...vein([-40, 330], [420, -40], 1.5), ...vein([760, 1150], [1650, 560], 1.8), ...vein([560, 520], [1180, 60], 1.1)];

  stroke(green, "#6a7048", 14, 0.34, 24);
  stroke(green, "#4a5a3a", 4.5, 0.4, 8);
  stroke(green, "#f2e5c6", 2.6, 0.4, 3.5, 9);
  stroke(green, "#2f4a34", 2, 0.5, 2);
  stroke(green, "#162d20", 0.8, 0.92, 0.5);
  stroke(green, "#33503a", 0.35, 0.55, 0.6, -11);
  stroke(gold, "#b4853a", 11, 0.3, 17);
  stroke(gold, "#9a6c28", 2.4, 0.5, 2.5);
  stroke(gold, "#80561c", 0.9, 0.9, 0.5);
  stroke(gold, "#e6c27a", 0.4, 0.8, 0.4, 1);
  stroke(green, "#a8782c", 0.4, 0.7, 0.5, -4);

  return canvas.toDataURL("image/webp", 0.76);
}

const browser = await chromium.launch();
const page = await browser.newPage();
const url = await page.evaluate(draw);
const folder = path.join(import.meta.dirname, "..", "public", "hero");
fs.mkdirSync(folder, { recursive: true });
const bytes = Buffer.from(url.split(",")[1], "base64");
fs.writeFileSync(path.join(folder, "marmol.webp"), bytes);
console.log("marmol", Math.round(bytes.length / 1024), "KB");
await browser.close();
process.exit(0);
