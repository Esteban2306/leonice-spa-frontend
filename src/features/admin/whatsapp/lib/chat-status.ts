import { getBogotaDayKey } from "@/src/lib/date/bogota";
import type { ConversationSummary } from "@/src/features/admin/types/conduit.types";

import {
  formatDay,
  formatTime,
  isClosed,
  isHandoff,
  type StatusTone,
} from "./whatsapp-format";

export interface AssistantAvailability {
  /** Undefined while the state is loading or could not be read. */
  connected: boolean | undefined;
  botActive: boolean | undefined;
  systemPaused: boolean;
}

export type ChatOwner =
  "assistant" | "team" | "muted" | "unavailable" | "unknown";

function pauseEnd(iso: string, nowMs: number): string {
  const sameDay =
    getBogotaDayKey(new Date(iso)) === getBogotaDayKey(new Date(nowMs));
  return sameDay
    ? ` hasta las ${formatTime(iso)}`
    : ` hasta el ${formatDay(iso)} a las ${formatTime(iso)}`;
}

export function chatOwner(
  conversation: ConversationSummary,
  { connected, botActive, systemPaused }: AssistantAvailability,
  nowMs: number,
): { owner: ChatOwner; text: string } {
  if (conversation.muted) {
    return {
      owner: "muted",
      text: "El asistente nunca responde a este número.",
    };
  }
  if (conversation.botPaused) {
    const until = conversation.botPausedUntil
      ? pauseEnd(conversation.botPausedUntil, nowMs)
      : "";
    return { owner: "team", text: `Este chat lo atiende el equipo${until}.` };
  }
  if (connected === false) {
    return {
      owner: "unavailable",
      text: "WhatsApp está desconectado: nadie está respondiendo.",
    };
  }
  if (systemPaused) {
    return {
      owner: "unavailable",
      text: "El sistema está en pausa: responde tú.",
    };
  }
  if (botActive === false) {
    return {
      owner: "unavailable",
      text: "El asistente está apagado: responde tú.",
    };
  }
  if (connected === undefined || botActive === undefined) {
    return {
      owner: "unknown",
      text: "No se sabe si el asistente está respondiendo.",
    };
  }
  return { owner: "assistant", text: "El asistente está respondiendo." };
}

export function rowStatus(
  conversation: ConversationSummary,
): { label: string; tone: StatusTone } | null {
  if (conversation.muted) {
    return { label: "El asistente no le responde", tone: "gray" };
  }
  if (isClosed(conversation)) return { label: "Terminada", tone: "gray" };
  if (conversation.botPaused && isHandoff(conversation.botPauseReason)) {
    return { label: "Pidió hablar con una persona", tone: "red" };
  }
  if (conversation.awaitingReply) {
    return { label: "Falta responder", tone: "amber" };
  }
  if (conversation.botPaused) {
    return { label: "Atiende el equipo", tone: "gray" };
  }
  return null;
}
