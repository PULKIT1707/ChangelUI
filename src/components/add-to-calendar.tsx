"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useClickOutside } from "../hooks/use-click-outside";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { CalendarIcon, CheckIcon, ChevronDownIcon, ExternalLinkIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface AddToCalendarEvent {
  title: string;
  /** Date or ISO string. All-day events use the date part only. */
  start: Date | string;
  /** Defaults to one hour after start (or the same day when allDay). */
  end?: Date | string;
  allDay?: boolean;
  location?: string;
  description?: string;
  /** Link to the event page, added to the description and the ICS URL field. */
  url?: string;
}
export type CalendarProvider = "google" | "outlook" | "office365" | "apple" | "ics";
export interface AddToCalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  event: AddToCalendarEvent;
  /** Menu entries in order. Default Google, Outlook.com, Apple Calendar, Download .ics. */
  providers?: CalendarProvider[];
  /** Trigger text. Default "Add to calendar". */
  label?: string;
  /** Base name of the downloaded file. Default: the event title. */
  filename?: string;
  /** Fires when an entry is chosen, before the link opens or the file downloads. */
  onSelect?: (provider: CalendarProvider) => void;
  /** Default "outline". */
  variant?: "solid" | "outline";
  disabled?: boolean;
}
const PROVIDER_LABEL: Record<CalendarProvider, string> = {
  google: "Google Calendar",
  outlook: "Outlook.com",
  office365: "Microsoft 365",
  apple: "Apple Calendar",
  ics: "Download .ics",
};
const toDate = (d: Date | string) => (d instanceof Date ? d : new Date(d));
const pad = (n: number) => String(n).padStart(2, "0");
function range(event: AddToCalendarEvent): [Date, Date] {
  const start = toDate(event.start);
  const end = event.end ? toDate(event.end) : new Date(start.getTime() + (event.allDay ? 86_400_000 : 3_600_000));
  return [start, end];
}
/** UTC stamp (20261209T150000Z), or a floating date (20261209) for all-day events. */
function stamp(d: Date, allDay?: boolean) {
  if (allDay) return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}
function details(event: AddToCalendarEvent) {
  return [event.description, event.url].filter(Boolean).join("\n\n");
}
/** Google Calendar "create event" link. */
export function googleCalendarUrl(event: AddToCalendarEvent): string {
  const [start, end] = range(event);
  const p = new URLSearchParams({ action: "TEMPLATE", text: event.title, dates: `${stamp(start, event.allDay)}/${stamp(end, event.allDay)}` });
  const body = details(event);
  if (body) p.set("details", body);
  if (event.location) p.set("location", event.location);
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}
/** Outlook.com (or Microsoft 365 with `office365`) compose link. */
export function outlookCalendarUrl(event: AddToCalendarEvent, office365 = false): string {
  const [start, end] = range(event);
  const p = new URLSearchParams({ path: "/calendar/action/compose", rru: "addevent", subject: event.title, startdt: start.toISOString(), enddt: end.toISOString() });
  if (event.allDay) p.set("allday", "true");
  const body = details(event);
  if (body) p.set("body", body);
  if (event.location) p.set("location", event.location);
  return `https://outlook.${office365 ? "office" : "live"}.com/calendar/0/deeplink/compose?${p.toString()}`;
}
const escapeIcs = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** Folds content lines at 74 characters as RFC 5545 asks. */
const fold = (line: string) => line.match(/.{1,74}/g)?.join("\r\n ") ?? line;
/** RFC 5545 VCALENDAR text with a single VEVENT. `now` sets DTSTAMP (default: the current time). */
export function buildIcs(event: AddToCalendarEvent, now: Date = new Date()): string {
  const [start, end] = range(event);
  const date = event.allDay ? ";VALUE=DATE" : "";
  const uid = `${stamp(start)}-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}@changelui`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ChangelUI//AddToCalendar//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART${date}:${stamp(start, event.allDay)}`,
    `DTEND${date}:${stamp(end, event.allDay)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    event.description ? `DESCRIPTION:${escapeIcs(event.description)}` : "",
    event.location ? `LOCATION:${escapeIcs(event.location)}` : "",
    event.url ? `URL:${event.url}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  return `${lines.map(fold).join("\r\n")}\r\n`;
}
function whenText(event: AddToCalendarEvent) {
  const [start, end] = range(event);
  const day = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" });
  if (event.allDay) return `${day.format(start)} · All day`;
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  const zone = new Intl.DateTimeFormat(undefined, { timeZoneName: "short" }).formatToParts(start).find((p) => p.type === "timeZoneName")?.value ?? "";
  return `${day.format(start)} · ${time.format(start)} – ${time.format(end)} ${zone}`.trim();
}
function ProviderMark({ provider }: { provider: CalendarProvider }) {
  const letter = { google: "G", outlook: "O", office365: "M", apple: "", ics: "" }[provider];
  return (
    <span aria-hidden="true" className={cn(blockReset, "relative grid size-6 shrink-0 place-items-center rounded-pui-sm border border-pui-border bg-pui-background text-[0.625rem] font-semibold text-pui-foreground")}>
      {letter || <CalendarIcon className={cn(blockReset, "size-3.5")} />}
    </span>
  );
}
/**
 * Add-to-calendar menu for event pages: Google, Outlook and Microsoft 365 links plus an RFC 5545
 * .ics download built in the browser, with the event's local date, time and zone shown before the
 * attendee commits.
 */
