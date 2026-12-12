"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ArchiveIcon, StarIcon } from "../lib/icons";
import { toIdPart } from "../lib/ids";
import { easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface Message {
  id: string;
  from: string;
  subject: string;
  preview?: string;
  /** Preformatted time label, e.g. "9:41" or "Mon". */
  time: string;
  unread?: boolean;
  starred?: boolean;
  /** Short label chip, e.g. "Billing". */
  label?: string;
}

export interface MessageListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  messages: readonly Message[];
  /** Enter, o or a click on a row. */
  onOpen?: (message: Message) => void;
  /** e, the row button or the bulk Archive button. Remove the ids from `messages` to animate them out. */
  onArchive?: (ids: string[]) => void;
  /** s or the star button. */
  onToggleStar?: (id: string, starred: boolean) => void;
  /** Shift+U toggles read state of the selection or the active row. */
  onMarkRead?: (ids: string[], read: boolean) => void;
  /** Accessible name. Default "Messages". */
  label?: string;
  /** Shown when the list is empty. */
  empty?: React.ReactNode;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "")).toUpperCase();
}

/**
 * Inbox list that keyboard people can triage at speed: j/k to move, x to select, e to archive,
 * s to star and Shift+U to toggle read, a header that turns into a bulk bar while rows are
 * selected (Shift+click selects a range), and archived rows collapse out instead of jumping.
 */
