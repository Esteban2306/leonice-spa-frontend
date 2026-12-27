"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarClock, Ellipsis, MessageCircle } from "lucide-react";

import { AssessmentCallout } from "@/src/features/admin/components/hair-assessment/assessment-callout";
import { HairAssessmentDialog } from "@/src/features/admin/components/hair-assessment/hair-assessment-dialog";
import { SaveGhostDialog } from "@/src/features/admin/components/reservation-actions/save-ghost-dialog";
import { ApproveDepositDialog } from "@/src/features/admin/components/reservation-actions/approve-deposit-dialog";
import { CancelReservationDialog } from "@/src/features/admin/components/reservation-actions/cancel-reservation-dialog";
import { CompleteReservationDialog } from "@/src/features/admin/components/reservation-actions/complete-reservation-dialog";
import { DepositProofViewer } from "@/src/features/admin/components/reservation-actions/deposit-proof-viewer";
import { RejectDepositDialog } from "@/src/features/admin/components/reservation-actions/reject-deposit-dialog";
import { useClientActions } from "@/src/features/admin/hooks/use-client-actions";

import {
  STAGE_ACTION_LABELS,
  canReschedule,
  describeStage,
  needsAssessment,
  receivedDeposit,
  type StageAction,
} from "../../lib/reservation-stage";
import type { CalendarReservation } from "../../types/calendar.types";
import { GhostBadge } from "../ghost-badge";
import { PRIMARY_ACTION, SECONDARY_ACTION } from "./panel-buttons";
import type { DayPanelHandlers } from "./panel-handlers";
import {
  ReservationActionsSheet,
  type ReservationDialog,
} from "./reservation-actions-sheet";
import { MoneySummary, StatusBadge } from "./stage-summary";
import { summarizeVerification } from "../../lib/deposit-verification";

const PROOF_VISIBLE_STATUSES: ReadonlySet<string> = new Set([
  "PENDIENTE_DEPOSITO",
  "CONFIRMADA",
  "CITA_EN_CURSO",
  "COMPLETADA",
]);

const VERIFICATION_TONE = {
  ok: "border-emerald-300 bg-emerald-50 text-emerald-900",
  warn: "border-amber-300 bg-amber-50 text-amber-900",
  neutral: "border-secondary/20 bg-secondary/5 text-secondary/80",
} as const;

interface ReservationCardProps extends DayPanelHandlers {
  reservation: CalendarReservation;
  isSelected: boolean;
  belongsToCombo: boolean;
  showClientName?: boolean;
  onSelect: (reservationId: string | null) => void;
}

