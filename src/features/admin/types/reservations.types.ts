import type {
  CancellationSource,
  DepositCoverage,
  DepositStatus,
  ReservationChannel,
  ReservationStatus,
} from "../types/enums";

export type FindReservationsParams = {
  date?: string;
  from?: string;
  to?: string;
  status?: ReservationStatus;
  /** Varios estados separados por coma. */
  statuses?: string;
  cancellationSources?: string;
  categoryId?: string;
  clientId?: string;
  hasUnresolvedDeposit?: boolean;
  page?: number;
  pageSize?: number;
};

export type GetAvailabilityParams = {
  treatmentId: string;
  date: string;
};

export interface RescheduleReservationRequest {
  phone: string;
  newScheduledStart: string;
}

export interface CreateReservationRequest {
  client: {
    phone: string;
    whatsappJid?: string;
    name?: string;
    birthDate?: string;
    allergies?: string;
    isPregnant?: boolean;
    consent?: {
      healthDataConsent: boolean;
      policyVersion: string;
    };
    hairLength?: import("../types/enums").HairLength;
    hairColor?: import("../types/enums").HairColor;
  };
  treatments: string[];
  scheduledStart: string;
  channel?: ReservationChannel;
  agreedPrices?: Array<{ treatmentId: string; price: number }>;
}

export interface ConfirmValoracionRequest {
  finalPrice: number;
  finalDurationMinutes: number;
}

export interface ReservationSettlement {
  reservationId: string;
  price: number;
  advance: number | null;
  advanceShared: boolean;
  balanceDue: number | null;
}

export interface CompleteReservationRequest {
  cashAmount: number;
  transferAmount: number;
  advanceAmount?: number;
}

export interface CancelReservationRequest {
  phone: string;
  reason?: string;
}

export interface AdminRescheduleReservationRequest {
  newScheduledStart: string;
  notifyClient?: boolean;
  internalNote?: string;
}

export interface AdminCancelReservationRequest {
  reason?: string;
  notifyClient?: boolean;
}

export interface IssueCancellationLinkRequest {
  send: boolean;
}

export interface IssuedCancellationLink {
  reservationId: string;
  url: string;
  expiresAt: string;
  sent: boolean;
}

export interface ReservationDetail {
  id: string;
  status: ReservationStatus;
  scheduledStart: string;
  scheduledEnd: string;
  comboGroupId: string | null;
  client: { id: string; name: string; phone: string };
  treatment: { id: string; name: string };
}

export type AvailabilityPurpose = "CREATE" | "RESCHEDULE";

export type AvailabilityDayReason =
  "OUT_OF_RANGE" | "TOO_SOON" | "CLOSED" | "FULL";

export interface AvailabilitySlot {
  iso: string;
  localTime: string;
}

export interface AvailabilityDay {
  date: string;
  available: boolean;
  reason: AvailabilityDayReason | null;
  slots: AvailabilitySlot[];
}

export interface AvailabilityCalendarResponse {
  treatmentIds: string[];
  days: AvailabilityDay[];
}

export interface AvailabilityCalendarParams {
  treatmentIds: string;
  from: string;
  to: string;
  purpose: AvailabilityPurpose;
}

export interface CreatedReservations {
  reservations: Array<{ id: string; scheduledStart: string }>;
  summary: string;
  creditAppliedReservationIds: string[];
}

export interface LatestDepositSummary {
  status: DepositStatus;
  coverage: DepositCoverage | null;
  imageUrl: string | null;
  amount: string | null;
}

export interface GroupedReservationItem {
  reservationId: string;
  treatment: { id: string; name: string };
  category: { id: string; name: string };
  status: ReservationStatus;
  scheduledStart: string;
  scheduledEnd: string;
  finalPrice: string;
  latestDeposit: LatestDepositSummary | null;
  hasUnresolvedDeposit: boolean;
  isProofUnderReview: boolean;
  depositExpiresAt: string | null;
  cancellationSource: CancellationSource | null;
  cancellationReason: string | null;
  cancelledAt: string | null;
  checkedInAt: string | null;
  assessment?: ReservationAssessment;
}

export interface GroupedReservation {
  isCombo: boolean;
  comboGroupId: string | null;
  client: { id: string; name: string; phone: string };
  items: GroupedReservationItem[];
}

export interface ReservationsPagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedGroupedReservations {
  data: GroupedReservation[];
  pagination: ReservationsPagination;
}

export type AssessmentState = "PENDING" | "DONE" | "NOT_REQUIRED";

export type AssessmentReason = "REQUIRES_ASSESSMENT" | "HAIR_PRICING";

export interface ReservationAssessment {
  state: AssessmentState;
  reason: AssessmentReason | null;
  hairProfileStatus: "MISSING" | "EXPIRED" | "VALID";
}
