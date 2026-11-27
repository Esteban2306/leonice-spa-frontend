import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  CalendarPlus,
  MessageCircle,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { openBookingHref } from "@/src/features/admin/calendar/lib/booking-url";
import Link from "@/src/features/admin/components/admin-link";
import { WHATSAPP_HREF } from "@/src/features/admin/navigation/admin-navigation";
import { useInboxCounts } from "@/src/features/admin/whatsapp/lib/use-inbox-counts";

interface DashboardShortcutsProps {
  /** Sin definir mientras el resumen no haya cargado: un cero sería falso. */
  todayAppointments?: number;
  pendingConfirmations?: number;
  onConfirmPayment: () => void;
}

const TILE =
  "flex min-h-32 w-full cursor-pointer flex-col items-start justify-between gap-3 rounded-3xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2";
const PLAIN = `${TILE} border-secondary/20 bg-[#FCF6EB] text-secondary hover:bg-quaternary/30`;
const FEATURED = `${TILE} border-secondary bg-secondary text-primary hover:bg-secondary/90`;

interface TileContentProps {
  icon: LucideIcon;
  label: string;
  detail: string;
  count?: number;
}

function TileContent({ icon: Icon, label, detail, count }: TileContentProps) {
  return (
    <>
      <span className="flex w-full items-start justify-between gap-2">
        <Icon className="size-8" strokeWidth={1.6} aria-hidden="true" />
        {!!count && (
          <span
            aria-hidden="true"
            className="grid min-w-8 place-items-center rounded-full bg-tertiary px-2 py-1 font-sans text-sm font-bold text-secondary tabular-nums"
          >
            {count}
          </span>
        )}
      </span>
      <span>
        <span className="block font-sans text-lg font-bold leading-tight">
          {label}
        </span>
        <span className="mt-1 block font-sans text-sm opacity-80">
          {detail}
        </span>
      </span>
    </>
  );
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** Las cuatro cosas que más se hacen en recepción. */
export function DashboardShortcuts({
  todayAppointments,
  pendingConfirmations,
  onConfirmPayment,
}: DashboardShortcutsProps) {
  const { pending: pendingMessages } = useInboxCounts();
  const search = useSearchParams().toString();

  return (
    <nav
      aria-label="Accesos principales"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      <Link
        href={openBookingHref("/admin", search)}
        scroll={false}
        className={FEATURED}
      >
        <TileContent
          icon={CalendarPlus}
          label="Agendar cita"
          detail="Paso a paso"
        />
      </Link>
      <Link href="/admin/calendar" className={PLAIN}>
        <TileContent
          icon={CalendarDays}
          label="Citas de hoy"
          detail={
            todayAppointments === undefined
              ? "Ver la agenda"
              : plural(todayAppointments, "programada", "programadas")
          }
        />
      </Link>
      <button type="button" onClick={onConfirmPayment} className={PLAIN}>
        <TileContent
          icon={Wallet}
          label="Confirmar pago"
          detail={
            pendingConfirmations === undefined
              ? "Ver pendientes"
              : pendingConfirmations
                ? `${pendingConfirmations} esperando`
                : "Nada pendiente"
          }
          count={pendingConfirmations}
        />
      </button>
      <Link href={`${WHATSAPP_HREF}/inbox`} className={PLAIN}>
        <TileContent
          icon={MessageCircle}
          label="Responder mensajes"
          detail={
            pendingMessages
              ? `${pendingMessages} por atender`
              : "Ver conversaciones"
          }
          count={pendingMessages}
        />
      </Link>
    </nav>
  );
}
