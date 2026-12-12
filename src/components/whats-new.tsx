"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckCheckIcon, ExternalLinkIcon, SparklesIcon } from "../lib/icons";
import { easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Align, Tone } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export type WhatsNewTag = "new" | "improved" | "fixed";

export interface WhatsNewEntry {
  /** Stable id: unread state is tracked by it, not by position or date. */
  id: string;
  title: string;
  /** Display text, e.g. "Nov 12". */
  date?: string;
  /** Entries with the same release are grouped under one heading, e.g. "v2.4". Default: grouped by date. */
  release?: string;
  tag?: WhatsNewTag;
  body?: React.ReactNode;
  /** "Learn more" link. */
  href?: string;
}

export interface WhatsNewListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Newest first. */
  entries: readonly WhatsNewEntry[];
  /** Id of the newest entry the user has seen. Entries above it are unread. */
  lastSeenId?: string;
  /** Mark everything read; shows a "Mark all read" button when there are unread entries. */
  onMarkAllRead?: () => void;
  /** Heading. Default "What's new". */
  title?: React.ReactNode;
  /** Link to the full changelog at the bottom. */
  changelogHref?: string;
  /** Stagger the entries in on mount. Default false, so a server-rendered list is visible before hydration; WhatsNew turns it on. */
  animateIn?: boolean;
}

export interface WhatsNewProps extends Omit<WhatsNewListProps, "onMarkAllRead" | "lastSeenId" | "animateIn"> {
  /** Controlled id of the newest seen entry. */
  lastSeenId?: string;
  defaultLastSeenId?: string;
  /** Called with the newest entry's id when the user has seen everything. Persist it per user. */
  onSeen?: (id: string) => void;
  /** Persist the last seen id in localStorage under this key (read after mount, so SSR stays stable). */
  storageKey?: string;
  /** Mark everything read when the panel closes. Default true. */
  markReadOnClose?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Trigger text. Default "What's new". */
  label?: string;
  /** Panel alignment. Default "end". */
  align?: Align;
}

const TAGS: Record<WhatsNewTag, { label: string; tone: Tone }> = {
  new: { label: "New", tone: "primary" },
  improved: { label: "Improved", tone: "info" },
  fixed: { label: "Fixed", tone: "success" },
};

/**
 * Number of unread entries: those above lastSeenId. With no id yet, everything is unread. An id
 * that is no longer in the list counts as all read, so trimming old entries never relights the dot.
 */
export function countUnread(entries: readonly WhatsNewEntry[], lastSeenId: string | undefined): number {
  if (lastSeenId === undefined) return entries.length;
  const at = entries.findIndex((e) => e.id === lastSeenId);
  return at < 0 ? 0 : at;
}

