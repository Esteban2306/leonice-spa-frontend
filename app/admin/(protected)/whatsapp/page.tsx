import { Suspense } from "react";

import { InboxSection } from "@/src/features/admin/whatsapp/sections/inbox-section";

export default function WhatsappPage() {
  return (
    <Suspense>
      <InboxSection />
    </Suspense>
  );
}
