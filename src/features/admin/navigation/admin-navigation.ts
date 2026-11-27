import {
  BadgePercent,
  CalendarDays,
  House,
  Megaphone,
  MessageCircle,
  MessageSquareQuote,
  Package,
  PartyPopper,
  Scissors,
  Settings,
  ShoppingBag,
  Store,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export interface AdminNavigationItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

export interface AdminBusinessSection extends AdminNavigationItem {
  description: string;
}

export const WHATSAPP_HREF = "/admin/whatsapp";
export const BUSINESS_HREF = "/admin/business";

export const ADMIN_NAVIGATION: readonly AdminNavigationItem[] = [
  {
    name: "Inicio",
    href: "/admin",
    icon: House,
  },
  {
    name: "Agenda",
    href: "/admin/calendar",
    icon: CalendarDays,
  },
  {
    name: "Clientes",
    href: "/admin/clients",
    icon: UsersRound,
  },
  {
    name: "Mensajes",
    href: WHATSAPP_HREF,
    icon: MessageCircle,
  },
  {
    name: "Mi negocio",
    href: BUSINESS_HREF,
    icon: Store,
  },
];

export const BUSINESS_SECTIONS: readonly AdminBusinessSection[] = [
  {
    name: "Servicios",
    href: "/admin/services",
    icon: Scissors,
    description: "Precios y duración de cada servicio",
  },
  {
    name: "Productos",
    href: "/admin/products",
    icon: Package,
    description: "Lo que se vende en la tienda",
  },
  {
    name: "Pedidos",
    href: "/admin/orders",
    icon: ShoppingBag,
    description: "Compras de productos",
  },
  {
    name: "Promociones",
    href: "/admin/promotions",
    icon: BadgePercent,
    description: "Descuentos activos",
  },
  {
    name: "Eventos",
    href: "/admin/events",
    icon: PartyPopper,
    description: "Fechas y jornadas especiales",
  },
  {
    name: "Campañas",
    href: "/admin/campaigns",
    icon: Megaphone,
    description: "Mensajes a muchas personas",
  },
  {
    name: "Testimonios",
    href: "/admin/testimonials",
    icon: MessageSquareQuote,
    description: "Opiniones que se muestran en la web",
  },
  {
    name: "Ajustes",
    href: "/admin/settings",
    icon: Settings,
    description: "Datos del spa y contraseña",
  },
];

function isWithin(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isActiveAdminRoute(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === href;
  if (href === BUSINESS_HREF) {
    return [href, ...BUSINESS_SECTIONS.map((section) => section.href)].some(
      (route) => isWithin(pathname, route),
    );
  }
  return isWithin(pathname, href);
}