/** The release list on its own, for a sidebar or a changelog page. WhatsNew shows it in a popover. */
export const WhatsNewList = React.forwardRef<HTMLDivElement, WhatsNewListProps>(function WhatsNewList(
  { entries, lastSeenId, onMarkAllRead, title = "What's new", changelogHref, animateIn = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const headingId = React.useId();
  const unread = countUnread(entries, lastSeenId);
  const groups: { key: string; entries: { entry: WhatsNewEntry; index: number }[] }[] = [];
  entries.forEach((entry, index) => {
    const key = entry.release ?? entry.date ?? "";
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.entries.push({ entry, index });
    else groups.push({ key, entries: [{ entry, index }] });
  });

  return (
    <div ref={ref} role="region" aria-labelledby={headingId} {...props} className={cn(blockReset, "flex min-w-0 flex-col text-sm", className)}>
      <div className={cn(blockReset, "flex items-center justify-between gap-3 border-b border-pui-border px-4 py-3")}>
        <h2 id={headingId} className={cn(blockReset, "flex items-center gap-2 text-sm font-semibold text-pui-foreground")}>
          {title}
          {unread > 0 ? (
            <span className={cn(blockReset, "rounded-pui-full bg-pui-primary px-1.5 text-[11px] leading-[18px] font-medium text-pui-primary-foreground tabular-nums")}>
              {`${unread} new`}
            </span>
          ) : null}
        </h2>
        {onMarkAllRead && unread > 0 ? (
          <button
            type="button"
            onClick={onMarkAllRead}
            className={cn(
              controlReset,
              focusRing,
              "inline-flex cursor-pointer items-center gap-1 rounded-pui-md px-1.5 py-1 text-xs font-medium text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground",
            )}
          >
            <CheckCheckIcon aria-hidden="true" className="size-3.5" />
            Mark all read
          </button>
        ) : null}
      </div>
      <div className={cn(blockReset, "max-h-[26rem] overflow-y-auto overscroll-contain")}>
        {entries.length === 0 ? <p className={cn(blockReset, "px-4 py-8 text-center text-sm text-pui-muted-foreground")}>Nothing new yet.</p> : null}
        {groups.map((group) => (
          <section key={group.key || group.entries[0]!.entry.id} className={cn(blockReset, "px-2 py-2")} aria-label={group.key || undefined}>
            {group.key ? <h3 className={cn(blockReset, "px-2 pt-1 pb-1.5 text-xs font-medium text-pui-muted-foreground")}>{group.key}</h3> : null}
            <ul className={listReset}>
              {group.entries.map(({ entry, index }) => {
                const isUnread = index < unread;
                const tag = entry.tag ? TAGS[entry.tag] : undefined;
                return (
                  <motion.li
                    key={entry.id}
                    initial={reduced || !animateIn ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: easings.out, delay: reduced ? 0 : Math.min(index, 6) * 0.035 }}
                    className={cn(blockReset, "relative flex gap-3 rounded-pui-md px-2 py-2.5", isUnread && "bg-pui-primary/5")}
                  >
                    <span aria-hidden="true" className={cn(blockReset, "mt-1.5 flex size-2 shrink-0")}>
                      {isUnread ? <span className={cn(blockReset, "size-2 rounded-pui-full bg-pui-primary")} /> : null}
                    </span>
                    <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col gap-1")}>
                      <div className={cn(blockReset, "flex flex-wrap items-center gap-x-2 gap-y-1")}>
                        {tag ? (
                          <span
                            className={cn(
                              blockReset,
                              "rounded-pui-sm border border-(--pui-tone)/25 bg-(--pui-tone)/10 px-1.5 text-[11px] leading-[18px] font-medium text-(--pui-tone-text)",
                              toneClasses[tag.tone],
                            )}
                          >
                            {tag.label}
                          </span>
                        ) : null}
                        <span className={cn(blockReset, "font-medium text-pui-foreground")}>
                          {entry.title}
                          {isUnread ? <span className="sr-only"> (unread)</span> : null}
                        </span>
                        {entry.date && entry.release ? <span className={cn(blockReset, "ms-auto text-xs text-pui-muted-foreground")}>{entry.date}</span> : null}
                      </div>
                      {entry.body ? <div className={cn(blockReset, "text-[13px] leading-relaxed text-pui-muted-foreground")}>{entry.body}</div> : null}
                      {entry.href ? (
                        <a
                          href={entry.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(blockReset, focusRing, "inline-flex items-center gap-1 self-start rounded-pui-sm text-xs font-medium text-pui-primary-text no-underline hover:underline")}
                        >
                          Learn more
                          <ExternalLinkIcon aria-hidden="true" className="size-3" />
                          <span className="sr-only">about {entry.title} (opens in a new tab)</span>
                        </a>
                      ) : null}
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      {changelogHref ? (
        <div className={cn(blockReset, "border-t border-pui-border px-4 py-2.5")}>
          <a href={changelogHref} className={cn(blockReset, focusRing, "rounded-pui-sm text-xs font-medium text-pui-primary-text no-underline hover:underline")}>
            View full changelog
          </a>
        </div>
      ) : null}
    </div>
  );
});

function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * What's-new button for an app header: an unread dot and count that light only for entries the
 * user hasn't seen (tracked by id), and a popover of releases with New, Improved and Fixed tags.
 */
export const WhatsNew = React.forwardRef<HTMLDivElement, WhatsNewProps>(function WhatsNew(
  {
    entries,
    lastSeenId: lastSeenProp,
    defaultLastSeenId,
    onSeen,
    storageKey,
    markReadOnClose = true,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    label = "What's new",
    align = "end",
    title,
    changelogHref,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [lastSeen, setLastSeen] = useControllableState<string | undefined>({ value: lastSeenProp, defaultValue: defaultLastSeenId, onChange: undefined });
  const [open, setOpen] = useControllableState<boolean>({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: "open" });
  const unread = countUnread(entries, lastSeen);
  const newest = entries[0]?.id;
  const controlled = lastSeenProp !== undefined;

  React.useEffect(() => {
    if (!storageKey || controlled) return;
    const stored = readStored(storageKey);
    if (stored) setLastSeen(stored);
  }, [storageKey, controlled, setLastSeen]);

  const state = useLatestRef({ newest, unread, storageKey, onSeen });
  const markAllRead = React.useCallback(() => {
    const { newest: id, unread: count, storageKey: key, onSeen: seen } = state.current;
    if (!id || count === 0) return;
    setLastSeen(id);
    if (key) {
      try {
        window.localStorage.setItem(key, id);
      } catch {
        // Storage can be unavailable; the dot still clears for this session.
      }
    }
    seen?.(id);
  }, [setLastSeen, state]);

  const onChange = (next: boolean) => {
    setOpen(next);
    if (!next && markReadOnClose) markAllRead();
  };

  return (
    <div ref={ref} {...props} className={cn(blockReset, "inline-flex", className)}>
      <Popover open={open} onOpenChange={onChange}>
        <PopoverTrigger
          aria-label={unread > 0 ? `${label}, ${unread} unread` : label}
          className={cn(
            controlReset,
            focusRing,
            "relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-pui-md border border-pui-border bg-pui-surface px-3 text-sm font-medium text-pui-foreground shadow-pui-xs transition-colors hover:bg-pui-muted aria-expanded:bg-pui-muted",
          )}
        >
          <SparklesIcon aria-hidden="true" className="size-4 text-pui-primary-text" />
          {label}
          {unread > 0 ? (
            <span aria-hidden="true" className={cn(blockReset, "absolute -top-1 -right-1 flex size-2.5")}>
              {reduced ? null : (
                <motion.span
                  className={cn(blockReset, "absolute inset-0 rounded-pui-full bg-pui-primary")}
                  initial={{ scale: 1, opacity: 0.6 }}
                  animate={{ scale: 2.4, opacity: 0 }}
                  transition={{ duration: 1.6, ease: easings.out, repeat: 2, repeatDelay: 0.6 }}
                />
              )}
              <span className={cn(blockReset, "relative size-2.5 rounded-pui-full bg-pui-primary ring-2 ring-pui-surface")} />
            </span>
          ) : null}
        </PopoverTrigger>
        <PopoverContent align={align} initialFocus="content" aria-label={label} className="w-[22rem] p-0">
          <WhatsNewList entries={entries} lastSeenId={lastSeen} onMarkAllRead={markAllRead} title={title} changelogHref={changelogHref} animateIn />
        </PopoverContent>
      </Popover>
    </div>
  );
});
