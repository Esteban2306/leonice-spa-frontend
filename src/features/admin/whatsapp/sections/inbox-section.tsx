"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";
import { BrandLoader } from "@/src/components/brand/brand-loader";
import { useMinuteClock } from "@/src/lib/date/use-minute-clock";
import { useConduitActions } from "@/src/features/admin/hooks/use-conduit-actions";
import {
  useConduitOverview,
  useConversationMessages,
  useConversations,
} from "@/src/features/admin/hooks/use-conduit";
import { useDebouncedValue } from "@/src/features/admin/hooks/use-debounced-value";
import type { ConversationMessage } from "@/src/features/admin/types/conduit.types";

import { ErrorPanel } from "../components/error-panel";
import { EmptyState, SECONDARY_BUTTON } from "../components/section-card";
import { ConversationList, type InboxTab } from "../inbox/conversation-list";
import { ConversationThread } from "../inbox/conversation-thread";
import { useHydrated } from "../lib/use-hydrated";
import { BELOW_DESK, useVisibleViewport } from "../lib/use-visible-viewport";
import { needsAttention, sortForInbox } from "../lib/whatsapp-format";

const PENDING_PARAMS = { limit: 100 } as const;
const PAGE = 50;

// Chat that was opened from the list, so closing it can go back in history.
// Module scope: it has to survive leaving for the client file and returning.
let openedFromList: string | null = null;

