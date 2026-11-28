"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import Link from "@/src/features/admin/components/admin-link";
import {
  ArrowLeft,
  CircleSlash,
  ImageIcon,
  PlayCircle,
  SendHorizontal,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { ActionDialog } from "@/src/features/admin/components/reservation-actions/action-dialog";
import {
  Field,
  INPUT_CLASS,
} from "@/src/features/admin/components/reservation-actions/form-controls";
import type { ConduitActions } from "@/src/features/admin/hooks/use-conduit-actions";
import type {
  ConversationMessage,
  ConversationSummary,
} from "@/src/features/admin/types/conduit.types";

import { ErrorPanel } from "../components/error-panel";
import { SECONDARY_BUTTON } from "../components/section-card";
import { chatOwner, type AssistantAvailability } from "../lib/chat-status";
import {
  AUTHOR_LABELS,
  formatDay,
  formatTime,
  formatWhatsappPhone,
  isHiddenNumber,
} from "../lib/whatsapp-format";
import { ChatMenu } from "./chat-menu";
import { ChatSummary } from "./chat-summary";
import { PauseMenu } from "./pause-menu";
import { BELOW_DESK } from "../lib/use-visible-viewport";
import { BrandLoader } from "@/src/components/brand/brand-loader";

const MAX_TEXT = 4000;

interface PendingReply {
  key: number;
  text: string;
  state: "sending" | "failed";
}

interface ConversationThreadProps {
  conversation: ConversationSummary;
  messages: readonly ConversationMessage[];
  isLoading: boolean;
  error: unknown;
  hasOlder: boolean;
  isLoadingOlder: boolean;
  canSend: boolean;
  availability: AssistantAvailability;
  nowMs: number;
  actions: ConduitActions;
  onLoadOlder: () => void;
  onRetry: () => void;
  onBack: () => void;
}

function Bubble({ message }: { message: ConversationMessage }) {
  const inbound = message.direction === "INBOUND";
  const author = message.processedBy;
  return (
    <li className={cn("flex", inbound ? "justify-start" : "justify-end")}>
      <div
        className={cn(
          "max-w-[85%] rounded-[1.25rem] px-4 py-2.5 font-sans text-base leading-snug desk:text-[15px] shadow-[0_6px_16px_-14px_rgba(6,33,18,0.5)] sm:max-w-[70%]",
          inbound &&
            "rounded-bl-md border border-secondary/10 bg-white text-secondary",
          !inbound &&
            author === "human" &&
            "rounded-br-md bg-secondary text-primary",
          !inbound &&
            author === "bot" &&
            "rounded-br-md border border-tertiary/40 bg-quaternary/35 text-secondary",
          !inbound &&
            author === "system" &&
            "rounded-br-md border border-dashed border-secondary/25 bg-primary text-secondary/85",
        )}
      >
        {!inbound && (
          <p
            className={cn(
              "mb-1 font-sans text-xs font-bold",
              author === "human" ? "text-quaternary" : "text-secondary/70",
            )}
          >
            {AUTHOR_LABELS[author]}
          </p>
        )}
        {message.hasImage ? (
          <p className="flex items-center gap-1.5 italic">
            <ImageIcon className="size-4" strokeWidth={1.8} />
            Imagen enviada
          </p>
        ) : (
          <p className="break-words whitespace-pre-wrap">{message.content}</p>
        )}
        <p
          className={cn(
            "mt-1 text-right font-sans text-xs tabular-nums",
            !inbound && author === "human"
              ? "text-primary/70"
              : "text-secondary/70",
          )}
        >
          {formatTime(message.createdAt)}
        </p>
      </div>
    </li>
  );
}

export function ConversationThread({
  conversation,
  messages,
  isLoading,
  error,
  hasOlder,
  isLoadingOlder,
  canSend,
  availability,
  nowMs,
  actions,
  onLoadOlder,
  onRetry,
  onBack,
}: ConversationThreadProps) {
  const [text, setText] = useState("");
  const [pending, setPending] = useState<PendingReply[]>([]);
  const [confirmResume, setConfirmResume] = useState(false);
  const [confirmMute, setConfirmMute] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [muteReason, setMuteReason] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const lastIdRef = useRef<string | null>(null);
  const keyRef = useRef(0);
  const atBottomRef = useRef(true);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // On a phone the chat covers the screen: move focus into it. Not into the
  // text box, which would open the keyboard over the messages.
  useEffect(() => {
    if (window.matchMedia(BELOW_DESK).matches) titleRef.current?.focus();
  }, []);

  const lastId = messages.at(-1)?.id ?? null;
  useLayoutEffect(() => {
    // Someone reading older messages is not dragged to the new one.
    const follow = lastIdRef.current === null || atBottomRef.current;
    if (lastId && lastId !== lastIdRef.current && listRef.current && follow) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
    lastIdRef.current = lastId;
  }, [lastId]);

  useEffect(() => {
    if (pending.length && listRef.current)
      listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [pending.length]);

  // The keyboard and the summary resize the list: stay on the last message.
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (atBottomRef.current) list.scrollTop = list.scrollHeight;
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const field = textRef.current;
    if (!field) return;
    field.style.height = "auto";
    if (text) field.style.height = `${field.scrollHeight + 2}px`;
  }, [text]);

  const send = async (body: string, retryKey?: number) => {
    const value = body.trim();
    if (!value || !canSend) return;
    const key = retryKey ?? ++keyRef.current;
    setPending((current) => [
      ...current.filter((p) => p.key !== key),
      { key, text: value, state: "sending" },
    ]);
    if (retryKey === undefined) setText("");
    const ok = await actions.reply(conversation.id, value);
    setPending((current) =>
      ok
        ? current.filter((p) => p.key !== key)
        : current.map((p) => (p.key === key ? { ...p, state: "failed" } : p)),
    );
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing &&
      // On a touch keyboard Enter writes a new line; the button sends.
      !window.matchMedia("(pointer: coarse)").matches
    ) {
      event.preventDefault();
      void send(text);
    }
  };

  const phoneDigits = conversation.phoneNumber.replace(/\D/g, "");
  const { owner, text: ownerText } = chatOwner(
    conversation,
    availability,
    nowMs,
  );
  const muteBusy = actions.busy.has(`mute:${conversation.phoneNumber}`);
  const unmute = () => void actions.unmuteContact(conversation.phoneNumber);

  return (
    <section
      aria-label={`Conversación con ${formatWhatsappPhone(conversation.phoneNumber)}`}
      className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#FCF6EB] desk:rounded-[2rem] desk:border desk:border-tertiary/30"
    >
      <header className="flex items-center gap-2 bg-secondary px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 text-primary desk:px-5 desk:pt-4 desk:pb-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver a las conversaciones"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-primary/25 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quaternary desk:hidden"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>
        <h2
          ref={titleRef}
          tabIndex={-1}
          className="min-w-0 flex-1 truncate font-sans text-lg font-bold tabular-nums outline-none"
        >
          {formatWhatsappPhone(conversation.phoneNumber)}
        </h2>
        <ChatMenu
          clientHref={
            isHiddenNumber(conversation.phoneNumber)
              ? null
              : `/admin/clients?q=${phoneDigits.slice(-10)}`
          }
          muted={Boolean(conversation.muted)}
          closed={conversation.status === "COMPLETED"}
          muteBusy={muteBusy}
          onMute={() => setConfirmMute(true)}
          onUnmute={unmute}
          onClose={() => setConfirmClose(true)}
        />
      </header>

      <div
        role="status"
        className={cn(
          "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-tertiary/25 px-4 py-2.5",
          owner === "assistant" ? "bg-quaternary/25" : "bg-primary",
        )}
      >
        <p className="min-w-40 flex-1 font-sans text-sm text-secondary">
          {ownerText}
        </p>
        {(owner === "assistant" || owner === "unknown") && (
          <PauseMenu
            nowMs={nowMs}
            onPause={(minutes, reason) =>
              void actions.pause(conversation.id, minutes, reason)
            }
          />
        )}
        {owner === "team" && (
          <button
            type="button"
            onClick={() => setConfirmResume(true)}
            className={`${SECONDARY_BUTTON} shrink-0 px-4`}
          >
            <PlayCircle
              className="size-4"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            Devolver al asistente
          </button>
        )}
        {owner === "muted" && (
          <button
            type="button"
            disabled={muteBusy}
            onClick={unmute}
            className={`${SECONDARY_BUTTON} shrink-0 px-4`}
          >
            Volver a responderle
          </button>
        )}
      </div>

      <ChatSummary
        summary={conversation.summary}
        pauseReason={
          conversation.botPaused ? conversation.botPauseReason : null
        }
      />

      <div
        ref={listRef}
        onScroll={(event) => {
          const list = event.currentTarget;
          atBottomRef.current =
            list.scrollHeight - list.scrollTop - list.clientHeight < 80;
        }}
        className="min-h-16 flex-1 overflow-y-auto overscroll-contain bg-primary/50 px-3 py-4 desk:px-5"
      >
        {hasOlder && (
          <div className="mb-3 flex justify-center">
            <button
              type="button"
              onClick={onLoadOlder}
              disabled={isLoadingOlder}
              className="h-11 cursor-pointer rounded-full border border-secondary/15 bg-white px-4 font-sans text-sm text-secondary hover:bg-quaternary/25 disabled:opacity-50"
            >
              {isLoadingOlder ? (
                <span className="inline-flex items-center gap-2">
                  <BrandLoader variant="inline" decorative />
                  Cargando…
                </span>
              ) : (
                "Ver mensajes anteriores"
              )}
            </button>
          </div>
        )}
        {isLoading && <BrandLoader label="Cargando la conversación…" />}
        {Boolean(error) && !isLoading && (
          <ErrorPanel error={error} onRetry={onRetry} compact />
        )}
        <ol
          aria-live="polite"
          aria-relevant="additions"
          className="flex flex-col gap-2"
        >
          {messages.map((message, index) => {
            const previous = messages[index - 1];
            const dayChanged =
              !previous ||
              new Date(previous.createdAt).toDateString() !==
                new Date(message.createdAt).toDateString();
            return (
              <MessageWithDivider
                key={message.id}
                message={message}
                showDivider={dayChanged}
              />
            );
          })}
          {pending.map((reply) => (
            <li key={reply.key} className="flex justify-end">
              <div className="max-w-[85%] rounded-[1.25rem] rounded-br-md bg-secondary/80 px-4 py-2.5 font-sans text-base text-primary sm:max-w-[70%]">
                <p className="break-words whitespace-pre-wrap">{reply.text}</p>
                {reply.state === "sending" ? (
                  <p className="mt-1 text-right text-[11px] text-primary/70">
                    Enviando…
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => void send(reply.text, reply.key)}
                    className="mt-1 flex min-h-11 w-full cursor-pointer items-center justify-end gap-1 text-sm text-quaternary underline"
                  >
                    <CircleSlash className="size-3" />
                    No se envió · Reintentar
                  </button>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void send(text);
        }}
        className="group flex flex-col gap-2 border-t border-tertiary/25 bg-[#FCF6EB] px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] desk:px-4 desk:pb-4"
      >
        {!canSend && (
          <p className="rounded-xl bg-red-50 px-3 py-2 font-sans text-sm text-red-800">
            WhatsApp está desconectado y no se pueden enviar mensajes.{" "}
            <Link
              href="/admin/whatsapp/connection"
              className="inline-block py-1 font-bold underline underline-offset-4"
            >
              Revisar conexión
            </Link>
          </p>
        )}
        <div className="flex items-end gap-2">
          <label htmlFor="reply-text" className="sr-only">
            Escribe tu respuesta
          </label>
          <textarea
            ref={textRef}
            id="reply-text"
            rows={1}
            value={text}
            maxLength={MAX_TEXT}
            disabled={!canSend}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Escribe tu respuesta"
            className="max-h-32 min-h-12 min-w-0 flex-1 resize-none rounded-3xl border border-secondary/20 bg-white px-4 py-3 font-sans text-base leading-snug text-secondary caret-secondary outline-none placeholder:text-secondary/65 focus-visible:border-tertiary focus-visible:ring-2 focus-visible:ring-tertiary/40 disabled:bg-secondary/5"
          />
          <button
            type="submit"
            disabled={!canSend || !text.trim()}
            aria-label="Enviar mensaje"
            // Keeps the phone keyboard open after sending.
            onPointerDown={(event) => event.preventDefault()}
            className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-secondary text-primary transition-colors hover:bg-secondary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <SendHorizontal
              className="size-5"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </button>
        </div>
        {owner === "assistant" && canSend && (
          <p className="px-1 font-sans text-xs text-secondary/75 max-desk:group-focus-within:hidden">
            Al responder, el asistente se calla un rato en este chat.
          </p>
        )}
      </form>

      <ActionDialog
        open={confirmResume}
        onOpenChange={setConfirmResume}
        title="¿Devolver el chat al asistente?"
        description="Responderá los mensajes que la clienta escribió durante la pausa."
        submitLabel="Devolver al asistente"
        submittingLabel="Devolviendo…"
        onSubmit={() => actions.resume(conversation.id)}
      />

      <ActionDialog
        open={confirmClose}
        onOpenChange={setConfirmClose}
        title="¿Marcar el chat como terminado?"
        description="Sale de «Por responder» y queda guardado en «Terminadas». El asistente vuelve a atenderlo."
        submitLabel="Marcar como terminada"
        submittingLabel="Guardando…"
        onSubmit={() => actions.close(conversation.id)}
      />

      <ActionDialog
        open={confirmMute}
        onOpenChange={(open) => {
          setConfirmMute(open);
          if (!open) setMuteReason("");
        }}
        title="¿No responderle nunca a este número?"
        description="Úsalo para bots de otras empresas. Sus mensajes se seguirán guardando aquí, pero el asistente nunca les responderá. Puedes deshacerlo cuando quieras."
        submitLabel="No responder nunca"
        submittingLabel="Guardando…"
        onSubmit={() =>
          actions.muteContact(
            conversation.phoneNumber,
            muteReason.trim() || undefined,
          )
        }
      >
        <Field label="Motivo (opcional)" htmlFor="mute-reason">
          <input
            id="mute-reason"
            type="text"
            maxLength={200}
            placeholder="Bot de otra empresa"
            value={muteReason}
            onChange={(e) => setMuteReason(e.target.value)}
            className={INPUT_CLASS}
          />
        </Field>
      </ActionDialog>
    </section>
  );
}

function MessageWithDivider({
  message,
  showDivider,
}: {
  message: ConversationMessage;
  showDivider: boolean;
}) {
  return (
    <>
      {showDivider && (
        <li className="my-2 flex justify-center">
          <span className="inline-block rounded-full bg-[#FCF6EB] px-3 py-1 font-sans text-xs text-secondary/70 first-letter:uppercase">
            {formatDay(message.createdAt)}
          </span>
        </li>
      )}
      <Bubble message={message} />
    </>
  );
}
