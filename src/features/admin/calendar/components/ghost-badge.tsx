import { Ghost } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/src/components/ui/tooltip";

const EXPLANATION =
  "Hay una clienta interesada, pero todavía no pagó para apartar esta cita. Su cupo se liberó: otra persona puede tomar ese horario. Si envía el comprobante y el horario sigue libre, se confirma sola.";

interface GhostBadgeProps {
  /** Solo el ícono, para los bloques pequeños de la cuadrícula. */
  compact?: boolean;
}

/** Marca una cita pendiente de abono cuyo cupo ya se liberó. */
export function GhostBadge({ compact = false }: GhostBadgeProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            <span
              aria-label="Falta comprobante: cita fantasma"
              className="inline-flex items-center gap-1 font-sans text-xs font-medium text-secondary/70"
            />
          }
        >
          <Ghost className="size-3.5" aria-hidden="true" />
          {!compact && "Falta comprobante"}
        </TooltipTrigger>
        <TooltipContent className="max-w-64 font-sans text-xs">
          {EXPLANATION}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