export function InboxSection() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const nowMs = useMinuteClock();
  const selectedId = searchParams.get("chat");
  const lookup = (searchParams.get("buscar") ?? "").replace(/\D/g, "");
  const [tab, setTab] = useState<InboxTab>(
    lookup || selectedId ? "all" : "pending",
  );
  const [search, setSearch] = useState(lookup);
  const viewport = useVisibleViewport();
  const digits = search.replace(/\D/g, "");
  const debouncedDigits = useDebouncedValue(digits, 350, digits);

  const hydrated = useHydrated();
  const pendingQuery = useConversations(PENDING_PARAMS);
  const pendingData = hydrated ? pendingQuery.data : undefined;
  const listParams = useMemo(
    () => ({
      limit: PAGE,
      ...(debouncedDigits ? { search: debouncedDigits } : {}),
      ...(tab === "closed" ? { status: "COMPLETED" as const } : {}),
    }),
    [tab, debouncedDigits],
  );
  const listQuery = useConversations(listParams, {
    enabled: tab !== "pending",
  });
  const listData = hydrated ? listQuery.data : undefined;
  const overview = useConduitOverview();
  const actions = useConduitActions();

  const pendingConversations = useMemo(
    () => sortForInbox((pendingData?.data ?? []).filter(needsAttention)),
    [pendingData],
  );
  const visible = useMemo(() => {
    if (tab === "pending") {
      return debouncedDigits
        ? pendingConversations.filter((c) =>
            c.phoneNumber.includes(debouncedDigits),
          )
        : pendingConversations;
    }
    return sortForInbox(listData?.data ?? []);
  }, [tab, debouncedDigits, pendingConversations, listData]);

  const found =
    [...(pendingData?.data ?? []), ...(listData?.data ?? [])].find(
      (c) => c.id === selectedId,
    ) ?? null;
  // A search or a filter can drop the open chat from the lists: keep it, and
  // the reply being written, on screen.
  const [remembered, setRemembered] = useState(found);
  if (found && found !== remembered) setRemembered(found);
  const selected = found ?? (remembered?.id === selectedId ? remembered : null);
  const open = Boolean(selectedId);
  const resolving = !hydrated || pendingQuery.isLoading || listQuery.isLoading;

  const messagesQuery = useConversationMessages(selected?.id ?? null);
  const messages = useMemo(() => {
    const pages = messagesQuery.data?.pages ?? [];
    const seen = new Set<string>();
    const ordered: ConversationMessage[] = [];
    for (const page of [...pages].reverse()) {
      for (const message of page) {
        if (seen.has(message.id)) continue;
        seen.add(message.id);
        ordered.push(message);
      }
    }
    return ordered.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [messagesQuery.data]);

  const select = (id: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id) params.set("chat", id);
    else params.delete("chat");
    const qs = params.toString();
    const href = qs ? `${pathname}?${qs}` : pathname;
    // A chat opened from the list adds one history entry, so the phone's
    // back gesture returns to the list instead of leaving Mensajes.
    if (id && !selectedId) {
      openedFromList = id;
      router.push(href, { scroll: false });
    } else if (!id && openedFromList === selectedId) {
      openedFromList = null;
      router.back();
    } else {
      if (id && openedFromList === selectedId) openedFromList = id;
      router.replace(href, { scroll: false });
    }
  };

  // Behind the full-screen chat nothing else should take focus, and closing it
  // returns to the row it came from.
  const lastOpenRef = useRef<string | null>(null);
  useEffect(() => {
    if (!selectedId) {
      const last = lastOpenRef.current;
      lastOpenRef.current = null;
      if (last)
        document
          .querySelector<HTMLElement>(`[data-chat-row="${CSS.escape(last)}"]`)
          ?.focus();
      return;
    }
    lastOpenRef.current = selectedId;
    if (!window.matchMedia(BELOW_DESK).matches) return;
    const behind = document.querySelectorAll<HTMLElement>(
      'nav[aria-label="Navegación del panel"], a[href="#contenido"]',
    );
    behind.forEach((element) => (element.inert = true));
    return () => behind.forEach((element) => (element.inert = false));
  }, [selectedId]);

  const activeQuery = tab === "pending" ? pendingQuery : listQuery;
  const canSend =
    !overview.data || overview.data.connection?.status === "CONNECTED";

  const status = overview.data?.connection?.status;
  const botStatus = overview.data?.bot?.status;
  const availability = {
    connected: status ? status === "CONNECTED" : undefined,
    botActive: botStatus ? botStatus === "ACTIVE" : undefined,
    systemPaused: Boolean(overview.data?.systemPause?.paused),
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col desk:grid desk:grid-cols-[minmax(17rem,24rem)_minmax(0,1fr)] desk:grid-rows-[minmax(0,1fr)] desk:gap-4">
      <div
        className={cn("flex min-h-0 flex-col", selected && "max-desk:hidden")}
      >
        {hydrated && activeQuery.isError ? (
          <ErrorPanel
            error={activeQuery.error}
            onRetry={() => void activeQuery.refetch()}
          />
        ) : (
          <ConversationList
            tab={tab}
            search={search}
            conversations={visible}
            selectedId={selected?.id ?? null}
            isLoading={!hydrated || activeQuery.isLoading}
            nowMs={nowMs}
            pendingCount={pendingConversations.length}
            onTabChange={setTab}
            onSearchChange={setSearch}
            onSelect={select}
          />
        )}
      </div>

      <div
        style={open ? viewport : undefined}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.defaultPrevented) return;
          // While typing, Escape must not throw the reply away.
          if ((event.target as HTMLElement).closest("textarea, input")) return;
          // Menus and dialogs are portals: their Escape is theirs.
          if (event.currentTarget.contains(event.target as Node)) select(null);
        }}
        className={cn(
          "min-h-0 flex-col",
          open
            ? "flex max-desk:fixed max-desk:inset-0 max-desk:z-[45]"
            : "hidden desk:flex",
        )}
      >
        {selected ? (
          <ConversationThread
            key={selected.id}
            conversation={selected}
            messages={messages}
            isLoading={messagesQuery.isLoading}
            error={messagesQuery.error}
            hasOlder={Boolean(messagesQuery.hasNextPage)}
            isLoadingOlder={messagesQuery.isFetchingNextPage}
            canSend={canSend}
            availability={availability}
            nowMs={nowMs}
            actions={actions}
            onLoadOlder={() => void messagesQuery.fetchNextPage()}
            onRetry={() => void messagesQuery.refetch()}
            onBack={() => select(null)}
          />
        ) : open ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#FCF6EB] p-6 text-center desk:rounded-[2rem] desk:border desk:border-tertiary/30">
            {resolving ? (
              <BrandLoader label="Abriendo la conversación…" />
            ) : (
              <p className="max-w-sm font-sans text-base text-secondary">
                No encontramos ese chat. Búscalo por el número en la lista.
              </p>
            )}
            <button
              type="button"
              onClick={() => select(null)}
              className={SECONDARY_BUTTON}
            >
              Volver a las conversaciones
            </button>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-[2rem] border border-tertiary/30 bg-[#FCF6EB] p-6">
            <EmptyState title="Elige una conversación">
              Las que están por responder aparecen primero.
            </EmptyState>
          </div>
        )}
      </div>
    </div>
  );
}
