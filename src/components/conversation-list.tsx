"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckCheckIcon, CheckIcon, SearchIcon } from "../lib/icons";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface Conversation {
  id: string;
  name: string;
  /** Image URL or a custom node. Falls back to initials. */
  avatar?: string | React.ReactNode;
  /** Last message text. */
  preview?: string;
  /** Already formatted, for example "9:41" or "Tue". */
  time?: string;
  unread?: number;
  pinned?: boolean;
  muted?: boolean;
  online?: boolean;
  /** The other side is typing: the preview becomes an animated "typing" line. */
  typing?: boolean;
  /** Delivery state of your own last message. */
  receipt?: "sent" | "read";
}

export interface ConversationListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  conversations: Conversation[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string) => void;
  /** Show a filter field above the list. Default true. */
  searchable?: boolean;
  /** Default "Search messages". */
  searchPlaceholder?: string;
  /** Rows shown as skeletons while loading. */
  loading?: boolean;
  /** Shown when there are no conversations at all. */
  emptyState?: React.ReactNode;
  /** Accessible name of the list. Default "Conversations". */
  label?: string;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function PinGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn(blockReset, "size-3")}>
      <path d="M12 17v5M9 3h6l-1 7 4 3v2H6v-2l4-3z" />
    </svg>
  );
}

function MuteGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn(blockReset, "size-3")}>
      <path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6" />
    </svg>
  );
}

