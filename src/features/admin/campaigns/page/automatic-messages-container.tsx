"use client";

import {
  BusinessPageHeader,
  HEADER_SECONDARY,
} from "@/src/features/admin/components/business-page-header";
import { useState } from "react";
import { Clock } from "lucide-react";

import { useConduitActions } from "@/src/features/admin/hooks/use-conduit-actions";
import {
  useCampaignActions,
  useCampaignSettings,
} from "@/src/features/admin/hooks/use-campaigns";

import { AutomaticMessagesCard } from "../components/automatic-messages-card";
import { FollowUpRulesCard } from "../components/follow-up-rules-card";
import { MessagingTabs } from "../components/messaging-tabs";
import { SendSettingsDialog } from "../components/send-settings-dialog";

export function AutomaticMessagesContainer() {
  const conduitActions = useConduitActions();
  const settings = useCampaignSettings();
  const campaignActions = useCampaignActions();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsVersion, setSettingsVersion] = useState(0);

  return (
    <main className="min-h-full bg-primary">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 p-5 sm:p-6 lg:p-8">
        <BusinessPageHeader
          title="Mensajes automáticos"
          description="Mensajes que salen solos después de una cita, como un recordatorio de mantenimiento."
          topic="automatic"
        >
          <button
            type="button"
            onClick={() => {
              setSettingsVersion((version) => version + 1);
              setSettingsOpen(true);
            }}
            className={HEADER_SECONDARY}
          >
            <Clock className="size-4" strokeWidth={1.8} aria-hidden="true" />
            Horarios de envío
          </button>
        </BusinessPageHeader>

        <MessagingTabs active="automatic" />

        <FollowUpRulesCard actions={conduitActions} />
        <AutomaticMessagesCard />
      </div>

      {settings.data && (
        <SendSettingsDialog
          key={`settings-${settingsVersion}`}
          open={settingsOpen}
          settings={settings.data}
          onOpenChange={setSettingsOpen}
          onSave={async (next) =>
            (await campaignActions.saveSettings(next)) !== null
          }
        />
      )}
    </main>
  );
}
