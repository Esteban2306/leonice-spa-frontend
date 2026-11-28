"use client";

import { useState } from "react";
import {
  BellRing,
  CalendarClock,
  CircleX,
  Hourglass,
  Plus,
  UserRound,
} from "lucide-react";

import {
  Field,
  INPUT_CLASS,
} from "@/src/features/admin/components/reservation-actions/form-controls";
import { StepDialog } from "@/src/features/admin/components/step-dialog";
import type {
  AdminNotificationRecipient,
  CreateNotificationRecipientRequest,
} from "@/src/features/admin/types/settings.types";

import type { RecipientReach } from "../lib/use-recipient-reach";
import { isPlausibleEmail, normalizeEmail } from "../lib/email";
import { isPlausiblePhone } from "../lib/phone";
import { RecipientRow } from "./recipient-row";

interface RecipientsCardProps {
  recipients: readonly AdminNotificationRecipient[];
  isLoading: boolean;
  isError: boolean;
  isSaving: boolean;
  reach: ReadonlyMap<string, RecipientReach>;
  onRetry: () => void;
  onCreate: (data: CreateNotificationRecipientRequest) => Promise<boolean>;
  onRename: (recipientId: string, name: string) => Promise<boolean>;
  onChangeEmail: (
    recipientId: string,
    email: string | null,
  ) => Promise<boolean>;
  onToggle: (recipientId: string, isActive: boolean) => Promise<boolean>;
}

const NOTICES = [
  { icon: Hourglass, label: "Depósito vencido" },
  { icon: CalendarClock, label: "Reprogramación" },
  { icon: CircleX, label: "Cancelación de la clienta" },
  { icon: UserRound, label: "Piden hablar con una persona" },
] as const;

export function RecipientsCard({
  recipients,
  isLoading,
  isError,
  isSaving,
  reach,
  onRetry,
  onCreate,
  onRename,
  onChangeEmail,
  onToggle,
}: RecipientsCardProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const activeCount = recipients.filter((r) => r.isActive).length;
  const nameError =
    name.length > 0 && name.trim().length < 2
      ? "Escribe al menos 2 letras."
      : null;
  const phoneError =
    phone.trim().length > 0 && !isPlausiblePhone(phone)
      ? "Revisa el número: incluye 10 dígitos o el indicativo."
      : null;
  const emailError =
    email.trim().length > 0 && !isPlausibleEmail(email)
      ? "Revisa el correo, por ejemplo recepcion@gmail.com."
      : null;
  const isValid =
    name.trim().length >= 2 &&
    isPlausiblePhone(phone) &&
    (email.trim().length === 0 || isPlausibleEmail(email));

  const reset = () => {
    setName("");
    setPhone("");
    setEmail("");
  };

  const add = async () => {
    if (!isValid || isSaving) return false;
    const ok = await onCreate({
      name: name.trim(),
      phone: phone.trim(),
      ...(email.trim() ? { email: normalizeEmail(email) } : {}),
    });
    if (ok) reset();
    return ok;
  };

  return (
    <section
      data-tour="recipients"
      aria-labelledby="recipients-title"
      className="flex flex-col gap-5 rounded-[2rem] border border-tertiary/30 bg-[#FCF6EB] p-5 sm:p-6"
    >
      <header className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-secondary text-quaternary">
              <BellRing className="size-5" strokeWidth={1.7} />
            </span>
            <div>
              <h2
                id="recipients-title"
                className="font-heading text-2xl leading-tight text-secondary"
              >
                Avisos al equipo
              </h2>
              <p className="font-sans text-sm text-secondary/70">
                {activeCount === 1
                  ? "1 destinatario activo"
                  : `${activeCount} destinatarios activos`}
              </p>
            </div>
          </div>
        </div>
        <p className="font-sans text-sm text-secondary/75">
          Estas personas reciben un WhatsApp del sistema, y un correo si lo
          tienen registrado, cuando pasa algo que el equipo debe saber:
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
          {NOTICES.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="inline-flex items-center gap-1.5 font-sans text-sm text-secondary"
            >
              <Icon
                aria-hidden="true"
                className="size-4 text-tertiary"
                strokeWidth={1.8}
              />
              {label}
            </li>
          ))}
        </ul>
      </header>

      {isError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-sans text-sm text-red-800"
        >
          No se pudieron cargar los destinatarios.
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer rounded-full bg-red-700 px-4 py-1.5 text-white"
          >
            Reintentar
          </button>
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col gap-2">
          {[0, 1].map((key) => (
            <div
              key={key}
              className="h-[70px] animate-pulse rounded-[1.25rem] bg-secondary/5"
            />
          ))}
        </div>
      )}

      {!isLoading && !isError && activeCount === 0 && (
        <p
          role="status"
          className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 font-sans text-sm text-amber-900"
        >
          Nadie está recibiendo avisos ahora. Agrega o activa al menos un número
          para no perderte cancelaciones ni depósitos vencidos.
        </p>
      )}

      {recipients.length > 0 && (
        <ul className="flex flex-col gap-2">
          {recipients.map((recipient) => (
            <RecipientRow
              key={`${recipient.id}-${recipient.name}`}
              recipient={recipient}
              isBusy={isSaving}
              reach={reach.get(recipient.id)}
              onRename={onRename}
              onChangeEmail={onChangeEmail}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}

      <button
        type="button"
        data-tour="add-person"
        onClick={() => setAdding(true)}
        className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-secondary px-6 font-sans text-base font-bold text-primary hover:bg-secondary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary sm:self-start"
      >
        <Plus className="size-5" strokeWidth={2} aria-hidden="true" />
        Agregar persona
      </button>

      <StepDialog
        open={adding}
        onOpenChange={(next) => {
          setAdding(next);
          if (!next) reset();
        }}
        title="Agregar persona"
        submitLabel="Agregar"
        submittingLabel="Agregando…"
        onSubmit={add}
        steps={[
          {
            title: "¿Quién es y cuál es su WhatsApp?",
            missing:
              name.trim().length >= 2 && isPlausiblePhone(phone)
                ? null
                : "Escribe el nombre y un número de 10 dígitos.",
            content: (
              <>
                <Field
                  label="Nombre"
                  htmlFor="recipient-name"
                  error={nameError}
                >
                  <input
                    id="recipient-name"
                    value={name}
                    maxLength={100}
                    placeholder="Ej. Recepción"
                    onChange={(event) => setName(event.target.value)}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field
                  label="WhatsApp"
                  htmlFor="recipient-phone"
                  error={phoneError}
                >
                  <input
                    id="recipient-phone"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    maxLength={32}
                    placeholder="300 123 4567"
                    onChange={(event) => setPhone(event.target.value)}
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </Field>
                <p className="font-sans text-sm text-secondary/80">
                  El número no se puede editar después: si cambia, agrega el
                  nuevo y pausa el anterior.
                </p>
              </>
            ),
          },
          {
            title: "¿También por correo?",
            missing: emailError,
            content: (
              <>
                <Field
                  label="Correo (opcional)"
                  htmlFor="recipient-email"
                  error={emailError}
                >
                  <input
                    id="recipient-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    maxLength={254}
                    placeholder="recepcion@gmail.com"
                    onChange={(event) => setEmail(event.target.value)}
                    className={INPUT_CLASS}
                  />
                </Field>
              </>
            ),
          },
        ]}
      />
    </section>
  );
}