function TypingDots({ reduced }: { reduced: boolean }) {
  return (
    <span aria-hidden="true" className={cn(blockReset, "inline-flex items-center gap-0.5")}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className={cn(blockReset, "size-1 rounded-pui-full bg-pui-primary")}
          animate={reduced ? undefined : { y: [0, -2.5, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}

/**
 * The inbox column of a messaging app: avatars with presence, unread counts that bold the row,
 * pinned and muted states, read receipts, a live "typing" line, a filter field with an honest
 * no-results state, loading skeletons, and arrow-key navigation with a single tab stop.
 */
export const ConversationList = React.forwardRef<HTMLDivElement, ConversationListProps>(function ConversationList(
  {
    conversations,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    searchable = true,
    searchPlaceholder = "Search messages",
    loading = false,
    emptyState,
    label = "Conversations",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: (next) => {
      if (next !== null) onValueChange?.(next);
    },
    name: "ConversationList",
  });
  const [query, setQuery] = React.useState("");
  const listRef = React.useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase();
  const filtered = q
    ? conversations.filter((c) => c.name.toLowerCase().includes(q) || c.preview?.toLowerCase().includes(q))
    : conversations;
  const pinned = filtered.filter((c) => c.pinned);
  const rest = filtered.filter((c) => !c.pinned);
  const ordered = [...pinned, ...rest];
  const tabStop = ordered.some((c) => c.id === value) ? value : (ordered[0]?.id ?? null);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const els = [...(listRef.current?.querySelectorAll<HTMLElement>("[role='option']") ?? [])];
    const index = els.indexOf(document.activeElement as HTMLElement);
    if (index === -1) return;
    event.preventDefault();
    const next =
      event.key === "Home" ? 0 : event.key === "End" ? els.length - 1 : Math.min(els.length - 1, Math.max(0, index + (event.key === "ArrowDown" ? 1 : -1)));
    els[next]?.focus();
  };

  const row = (c: Conversation) => {
    const selected = c.id === value;
    const unread = c.unread && c.unread > 0 ? (c.unread > 99 ? "99+" : String(c.unread)) : null;
    const parts = [c.name, c.typing ? "typing" : c.preview, c.time, unread ? `${unread} unread` : null, c.muted ? "muted" : null, c.pinned ? "pinned" : null];
    return (
      <div
        key={c.id}
        role="option"
        aria-selected={selected}
        aria-label={parts.filter(Boolean).join(", ")}
        tabIndex={c.id === tabStop ? 0 : -1}
        data-unread={unread ? "" : undefined}
        onClick={() => setValue(c.id)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setValue(c.id);
          }
        }}
        className={cn(
          blockReset,
          focusRing,
          "relative flex cursor-pointer items-center gap-3 rounded-pui-lg px-2.5 py-2 transition-colors",
          selected ? "bg-pui-primary/10" : "hover:bg-pui-muted",
        )}
      >
        <span className={cn(blockReset, "relative shrink-0")}>
          {typeof c.avatar === "string" ? (
            <img src={c.avatar} alt="" className={cn(blockReset, "size-11 rounded-pui-full object-cover")} />
          ) : c.avatar ? (
            <span className={cn(blockReset, "inline-flex size-11 items-center justify-center overflow-hidden rounded-pui-full")}>{c.avatar}</span>
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                blockReset,
                "inline-flex size-11 items-center justify-center rounded-pui-full bg-pui-primary/14 text-sm font-semibold text-pui-primary-text",
              )}
            >
              {initials(c.name)}
            </span>
          )}
          {c.online ? (
            <span
              aria-hidden="true"
              className={cn(blockReset, "absolute bottom-0 right-0 size-3 rounded-pui-full bg-pui-success ring-2 ring-pui-surface")}
            />
          ) : null}
        </span>
        <span className={cn(blockReset, "flex min-w-0 flex-1 flex-col gap-0.5")}>
          <span className={cn(blockReset, "flex items-baseline gap-2")}>
            <span className={cn(blockReset, "truncate text-sm text-pui-foreground", unread ? "font-semibold" : "font-medium")}>{c.name}</span>
            {c.muted ? (
              <span aria-hidden="true" className={cn(blockReset, "inline-flex text-pui-muted-foreground")}>
                <MuteGlyph />
              </span>
            ) : null}
            <span
              className={cn(
                blockReset,
                "ml-auto shrink-0 text-xs tabular-nums",
                unread && !c.muted ? "font-medium text-pui-primary-text" : "text-pui-muted-foreground",
              )}
            >
              {c.time}
            </span>
          </span>
          <span className={cn(blockReset, "flex items-center gap-2")}>
            {c.typing ? (
              <span className={cn(blockReset, "flex min-w-0 flex-1 items-center gap-1.5 text-sm text-pui-primary-text")}>
                <TypingDots reduced={reduced} />
                <span className={cn(blockReset, "truncate italic")}>typing…</span>
              </span>
            ) : (
              <span
                className={cn(
                  blockReset,
                  "flex min-w-0 flex-1 items-center gap-1 text-sm",
                  unread ? "text-pui-foreground" : "text-pui-muted-foreground",
                )}
              >
                {c.receipt ? (
                  <span aria-hidden="true" className={cn(blockReset, "inline-flex shrink-0", c.receipt === "read" ? "text-pui-primary-text" : "")}>
                    {c.receipt === "read" ? <CheckCheckIcon className="size-3.5" /> : <CheckIcon className="size-3.5" />}
                  </span>
                ) : null}
                <span className={cn(blockReset, "truncate")}>{c.preview}</span>
              </span>
            )}
            {c.pinned && !unread ? (
              <span aria-hidden="true" className={cn(blockReset, "inline-flex shrink-0 text-pui-muted-foreground")}>
                <PinGlyph />
              </span>
            ) : null}
            {unread ? (
              <span
                aria-hidden="true"
                className={cn(
                  blockReset,
                  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-pui-full px-1.5 text-[11px] font-semibold tabular-nums",
                  c.muted ? "bg-pui-muted-foreground/25 text-pui-foreground" : "bg-pui-primary text-pui-primary-foreground",
                )}
              >
                {unread}
              </span>
            ) : null}
          </span>
        </span>
      </div>
    );
  };

  const heading = (text: string) => (
    <div role="presentation" className={cn(blockReset, "px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-pui-muted-foreground")}>
      {text}
    </div>
  );

  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex min-h-0 w-full flex-col gap-2 text-pui-foreground", className)}>
      {searchable ? (
        <label className={cn(blockReset, "relative flex items-center")}>
          <span className={cn(blockReset, "sr-only")}>{searchPlaceholder}</span>
          <SearchIcon aria-hidden="true" className="pointer-events-none absolute left-3 size-4 text-pui-muted-foreground" />
          <input
            type="search"
            value={query}
            placeholder={searchPlaceholder}
            onChange={(event) => setQuery(event.target.value)}
            className={cn(
              controlReset,
              focusRing,
              "h-9 w-full rounded-pui-full bg-pui-muted pl-9 pr-3 text-sm text-pui-foreground placeholder:text-pui-muted-foreground",
            )}
          />
        </label>
      ) : null}
      {loading ? (
        <ul aria-busy="true" aria-label={`Loading ${label.toLowerCase()}`} className={cn(listReset, "flex flex-col gap-1")}>
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className={cn(blockReset, "flex items-center gap-3 px-2.5 py-2")}>
              <span className={cn(blockReset, "size-11 shrink-0 animate-pulse rounded-pui-full bg-pui-skeleton")} />
              <span className={cn(blockReset, "flex flex-1 flex-col gap-2")}>
                <span className={cn(blockReset, "h-3 w-1/3 animate-pulse rounded-pui-sm bg-pui-skeleton")} />
                <span className={cn(blockReset, "h-3 w-3/4 animate-pulse rounded-pui-sm bg-pui-skeleton")} />
              </span>
            </li>
          ))}
        </ul>
      ) : conversations.length === 0 ? (
        <div className={cn(blockReset, "px-4 py-10 text-center text-sm text-pui-muted-foreground")}>{emptyState ?? "No conversations yet"}</div>
      ) : ordered.length === 0 ? (
        <div role="status" className={cn(blockReset, "px-4 py-10 text-center text-sm text-pui-muted-foreground")}>
          No conversations match “{query.trim()}”
        </div>
      ) : (
        <div
          ref={listRef}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          onKeyDown={onKeyDown}
          className={cn(blockReset, "flex min-h-0 flex-col gap-0.5 overflow-y-auto")}
        >
          {pinned.length > 0 && rest.length > 0 ? (
            <>
              <div role="group" aria-label="Pinned" className={cn(blockReset, "flex flex-col gap-0.5")}>
                {heading("Pinned")}
                {pinned.map(row)}
              </div>
              <div role="group" aria-label="All messages" className={cn(blockReset, "flex flex-col gap-0.5")}>
                {heading("All messages")}
                {rest.map(row)}
              </div>
            </>
          ) : (
            ordered.map(row)
          )}
        </div>
      )}
    </div>
  );
});
