"use client";

import { useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import Link from "@/src/features/admin/components/admin-link";
import { useConduitActions } from "@/src/features/admin/hooks/use-conduit-actions";
import {
  useConduitOverview,
  useDeadLetters,
} from "@/src/features/admin/hooks/use-conduit";
import { CatalogSwitch } from "@/src/features/admin/services/components/catalog-switch";

import { ErrorPanel } from "../components/error-panel";
import { SectionCard, SkeletonRows } from "../components/section-card";
import { StatusPill } from "../components/status-pill";
import { SystemPauseButton } from "../components/system-pause-control";
import { MutedContactsDialog } from "../inbox/muted-contacts-dialog";
import {
  activeLimiter,
  connectionCopy,
  riskCopy,
} from "../lib/whatsapp-format";
import { SETTINGS_ENTRIES } from "../lib/whatsapp-pages";

const ROW =
  "flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-quaternary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tertiary sm:px-5";

function RowBody({
  title,
  description,
  status,
}: {
  title: string;
  description: string;
  status?: ReactNode;
}) {
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="font-sans text-base font-bold text-secondary">
          {title}
        </span>
        <span className="font-sans text-sm text-secondary/80">
          {description}
        </span>
        {status}
      </span>
      <ChevronRight
        className="size-5 shrink-0 text-secondary/60"
        aria-hidden="true"
      />
    </>
  );
}

export function SettingsSection() {
  const overview = useConduitOverview();
  const deadLetters = useDeadLetters(
    { requeued: false, page: 1, limit: 1 },
    { live: true },
  );
  const actions = useConduitActions();
  const [mutedOpen, setMutedOpen] = useState(false);

  if (overview.isLoading) return <SkeletonRows rows={4} height="h-24" />;
  if (overview.isError || !overview.data)
    return (
      <ErrorPanel
        error={overview.error}
        onRetry={() => void overview.refetch()}
      />
    );

  const {
    reachable,
    connection,
    connectionHealth,
    bot,
    templates,
    health,
    systemPause,
  } = overview.data;
  const copy = connectionCopy(
    connection?.status,
    reachable,
    connection?.phoneNumber,
  );
  const limiter = activeLimiter(connectionHealth);
  const risk = riskCopy(limiter?.riskLevel ?? 1);
  const missing = templates.filter((template) => !template.configured).length;
  const failed = deadLetters.data?.meta.total ?? 0;
  const botOn = bot?.status === "ACTIVE";
  // The phone being disconnected is not an internal failure.
  const degraded =
    reachable &&
    Object.entries(health?.service ?? {}).some(
      ([name, value]) =>
        name !== "whatsapp" &&
        value &&
        (value as { status: string }).status !== "ok",
    );

  const status: Record<string, ReactNode> = {
    "/admin/whatsapp/connection": (
      <StatusPill tone={copy.tone}>{copy.label}</StatusPill>
    ),
    "/admin/whatsapp/templates": missing ? (
      <StatusPill tone="red">
        Faltan {missing}: algunos avisos no salen
      </StatusPill>
    ) : null,
    "/admin/whatsapp/deliveries": failed ? (
      <StatusPill tone="red">{failed} sin enviar</StatusPill>
    ) : null,
  };

  return (
    <div className="grid grid-cols-1 items-start gap-5 desk:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="flex flex-col gap-5">
        <SectionCard
          title="Asistente automático"
          aside={
            bot && (
              <label className="flex min-h-11 cursor-pointer items-center gap-2 font-sans text-base font-bold text-secondary">
                {botOn ? "Encendido" : "Apagado"}
                <CatalogSwitch
                  checked={botOn}
                  disabled={actions.busy.has("bot")}
                  label={
                    botOn ? "Apagar el asistente" : "Encender el asistente"
                  }
                  onChange={(next) => void actions.toggleBot(next)}
                />
              </label>
            )
          }
        >
          <p className="font-sans text-base text-secondary/80">
            {!bot
              ? "No se pudo leer el estado del asistente."
              : botOn
                ? `Responde solo a las clientas. Cuando alguien del equipo escribe en un chat, se calla ${bot.humanTakeoverMinutes} minutos.`
                : "Las clientas no reciben respuesta automática. Los recordatorios sí se envían."}
          </p>
        </SectionCard>

        {systemPause && (
          <SectionCard title="Pausar todo">
            <p className="font-sans text-base text-secondary/80">
              {systemPause.paused
                ? "El sistema está en pausa: no sale nada automático. Los mensajes siguen llegando y puedes responder a mano."
                : "Detiene el asistente, los recordatorios, las confirmaciones y las campañas. Úsalo solo si algo está enviando mal."}
            </p>
            <div className="flex">
              <SystemPauseButton />
            </div>
          </SectionCard>
        )}
      </div>

      <div className="flex flex-col gap-4">
        {(degraded || (limiter && risk.tone !== "green")) && (
          <p
            className={cn(
              "rounded-2xl border px-4 py-3 font-sans text-sm",
              risk.tone === "red"
                ? "border-red-300 bg-red-50 text-red-800"
                : "border-amber-300 bg-amber-50 text-amber-900",
            )}
          >
            {degraded &&
              "El servicio de WhatsApp reporta fallas internas: algunos envíos pueden demorarse. "}
            {risk.tone !== "green" && `${risk.label}: ${risk.description}`}
          </p>
        )}
        <ul className="divide-y divide-tertiary/20 overflow-hidden rounded-[1.75rem] border border-tertiary/30 bg-[#FCF6EB]">
          {SETTINGS_ENTRIES.map((entry) => (
            <li key={entry.href}>
              <Link href={entry.href} className={ROW}>
                <RowBody {...entry} status={status[entry.href]} />
              </Link>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setMutedOpen(true)}
              className={ROW}
            >
              <RowBody
                title="Números que el asistente ignora"
                description="Bots de otras empresas u otros a los que no debe responder."
              />
            </button>
          </li>
        </ul>
      </div>

      <MutedContactsDialog
        open={mutedOpen}
        onOpenChange={setMutedOpen}
        actions={actions}
      />
    </div>
  );
}
