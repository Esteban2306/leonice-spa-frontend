import { describe, expect, it } from "vitest";

import type { ConduitOverview } from "@/src/features/admin/types/conduit.types";

import { channelStatus } from "./channel-status";
import { settingsPage } from "./whatsapp-pages";

const ok = {
  reachable: true,
  connection: { status: "CONNECTED" },
  systemPause: { paused: false },
  bot: { status: "ACTIVE" },
} as ConduitOverview;

describe("channelStatus", () => {
  it("only offers an action when something needs attention", () => {
    expect(channelStatus(ok, false)).toMatchObject({
      tone: "green",
      href: null,
    });
    expect(
      channelStatus({ ...ok, bot: { ...ok.bot!, status: "INACTIVE" } }, false)
        .tone,
    ).toBe("amber");
    expect(
      channelStatus(
        { ...ok, connection: { ...ok.connection!, status: "ERROR" } },
        false,
      ).tone,
    ).toBe("red");
    expect(channelStatus(undefined, true).tone).toBe("red");
  });
});

describe("settingsPage", () => {
  it("treats the module root and the old inbox URL as conversations", () => {
    expect(settingsPage("/admin/whatsapp")).toBeNull();
    expect(settingsPage("/admin/whatsapp/inbox")).toBeNull();
    expect(settingsPage("/admin/whatsapp/templates")?.back.label).toBe(
      "Ajustes",
    );
  });
});
