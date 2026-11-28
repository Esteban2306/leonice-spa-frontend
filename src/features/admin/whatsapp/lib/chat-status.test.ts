import { describe, expect, it } from "vitest";

import type { ConversationSummary } from "@/src/features/admin/types/conduit.types";

import { chatOwner, rowStatus } from "./chat-status";

const base: ConversationSummary = {
  id: "c1",
  phoneNumber: "573000000000",
  status: "ACTIVE",
  summary: null,
  lastMessageAt: null,
  createdAt: "2026-11-28T12:00:00.000Z",
  botPaused: false,
  botPausedUntil: null,
  botPauseReason: null,
  awaitingReply: false,
  lastMessage: null,
};
const available = {
  connected: true,
  botActive: true,
  systemPaused: false,
};
const now = Date.parse("2026-11-28T15:00:00.000Z");
const owner = (
  conversation: ConversationSummary,
  availability: Parameters<typeof chatOwner>[1] = available,
) => chatOwner(conversation, availability, now);

describe("chatOwner", () => {
  it("only says the assistant answers when that is known", () => {
    expect(owner(base).owner).toBe("assistant");
    expect(owner(base, { ...available, botActive: false }).owner).toBe(
      "unavailable",
    );
    expect(owner(base, { ...available, systemPaused: true }).owner).toBe(
      "unavailable",
    );
    expect(owner(base, { ...available, connected: false }).owner).toBe(
      "unavailable",
    );
    expect(owner(base, { ...available, botActive: undefined }).owner).toBe(
      "unknown",
    );
  });

  it("puts muted and team-held chats first", () => {
    expect(owner({ ...base, muted: true }).owner).toBe("muted");
    expect(owner({ ...base, botPaused: true }).owner).toBe("team");
  });

  it("names the day when the pause ends another day", () => {
    const paused = (botPausedUntil: string) =>
      owner({ ...base, botPaused: true, botPausedUntil }).text;
    expect(paused("2026-11-28T20:00:00.000Z")).toContain("hasta las");
    expect(paused("2026-12-05T13:00:00.000Z")).toContain("hasta el");
  });
});

describe("rowStatus", () => {
  it("shows one status, the most urgent", () => {
    expect(
      rowStatus({
        ...base,
        awaitingReply: true,
        botPaused: true,
        botPauseReason: "pasar_a_persona",
      })?.tone,
    ).toBe("red");
    expect(rowStatus({ ...base, awaitingReply: true })?.label).toBe(
      "Falta responder",
    );
    expect(rowStatus(base)).toBeNull();
    expect(rowStatus({ ...base, status: "COMPLETED" })?.label).toBe(
      "Terminada",
    );
  });
});