export const MessageList = React.forwardRef<HTMLDivElement, MessageListProps>(function MessageList(
  { messages, onOpen, onArchive, onToggleStar, onMarkRead, label = "Messages", empty, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const reactId = toIdPart(React.useId());
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(() => new Set());
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const anchor = React.useRef<string | null>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const ids = messages.map((m) => m.id);
  const active = activeId && ids.includes(activeId) ? activeId : (ids[0] ?? null);
  const liveSelected = new Set([...selected].filter((id) => ids.includes(id)));
  const count = liveSelected.size;
  const allSelected = count > 0 && count === ids.length;

  const focusRow = (id: string | null) => {
    if (!id) return;
    setActiveId(id);
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id)}"] [data-main]`)?.focus());
  };

  const toggle = (id: string, range = false) => {
    setSelected((prev) => {
      const next = new Set([...prev].filter((x) => ids.includes(x)));
      if (range && anchor.current && ids.includes(anchor.current)) {
        const [a, b] = [ids.indexOf(anchor.current), ids.indexOf(id)].sort((x, y) => x - y);
        for (const x of ids.slice(a, (b ?? 0) + 1)) next.add(x);
      } else if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    anchor.current = id;
  };

  const archive = (target: string[], from: string | null = active) => {
    if (!target.length) return;
    const index = ids.indexOf(from ?? "");
    const rest = ids.filter((id) => !target.includes(id));
    const nextActive = rest.find((id) => ids.indexOf(id) > index) ?? rest[rest.length - 1] ?? null;
    onArchive?.(target);
    setSelected(new Set());
    if (nextActive) focusRow(nextActive);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, rowId: string) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const index = ids.indexOf(rowId);
    const message = messages[index];
    const key = event.key;
    if (key === "j" || key === "ArrowDown") focusRow(ids[Math.min(ids.length - 1, index + 1)] ?? null);
    else if (key === "k" || key === "ArrowUp") focusRow(ids[Math.max(0, index - 1)] ?? null);
    else if (key === "Home") focusRow(ids[0] ?? null);
    else if (key === "End") focusRow(ids[ids.length - 1] ?? null);
    else if (key === "x" && message) toggle(message.id);
    else if (key === "e" && message) archive(count ? [...liveSelected] : [message.id], message.id);
    else if (key === "s" && message) onToggleStar?.(message.id, !message.starred);
    else if (key === "U" && event.shiftKey && message) {
      const target = count ? messages.filter((m) => liveSelected.has(m.id)) : [message];
      onMarkRead?.(target.map((m) => m.id), target.some((m) => m.unread));
    } else if ((key === "Enter" || key === "o") && message) onOpen?.(message);
    else if (key === "Escape" && count) setSelected(new Set());
    else return;
    event.preventDefault();
  };

  const iconButton = cn(
    controlReset,
    focusRing,
    "flex size-7 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground",
  );
  const unreadInSelection = messages.some((m) => liveSelected.has(m.id) && m.unread);

  return (
    <div
      ref={ref}
      {...props}
      className={cn(
        blockReset,
        "flex w-full flex-col overflow-hidden rounded-pui-lg border border-pui-border bg-pui-background text-pui-foreground",
        className,
      )}
    >
      <div className={cn(blockReset, "flex h-11 items-center gap-2 border-b border-pui-border px-3")}>
        <input
          type="checkbox"
          aria-label={allSelected ? "Clear selection" : "Select all"}
          checked={allSelected}
          ref={(el) => {
            if (el) el.indeterminate = count > 0 && !allSelected;
          }}
          disabled={!ids.length}
          onChange={() => setSelected(allSelected ? new Set() : new Set(ids))}
          className={cn(focusRing, "size-4 cursor-pointer accent-(--pui-primary)")}
        />
        <AnimatePresence mode="wait" initial={false}>
          {count ? (
            <motion.div
              key="bulk"
              className={cn(blockReset, "flex flex-1 items-center gap-1")}
              initial={reduced ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: 6 }}
              transition={{ duration: 0.15, ease: easings.out }}
            >
              <span className={cn(blockReset, "mr-auto text-sm font-medium tabular-nums")} aria-live="polite">
                {count} selected
              </span>
              <button type="button" onClick={() => archive([...liveSelected])} className={cn(iconButton, "w-auto gap-1.5 px-2 text-xs")}>
                <ArchiveIcon className="size-3.5" /> Archive
              </button>
              <button
                type="button"
                onClick={() => onMarkRead?.([...liveSelected], unreadInSelection)}
                className={cn(iconButton, "w-auto px-2 text-xs")}
              >
                {unreadInSelection ? "Mark read" : "Mark unread"}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="title"
              className={cn(blockReset, "flex flex-1 items-center justify-between gap-2")}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.15, ease: easings.out }}
            >
              <span id={`${reactId}-label`} className={cn(blockReset, "text-sm font-semibold")}>
                {label}
              </span>
              <span className={cn(blockReset, "text-xs tabular-nums text-pui-muted-foreground")}>
                {messages.filter((m) => m.unread).length} unread
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {messages.length === 0 ? (
        <div className={cn(blockReset, "px-4 py-10 text-center text-sm text-pui-muted-foreground")}>{empty ?? "You're all caught up."}</div>
      ) : null}
      <ul ref={listRef} aria-label={label} className={cn(listReset, "flex flex-col")}>
        <AnimatePresence initial={false}>
          {messages.map((message) => {
            const isSelected = liveSelected.has(message.id);
            const isActive = message.id === active;
            return (
              <motion.li
                key={message.id}
                data-row={message.id}
                data-selected={isSelected || undefined}
                layout={reduced ? false : "position"}
                initial={reduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduced ? { opacity: 0, height: 0, transition: { duration: 0 } } : { opacity: 0, height: 0, x: 24 }}
                transition={{ duration: 0.22, ease: easings.out }}
                className={cn(
                  blockReset,
                  "group relative overflow-hidden border-b border-pui-border last:border-b-0",
                  isSelected ? "bg-pui-primary/8" : "hover:bg-pui-muted/60",
                )}
              >
                <div className={cn(blockReset, "flex items-center gap-3 px-3 py-2.5")}>
                  <span
                    aria-hidden="true"
                    className={cn(
                      blockReset,
                      "absolute inset-y-0 left-0 w-0.5 bg-pui-primary transition-opacity",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <input
                    type="checkbox"
                    data-action
                    tabIndex={-1}
                    aria-label={`Select message from ${message.from}`}
                    checked={isSelected}
                    onChange={() => undefined}
                    onClick={(e) => toggle(message.id, e.shiftKey)}
                    className={cn("size-4 shrink-0 cursor-pointer accent-(--pui-primary)")}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      blockReset,
                      "flex size-8 shrink-0 items-center justify-center rounded-pui-full bg-pui-muted text-xs font-semibold text-pui-muted-foreground",
                    )}
                  >
                    {initials(message.from)}
                  </span>
                  <button
                    type="button"
                    data-main
                    tabIndex={isActive ? 0 : -1}
                    onFocus={() => setActiveId(message.id)}
                    onKeyDown={(e) => onKeyDown(e, message.id)}
                    onClick={() => {
                      setActiveId(message.id);
                      onOpen?.(message);
                    }}
                    aria-label={`${message.unread ? "Unread. " : ""}${message.from}: ${message.subject}. ${message.time}`}
                    className={cn(controlReset, focusRing, "flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 rounded-pui-sm text-left")}
                  >
                    <span className={cn(blockReset, "flex items-center gap-2")}>
                      {message.unread ? <span aria-hidden="true" className={cn(blockReset, "size-2 shrink-0 rounded-pui-full bg-pui-primary")} /> : null}
                      <span className={cn(blockReset, "truncate text-sm", message.unread ? "font-semibold" : "text-pui-muted-foreground")}>
                        {message.from}
                      </span>
                      {message.label ? (
                        <span className={cn(blockReset, "shrink-0 rounded-pui-sm bg-pui-muted px-1.5 text-[10px] font-medium text-pui-muted-foreground")}>
                          {message.label}
                        </span>
                      ) : null}
                      <span className={cn(blockReset, "ml-auto shrink-0 text-xs tabular-nums text-pui-muted-foreground group-hover:opacity-0 group-focus-within:opacity-0")}>
                        {message.time}
                      </span>
                    </span>
                    <span className={cn(blockReset, "truncate text-sm", message.unread ? "font-medium text-pui-foreground" : "text-pui-foreground/80")}>
                      {message.subject}
                      {message.preview ? <span className={cn(blockReset, "font-normal text-pui-muted-foreground")}> — {message.preview}</span> : null}
                    </span>
                  </button>
                  <span
                    className={cn(
                      blockReset,
                      "absolute right-11 top-1/2 flex -translate-y-1/2 items-center gap-0.5 rounded-pui-md bg-pui-background/90 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100",
                    )}
                  >
                    <button
                      type="button"
                      data-action
                      tabIndex={-1}
                      aria-label={`Archive message from ${message.from}`}
                      onClick={() => archive([message.id])}
                      className={iconButton}
                    >
                      <ArchiveIcon className="size-4" />
                    </button>
                  </span>
                  <button
                    type="button"
                    data-action
                    tabIndex={-1}
                    aria-pressed={!!message.starred}
                    aria-label={message.starred ? `Unstar message from ${message.from}` : `Star message from ${message.from}`}
                    onClick={() => onToggleStar?.(message.id, !message.starred)}
                    className={cn(iconButton, message.starred ? "text-pui-warning" : null)}
                  >
                    <motion.span
                      key={message.starred ? "on" : "off"}
                      initial={reduced || !message.starred ? false : { scale: 0.5, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 18 }}
                      className={cn(blockReset, "flex")}
                    >
                      <StarIcon className="size-4" fill={message.starred ? "currentColor" : "none"} />
                    </motion.span>
                  </button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
});
