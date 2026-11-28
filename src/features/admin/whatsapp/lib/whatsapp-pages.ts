export const INBOX_HREF = "/admin/whatsapp";
export const SETTINGS_HREF = "/admin/whatsapp/settings";

export interface SettingsEntry {
  href: string;
  title: string;
  description: string;
}

export const SETTINGS_ENTRIES: readonly SettingsEntry[] = [
  {
    href: "/admin/whatsapp/connection",
    title: "Conexión del teléfono",
    description: "Vincular el número del spa y revisar que esté funcionando.",
  },
  {
    href: "/admin/whatsapp/assistant",
    title: "Cómo responde el asistente",
    description: "Su forma de hablar y lo que puede hacer solo.",
  },
  {
    href: "/admin/whatsapp/business",
    title: "Lo que sabe del spa",
    description: "Horarios, dirección y datos que le cuenta a las clientas.",
  },
  {
    href: "/admin/whatsapp/templates",
    title: "Mensajes automáticos",
    description: "Los textos de recordatorios y confirmaciones.",
  },
  {
    href: "/admin/whatsapp/deliveries",
    title: "Envíos y fallos",
    description: "Qué mensajes salieron y cuáles no.",
  },
];

export interface SettingsPage {
  title: string;
  description: string;
  back: { href: string; label: string };
}

/** Header of a settings screen; null on the conversations screen. */
export function settingsPage(pathname: string): SettingsPage | null {
  if (pathname === SETTINGS_HREF) {
    return {
      title: "Ajustes de mensajes",
      description:
        "Lo que se configura de vez en cuando. Para atender a las clientas basta con la pantalla de Mensajes.",
      back: { href: INBOX_HREF, label: "Mensajes" },
    };
  }
  const entry = SETTINGS_ENTRIES.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );
  return entry
    ? {
        title: entry.title,
        description: entry.description,
        back: { href: SETTINGS_HREF, label: "Ajustes" },
      }
    : null;
}
