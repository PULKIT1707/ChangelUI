"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ClockIcon, GlobeIcon, PlayIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { useMinuteClock } from "../lib/use-minute-clock";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Avatar, AvatarGroup } from "./avatar";

export interface MeetingAttendee {
  name: string;
  src?: string;
}

export interface MeetingCardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  /** Start time: a Date, epoch milliseconds or an ISO string with an offset. */
  start: Date | number | string;
  end: Date | number | string;
  /** Room, address or app name, e.g. "Video call". */
  location?: React.ReactNode;
  attendees?: MeetingAttendee[];
  /** Makes Join a link. */
  joinUrl?: string;
  /** Called by Join (also with joinUrl). */
  onJoin?: () => void;
  /** Minutes before the start when Join becomes the main action. Default 10. */
  joinWindow?: number;
  /** Default "Join". */
  joinLabel?: string;
  /** Formats times in this IANA zone. Default: the viewer's zone. */
  timeZone?: string;
  /** Default "en-US". */
  locale?: string;
}

const toMs = (v: Date | number | string) => (v instanceof Date ? v.getTime() : typeof v === "number" ? v : Date.parse(v));

function until(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/**
 * The next-meeting card from a calendar sidebar: title, time range, place and attendees, plus a
 * live status line ("Starts in 4 min", "Now · 18 min left" with a progress bar, "Ended"). Join
 * becomes the main button only shortly before the start, so the card never shouts too early.
 */
export const MeetingCard = React.forwardRef<HTMLElement, MeetingCardProps>(function MeetingCard(
  {
    title,
    start,
    end,
    location,
    attendees = [],
    joinUrl,
    onJoin,
    joinWindow = 10,
    joinLabel = "Join",
    timeZone,
    locale = "en-US",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const now = useMinuteClock();
  const headingId = React.useId();
  const startMs = toMs(start);
  const endMs = toMs(end);
  const timeFmt = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone });
  const range = now !== null ? `${timeFmt.format(startMs)} – ${timeFmt.format(endMs)}` : null;

  let phase: "unknown" | "later" | "soon" | "live" | "ended" = "unknown";
  let status = "";
  let progress = 0;
  if (now !== null) {
    const toStart = Math.ceil((startMs - now) / 60_000);
    if (now >= endMs) {
      phase = "ended";
      status = "Ended";
    } else if (now >= startMs) {
      phase = "live";
      const left = Math.max(1, Math.ceil((endMs - now) / 60_000));
      status = `Now · ${until(left)} left`;
      progress = (now - startMs) / Math.max(1, endMs - startMs);
    } else if (toStart <= joinWindow) {
      phase = "soon";
      status = toStart <= 0 ? "Starting now" : `Starts in ${until(toStart)}`;
    } else {
      phase = "later";
      status = `In ${until(toStart)}`;
    }
  }
  const primary = phase === "soon" || phase === "live";
  const joinClass = cn(
    "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-pui-lg px-3.5 text-sm font-semibold no-underline transition-colors",
    primary
      ? "bg-pui-success text-pui-success-foreground shadow-[inset_0_1px_0_var(--pui-solid-highlight),var(--pui-shadow-xs)] hover:bg-pui-success/90"
      : "border border-pui-border bg-pui-surface text-pui-foreground hover:bg-pui-muted",
  );

  return (
    <article
      ref={ref}
      aria-labelledby={headingId}
      data-phase={phase}
      {...props}
      className={cn(
        blockReset,
        "relative flex w-full max-w-sm flex-col gap-3 overflow-hidden rounded-pui-xl border bg-pui-surface p-4 text-pui-foreground shadow-[var(--pui-shadow-sm)]",
        phase === "live" ? "border-pui-success/50" : "border-pui-border",
        phase === "ended" && "opacity-70",
        className,
      )}
    >
      <div className={cn(blockReset, "flex items-start gap-3")}>
        <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col gap-1")}>
          <p
            className={cn(
              blockReset,
              "flex min-h-4 items-center gap-1.5 text-xs font-medium",
              phase === "live" || phase === "soon" ? "text-pui-success-text" : "text-pui-muted-foreground",
            )}
          >
            {phase === "live" ? (
              <span aria-hidden="true" className={cn(blockReset, "relative flex size-2")}>
                <span
                  className={cn(
                    blockReset,
                    "absolute inset-0 rounded-pui-full bg-pui-success opacity-60 motion-safe:animate-ping",
                  )}
                />
                <span className={cn(blockReset, "relative size-2 rounded-pui-full bg-pui-success")} />
              </span>
            ) : null}
            {status}
          </p>
          <h3 id={headingId} className={cn(blockReset, "truncate text-base font-semibold leading-tight")}>
            {title}
          </h3>
        </div>
        {phase !== "ended" && (joinUrl || onJoin) ? (
          joinUrl ? (
            <a href={joinUrl} target="_blank" rel="noreferrer" onClick={onJoin} className={cn(blockReset, focusRing, joinClass)}>
              <PlayIcon className="size-3.5" fill="currentColor" stroke="none" />
              {joinLabel}
              <span className={cn(blockReset, "sr-only")}> (opens in a new tab)</span>
            </a>
          ) : (
            <button type="button" onClick={onJoin} className={cn(controlReset, focusRing, joinClass)}>
              <PlayIcon className="size-3.5" fill="currentColor" stroke="none" />
              {joinLabel}
            </button>
          )
        ) : null}
      </div>
      <ul className={cn(listReset, "flex flex-col gap-1 text-sm text-pui-muted-foreground")}>
        <li className={cn(blockReset, "flex min-h-5 items-center gap-2")}>
          <ClockIcon className="size-4" />
          <time dateTime={new Date(startMs).toISOString()} className={cn(blockReset, "tabular-nums")}>
            {range ?? <span className={cn(blockReset, "sr-only")}>Loading time</span>}
          </time>
        </li>
        {location ? (
          <li className={cn(blockReset, "flex items-center gap-2")}>
            <GlobeIcon className="size-4" />
            {location}
          </li>
        ) : null}
      </ul>
      {attendees.length > 0 ? (
        <div className={cn(blockReset, "flex items-center gap-2")}>
          <AvatarGroup size="xs" max={4}>
            {attendees.map((a) => (
              <Avatar key={a.name} name={a.name} src={a.src} />
            ))}
          </AvatarGroup>
          <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
            {attendees.length} {attendees.length === 1 ? "guest" : "guests"}
          </span>
        </div>
      ) : null}
      {phase === "live" ? (
        <div
          role="progressbar"
          aria-label="Meeting progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className={cn(blockReset, "absolute inset-x-0 bottom-0 h-1 bg-pui-success/15")}
        >
          <motion.div
            initial={reduced ? false : { scaleX: 0 }}
            animate={{ scaleX: progress }}
            transition={reduced ? { duration: 0 } : springs.gentle}
            className={cn(blockReset, "h-full origin-left bg-pui-success rtl:origin-right")}
          />
        </div>
      ) : null}
    </article>
  );
});
