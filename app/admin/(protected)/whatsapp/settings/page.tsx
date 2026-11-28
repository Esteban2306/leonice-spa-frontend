import { Suspense } from "react";

import { SettingsSection } from "@/src/features/admin/whatsapp/sections/settings-section";

export default function WhatsappSettingsPage() {
  return (
    <Suspense>
      <SettingsSection />
    </Suspense>
  );
}
