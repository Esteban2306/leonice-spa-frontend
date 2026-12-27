"use client";

import { ActionDialog } from "./action-dialog";

interface SaveGhostDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  reservationId: string;
  clientName: string;
  onSave: (reservationId: string) => Promise<boolean>;
}

/** El equipo decide guardar la cita aunque la clienta no haya enviado el abono. */
export function SaveGhostDialog({
  open,
  onOpenChange,
  reservationId,
  clientName,
  onSave,
}: SaveGhostDialogProps) {
  return (
    <ActionDialog
      open={open}
      title="Guardar la cita"
      description={`La cita de ${clientName} quedará confirmada aunque no haya enviado el abono, y se le avisa por WhatsApp. Si otra persona ya tomó ese horario, quedará con sobrecupo.`}
      submitLabel="Guardar cita"
      submittingLabel="Guardando…"
      onOpenChange={onOpenChange}
      onSubmit={() => onSave(reservationId)}
    />
  );
}
