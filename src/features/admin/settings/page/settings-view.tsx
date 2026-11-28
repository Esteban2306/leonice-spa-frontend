import { BusinessPageHeader } from "@/src/features/admin/components/business-page-header";
import type { ComponentProps } from "react";

import { AssistantAlertsCard } from "../components/assistant-alerts-card";
import { PasswordCard } from "../components/password-card";
import { RecipientsCard } from "../components/recipients-card";

interface SettingsViewProps {
  recipients: ComponentProps<typeof RecipientsCard>;
  password: ComponentProps<typeof PasswordCard>;
  onLogout: () => void;
}

export function SettingsView({
  recipients,
  password,
  onLogout,
}: SettingsViewProps) {
  return (
    <main className="min-h-full bg-primary">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 p-5 sm:p-6 lg:p-8">
        <BusinessPageHeader
          title="Ajustes"
          description="Quién recibe los avisos del spa y la seguridad de tu cuenta."
          topic="settings"
        />

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <RecipientsCard {...recipients} />
          <PasswordCard {...password} />
        </div>

        <AssistantAlertsCard />

        {/* En computador está en el menú lateral. */}
        <button
          type="button"
          onClick={onLogout}
          className="min-h-11 cursor-pointer self-center rounded-full px-4 font-sans text-sm text-secondary underline underline-offset-4 hover:bg-secondary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary desk:hidden"
        >
          Cerrar sesión
        </button>
      </div>
    </main>
  );
}
