import { ChevronRight, Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ConversationSummary } from "@/src/features/admin/types/conduit.types";

import { SECONDARY_BUTTON } from "../components/section-card";
import { StatusPill } from "../components/status-pill";
import { rowStatus } from "../lib/chat-status";
import { maskWhatsappPhone, relativeTime } from "../lib/whatsapp-format";

export type InboxTab = "pending" | "all" | "closed";

const TABS: ReadonlyArray<{ value: InboxTab; label: string }> = [
  { value: "pending", label: "Por responder" },
  { value: "all", label: "Todas" },
  { value: "closed", label: "Terminadas" },
];

interface ConversationListProps {
  tab: InboxTab;
  search: string;
  conversations: readonly ConversationSummary[];
  selectedId: string | null;
  isLoading: boolean;
  nowMs: number;
  pendingCount: number;
  onTabChange: (tab: InboxTab) => void;
  onSearchChange: (search: string) => void;
  onSelect: (id: string) => void;
}

export function ConversationList({
  tab,
  search,
  conversations,
  selectedId,
  isLoading,
  nowMs,
  pendingCount,
  onTabChange,
  onSearchChange,
  onSelect,
}: ConversationListProps) {
  return (
    <section
      aria-label="Conversaciones"
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.75rem] border border-tertiary/30 bg-[#FCF6EB]"
    >
      <div className="flex flex-col gap-3 border-b border-tertiary/25 p-3">
        <div
          role="group"
          aria-label="Filtrar conversaciones"
          className="flex gap-1 rounded-full border border-secondary/15 bg-white p-1"
        >
          {TABS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={tab === option.value}
              onClick={() => onTabChange(option.value)}
              className={cn(
                "inline-flex min-h-11 flex-auto cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 font-sans text-sm whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary",
                tab === option.value
                  ? "bg-secondary font-bold text-primary"
                  : "text-secondary hover:bg-secondary/5",
              )}
            >
              {option.label}
              {option.value === "pending" && pendingCount > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-red-700 px-1.5 font-sans text-xs font-bold text-white tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-secondary/70"
          />
          <input
            type="search"
            inputMode="tel"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar por número"
            aria-label="Buscar conversación por número"
            className="h-12 w-full rounded-full border border-secondary/15 bg-white pr-12 pl-11 font-sans text-base text-secondary caret-secondary outline-none placeholder:text-secondary/65 focus-visible:border-tertiary focus-visible:ring-2 focus-visible:ring-tertiary/40 [&::-webkit-search-cancel-button]:appearance-none"
          />
          {search && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => onSearchChange("")}
              className="absolute top-1/2 right-0.5 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-secondary/70 hover:bg-secondary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <ul
        className="flex min-h-0 flex-1 flex-col desk:overflow-y-auto"
        aria-busy={isLoading}
      >
        {isLoading &&
          [0, 1, 2, 3].map((key) => (
            <li
              key={key}
              className="m-3 h-20 animate-pulse rounded-2xl bg-secondary/5"
            />
          ))}
        {!isLoading && conversations.length === 0 && (
          <li className="flex flex-col items-center gap-4 px-6 py-12 text-center font-sans text-base text-secondary/80">
            {search
              ? "Ningún chat coincide con ese número."
              : tab === "pending"
                ? "Nadie está esperando respuesta. Todo al día."
                : tab === "closed"
                  ? "Todavía no hay chats terminados."
                  : "Cuando una clienta escriba al WhatsApp del spa, su chat aparecerá aquí."}
            {tab === "pending" && !search && (
              <button
                type="button"
                onClick={() => onTabChange("all")}
                className={SECONDARY_BUTTON}
              >
                Ver todas las conversaciones
              </button>
            )}
          </li>
        )}
        {!isLoading &&
          conversations.map((conversation) => {
            const isSelected = conversation.id === selectedId;
            const status = rowStatus(conversation);
            const last = conversation.lastMessage;
            return (
              <li
                key={conversation.id}
                className="border-b border-tertiary/20 last:border-b-0"
              >
                <button
                  type="button"
                  data-chat-row={conversation.id}
                  onClick={() => onSelect(conversation.id)}
                  aria-current={isSelected ? "true" : undefined}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2 py-3.5 pr-3 pl-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tertiary",
                    isSelected ? "bg-quaternary/35" : "hover:bg-quaternary/15",
                  )}
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate font-sans text-base font-bold text-secondary tabular-nums">
                        {maskWhatsappPhone(conversation.phoneNumber)}
                      </span>
                      <span className="shrink-0 font-sans text-xs text-secondary/75">
                        {relativeTime(conversation.lastMessageAt, nowMs)}
                      </span>
                    </span>
                    {last && (
                      <span className="line-clamp-2 font-sans text-sm break-words text-secondary/80">
                        {last.processedBy === "bot"
                          ? "Asistente: "
                          : last.processedBy === "human"
                            ? "Equipo: "
                            : ""}
                        {last.content}
                      </span>
                    )}
                    {status && (
                      <span>
                        <StatusPill tone={status.tone}>
                          {status.label}
                        </StatusPill>
                      </span>
                    )}
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-5 shrink-0 text-secondary/50 desk:hidden"
                  />
                </button>
              </li>
            );
          })}
      </ul>
    </section>
  );
}