export const AddToCalendar = React.forwardRef<HTMLDivElement, AddToCalendarProps>(function AddToCalendar(
  { event, providers = ["google", "outlook", "apple", "ics"], label = "Add to calendar", filename, onSelect, variant = "outline", disabled = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState<CalendarProvider | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLUListElement>(null);
  const focusFirst = React.useRef(false);
  const close = (focus = true) => {
    setOpen(false);
    if (focus) triggerRef.current?.focus();
  };
  useClickOutside(rootRef, () => close(false), { enabled: open });
  React.useEffect(() => {
    if (open && focusFirst.current) menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);
  React.useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(null), 1600);
    return () => window.clearTimeout(t);
  }, [done]);
  const download = () => {
    const blob = new Blob([buildIcs(event)], { type: "text/calendar;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `${(filename ?? event.title).replace(/[^\w\- ]+/g, "").trim() || "event"}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  };
  const choose = (p: CalendarProvider) => {
    onSelect?.(p);
    if (p === "apple" || p === "ics") download();
    setDone(p);
    close();
  };
  const openMenu = (first: boolean) => {
    focusFirst.current = first;
    setOpen(true);
  };
  const onMenuKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const i = items.indexOf(document.activeElement as HTMLElement);
    const move = (n: number) => {
      e.preventDefault();
      items[(n + items.length) % items.length]?.focus();
    };
    if (e.key === "ArrowDown") move(i + 1);
    else if (e.key === "ArrowUp") move(i - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(items.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") close(false);
  };
  const mergedRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const itemClass = cn(controlReset, "flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-pui-sm px-2 text-left text-sm text-pui-foreground no-underline outline-hidden hover:bg-pui-muted focus-visible:bg-pui-muted");
  return (
    <div ref={mergedRef} {...props} data-state={open ? "open" : "closed"} className={cn(blockReset, "relative inline-flex", className)}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        onClick={() => (open ? close() : openMenu(false))}
        onKeyDown={(e) => {
          if ((e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") && !open) {
            e.preventDefault();
            openMenu(true);
          }
        }}
        className={cn(
          controlReset,
          focusRing,
          "inline-flex h-9 cursor-pointer items-center gap-2 rounded-pui-md px-3 text-sm font-medium shadow-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50",
          variant === "solid" ? "bg-pui-primary text-pui-primary-foreground hover:bg-pui-primary/90" : "border border-pui-border bg-pui-surface text-pui-foreground hover:bg-pui-muted",
        )}
      >
        <span className={cn(blockReset, "relative inline-grid size-4 place-items-center")}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={done ? "done" : "idle"}
              initial={reduced ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { scale: 0.4, opacity: 0 }}
              transition={reduced ? { duration: 0 } : springs.bouncy}
              className={cn(blockReset, "inline-flex")}
            >
              {done ? <CheckIcon aria-hidden="true" className={cn(blockReset, "size-4")} /> : <CalendarIcon aria-hidden="true" className={cn(blockReset, "size-4")} />}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className={cn(blockReset, "whitespace-nowrap")}>{label}</span>
        <ChevronDownIcon aria-hidden="true" className={cn(blockReset, "size-3.5 opacity-70 transition-transform", open && "rotate-180")} />
      </button>
      <span role="status" className="sr-only">
        {done ? (done === "apple" || done === "ics" ? "Calendar file downloaded" : `Opened ${PROVIDER_LABEL[done]}`) : ""}
      </span>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={reduced ? false : { opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96, y: -4 }}
            transition={reduced ? { duration: 0 } : springs.snappy}
            className={cn(blockReset, "absolute left-0 top-full z-50 mt-1.5 w-72 origin-top-left overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-md")}
          >
            <div className={cn(blockReset, "border-b border-pui-border px-3 py-2.5")}>
              <p className={cn(blockReset, "truncate text-sm font-medium text-pui-foreground")}>{event.title}</p>
              <p className={cn(blockReset, "mt-0.5 text-xs tabular-nums text-pui-muted-foreground")}>{whenText(event)}</p>
            </div>
            <ul ref={menuRef} id={`${id}-menu`} role="menu" aria-label={label} onKeyDown={onMenuKeyDown} className={cn(listReset, "p-1")}>
              {providers.map((p) => {
                const isLink = p === "google" || p === "outlook" || p === "office365";
                const content = (
                  <>
                    <ProviderMark provider={p} />
                    <span className={cn(blockReset, "flex-1 truncate")}>{PROVIDER_LABEL[p]}</span>
                    {isLink ? <ExternalLinkIcon aria-hidden="true" className={cn(blockReset, "size-3.5 text-pui-muted-foreground")} /> : <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>.ics</span>}
                  </>
                );
                return (
                  <li key={p} role="none">
                    {isLink ? (
                      <a
                        role="menuitem"
                        tabIndex={-1}
                        href={p === "google" ? googleCalendarUrl(event) : outlookCalendarUrl(event, p === "office365")}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => choose(p)}
                        className={itemClass}
                      >
                        {content}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        tabIndex={-1}
                        onClick={() => choose(p)}
                        className={itemClass}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
