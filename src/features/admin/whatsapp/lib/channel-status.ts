import type { ConduitOverview } from "@/src/features/admin/types/conduit.types";

import { connectionCopy } from "./whatsapp-format";
import { SETTINGS_HREF } from "./whatsapp-pages";

export interface ChannelStatus {
  tone: "green" | "amber" | "red";
  text: string;
  href: string | null;
}

export function channelStatus(
  overview: ConduitOverview | undefined,
  failed: boolean,
): ChannelStatus {
  const connection = "/admin/whatsapp/connection";
  if (failed || !overview || !overview.reachable) {
    return {
      tone: "red",
      text: "No hay comunicación con WhatsApp.",
      href: connection,
    };
  }
  const state = overview.connection?.status;
  if (state !== "CONNECTED") {
    const copy = connectionCopy(state, true);
    return {
      tone: state === "CONNECTING" ? "amber" : "red",
      text: `WhatsApp: ${copy.label}. ${copy.description}`,
      href: connection,
    };
  }
  if (overview.systemPause?.paused) {
    return {
      tone: "amber",
      text: "Sistema en pausa: solo salen los mensajes que escribas tú.",
      href: SETTINGS_HREF,
    };
  }
  if (overview.bot?.status === "INACTIVE") {
    return {
      tone: "amber",
      text: "El asistente está apagado: nadie responde solo.",
      href: SETTINGS_HREF,
    };
  }
  return { tone: "green", text: "WhatsApp conectado.", href: null };
}
