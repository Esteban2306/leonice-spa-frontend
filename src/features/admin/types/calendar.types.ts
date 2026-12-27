import type { ReservationAssessment } from "./reservations.types";
import type {
  CancellationSource,
  DepositCoverage,
  DepositStatus,
  ReservationChannel,
  ReservationStatus,
} from "./enums";

export interface FindCalendarParams {
  date?: string;
  from?: string;
  to?: string;
}

export type DepositVerificationStatus =
  | "VERIFIED"
  | "NEEDS_REVIEW"
  | "UNVERIFIED"
  | "ABSENT"
  | "INVALID_PASSPORT";

export interface DepositVerification {
  status: DepositVerificationStatus;
  reasonCodes: string[];
  readAmount: number | null;
  readDestination: string | null;
  readReference: string | null;
  readDate: string | null;
}

export interface CalendarApiDeposit {
  id: string;
  status: DepositStatus;
  coverage: DepositCoverage | null;
  imageUrl: string | null;
  amount: string | null;
  verification?: DepositVerification | null;
}

export interface CalendarApiReservation {
  dependent?: { name: string } | null;
  id: string;
  status: ReservationStatus;
  channel: ReservationChannel;
  comboGroupId: string | null;
  scheduledStart: string;
  scheduledEnd: string;
  finalPrice: string;
  finalDurationMinutes: number;
  /** Cita pendiente de abono cuyo cupo ya se liberó: se ve pero no ocupa lugar. */
  isGhost?: boolean;
  depositExpiresAt: string | null;
  checkedInAt: string | null;
  cancellationSource: CancellationSource | null;
  cancellationReason: string | null;
  cancelledAt: string | null;
  isProofUnderReview: boolean;
  paymentRecorded?: boolean;
  client: { id: string; name: string; phone: string };
  treatment: { id: string; name: string };
  category: { id: string; name: string };
  deposit: CalendarApiDeposit | null;
  assessment?: ReservationAssessment;
}

export interface CalendarRangeResponse {
  date: string | null;
  from: string;
  to: string;
  reservations: CalendarApiReservation[];
}