export function ReservationCard({
  reservation,
  isSelected,
  belongsToCombo,
  showClientName = true,
  onSelect,
  todayKey,
  nowMs,
  actions,
  onViewClient,
  onReschedule,
}: ReservationCardProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [dialog, setDialog] = useState<ReservationDialog | null>(null);
  const clientActions = useClientActions();
  const cardRef = useRef<HTMLElement>(null);

  const stage = describeStage(reservation, { todayKey, nowMs });
  const verification = summarizeVerification(reservation.verification);
  const isUpcoming = new Date(reservation.startsAt).getTime() > nowMs;
  const isBusy = actions.busyReservationId === reservation.id;
  // Si ya no es el siguiente paso, la valoración pendiente se avisa aparte.
  const warnsAssessment =
    needsAssessment(reservation) &&
    (reservation.status === "CONFIRMADA" ||
      reservation.status === "CITA_EN_CURSO");
  const closeDialog = (open: boolean) => {
    if (!open) setDialog(null);
  };

  // Un enlace a una cita concreta la deja a la vista.
  useEffect(() => {
    if (isSelected) cardRef.current?.scrollIntoView({ block: "nearest" });
  }, [isSelected]);

  const showsProof = PROOF_VISIBLE_STATUSES.has(reservation.status);
  const canConfirmReceipt =
    showsProof &&
    reservation.status !== "PENDIENTE_DEPOSITO" &&
    reservation.proofUrl !== null &&
    reservation.depositStatus === "PENDIENTE";

  const run: Record<StageAction, () => void> = {
    assess: () => setDialog("assess"),
    "register-payment": () => setDialog("approve"),
    "approve-proof": () => setDialog("approve"),
    "check-in": () => void actions.checkIn(reservation.id),
    "check-in-late": () => void actions.checkIn(reservation.id),
    complete: () => setDialog("complete"),
    "register-charge": () => setDialog("complete"),
    revive: () => void actions.revive(reservation.id),
    "save-ghost": () => setDialog("save"),
  };

  return (
    <article
      ref={cardRef}
      aria-label={`Cita de las ${reservation.start}`}
      className={`flex flex-col gap-3 rounded-2xl border bg-[#FBF8F0] p-4 ${
        isSelected ? "border-2 border-secondary" : "border-secondary/20"
      } ${reservation.isGhost ? "opacity-70" : ""}`}
    >
      <div className="flex flex-col gap-1">
        <StatusBadge stage={stage} />
        {reservation.isGhost && <GhostBadge />}
        <p className="whitespace-nowrap font-sans text-lg font-bold text-secondary">
          {reservation.start} – {reservation.end}
        </p>
        {showClientName && (
          <p className="break-words font-sans text-base text-secondary">
            {reservation.dependentName ?? reservation.clientName}
            {reservation.dependentName && (
              <span className="block font-sans text-sm text-secondary/80">
                Contacto: {reservation.clientName}
              </span>
            )}
          </p>
        )}
        <p className="font-sans text-sm text-secondary/80">
          {reservation.treatmentName}
        </p>
      </div>

      <MoneySummary
        price={reservation.price}
        deposit={receivedDeposit(reservation)}
      />

      <div>
        <p className="font-sans text-sm font-bold text-secondary">Qué sigue</p>
        <p className="font-sans text-base text-secondary">{stage.next}</p>
      </div>

      {warnsAssessment && (
        <AssessmentCallout
          assessment={reservation.assessment}
          clientId={reservation.clientId}
          clientName={reservation.clientName}
          treatmentName={reservation.treatmentName}
        />
      )}

      {showsProof && reservation.proofUrl && (
        <div className="flex items-center gap-3">
          <DepositProofViewer
            proofUrl={reservation.proofUrl}
            clientName={reservation.clientName}
          />
          <span className="font-sans text-sm text-secondary/80">
            Toca la imagen para ver el comprobante.
          </span>
        </div>
      )}

      {showsProof && verification && (
        <div
          className={`rounded-lg border px-3 py-2 font-sans text-sm ${VERIFICATION_TONE[verification.tone]}`}
        >
          <p className="font-medium">{verification.title}</p>
          {verification.details.map((line) => (
            <p key={line} className="opacity-90">
              {line}
            </p>
          ))}
        </div>
      )}

      {canConfirmReceipt && (
        <button
          type="button"
          disabled={isBusy}
          onClick={() => setDialog("approve")}
          className={SECONDARY_ACTION}
        >
          Confirmar abono recibido
        </button>
      )}

      {stage.primary && (
        <button
          type="button"
          disabled={isBusy}
          onClick={run[stage.primary]}
          className={PRIMARY_ACTION}
        >
          {STAGE_ACTION_LABELS[stage.primary]}
        </button>
      )}

      <div className="flex flex-wrap gap-2 [&>*]:w-auto [&>*]:flex-1">
        {canReschedule(reservation) && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onReschedule(reservation.id)}
            className={SECONDARY_ACTION}
          >
            <CalendarClock className="size-4" aria-hidden="true" />
            Cambiar día u hora
          </button>
        )}
        <a
          href={`https://wa.me/${reservation.phone.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className={SECONDARY_ACTION}
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          WhatsApp
        </a>
        <button
          type="button"
          onClick={() => {
            onSelect(reservation.id);
            setIsSheetOpen(true);
          }}
          className={SECONDARY_ACTION}
        >
          <Ellipsis className="size-4" aria-hidden="true" />
          Más acciones
        </button>
      </div>

      <ReservationActionsSheet
        reservation={reservation}
        open={isSheetOpen}
        primary={warnsAssessment ? "assess" : stage.primary}
        isUpcoming={isUpcoming}
        isBusy={isBusy}
        onOpenChange={setIsSheetOpen}
        onDialog={setDialog}
        onReschedule={() => onReschedule(reservation.id)}
        onViewClient={() => onViewClient(reservation.clientId)}
        onSendLink={() => void actions.sendCancellationLink(reservation.id)}
        onCopyLink={() => void actions.copyCancellationLink(reservation.id)}
      />

      {dialog === "assess" && (
        <HairAssessmentDialog
          open
          clientName={reservation.clientName}
          context={reservation.treatmentName}
          onOpenChange={closeDialog}
          onSave={(data) =>
            clientActions.setHairProfile(reservation.clientId, data)
          }
        />
      )}
      {dialog === "approve" && (
        <ApproveDepositDialog
          open
          onOpenChange={closeDialog}
          reservationId={reservation.id}
          clientName={reservation.clientName}
          priceThousands={reservation.price}
          hasProof={reservation.proofUrl !== null}
          belongsToGroup={belongsToCombo}
          onApprove={actions.approveDeposit}
        />
      )}
      {dialog === "save" && (
        <SaveGhostDialog
          open
          onOpenChange={closeDialog}
          reservationId={reservation.id}
          clientName={reservation.clientName}
          onSave={(reservationId) =>
            actions.approveDeposit({
              reservationId,
              coverage: "ANTICIPO",
              scope: "SINGLE",
              force: true,
            })
          }
        />
      )}
      {dialog === "reject" && (
        <RejectDepositDialog
          open
          onOpenChange={closeDialog}
          reservationId={reservation.id}
          clientName={reservation.clientName}
          onReject={actions.rejectDeposit}
        />
      )}
      {dialog === "complete" && (
        <CompleteReservationDialog
          open
          onOpenChange={closeDialog}
          reservationId={reservation.id}
          clientName={reservation.clientName}
          treatmentName={reservation.treatmentName}
          onComplete={actions.complete}
        />
      )}
      {dialog === "cancel" && (
        <CancelReservationDialog
          open
          onOpenChange={closeDialog}
          reservationId={reservation.id}
          clientName={reservation.clientName}
          treatmentName={reservation.treatmentName}
          onCancel={actions.cancel}
        />
      )}
    </article>
  );
}
