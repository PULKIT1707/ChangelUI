"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon, PauseIcon, PlayIcon, XIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { useDocumentVisible } from "../lib/use-document-visible";
import { useIsomorphicLayoutEffect } from "../lib/use-latest-ref";
import { useMinuteClock } from "../lib/use-minute-clock";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface Announcement {
  id: string;
  content: React.ReactNode;
  /** Short tag before the text ("New", "Beta"). */
  badge?: React.ReactNode;
  /** Makes the whole message a link (keep `content` free of its own links). */
  href?: string;
  /** Shown after the text on wide bars. Default "Learn more". */
  linkLabel?: React.ReactNode;
}
export interface AnnouncementBarProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "children"> {
  messages: readonly Announcement[];
  /** Dismissal is remembered per version: change it to show the bar again after the next launch. Default "1". */
  version?: string;
  /** localStorage key for the dismissed version. Default "pui-announcement". */
  storageKey?: string;
  /** Default true. */
  dismissible?: boolean;
  open?: boolean;
  /** Default true (a stored dismissal of the same version closes it after mount). */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called when the visitor closes it (not when it expires). */
  onDismiss?: () => void;
  /** ms per message when there are several; 0 turns rotation off. Default 6000. */
  interval?: number;
  /** Deadline for a sale or launch: shows a countdown chip and closes the bar when it passes. */
  endsAt?: string | number | Date;
  /** Default "Ends in". */
  endsLabel?: string;
  /** Default "shine" (solid with a slow passing highlight). */
  variant?: "solid" | "soft" | "shine";
  /** Accessible name of the region. Default "Announcements". */
  label?: string;
  /** Default "primary". */
  tone?: Tone;
}
const remaining = (ms: number) => {
  const m = Math.max(0, Math.ceil(ms / 60_000));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const min = m % 60;
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${min}m` : `${min}m`;
};
function readDismissed(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
/**
 * Slim site-wide banner with a fixed height, so rotating messages never shift the page. Several
 * messages rotate with a progress hairline and a pause button, and stop while hovered, focused or
 * in a background tab; arrows step through them by hand. Closing collapses it smoothly and is
 * remembered per version, so the next launch shows again. An optional deadline adds a countdown
 * chip and retires the bar on its own.
 */
export const AnnouncementBar = React.forwardRef<HTMLDivElement, AnnouncementBarProps>(function AnnouncementBar(
  {
    messages,
    version = "1",
    storageKey = "pui-announcement",
    dismissible = true,
    open: openProp,
    defaultOpen = true,
    onOpenChange,
    onDismiss,
    interval = 6000,
    endsAt,
    endsLabel = "Ends in",
    variant = "shine",
    label = "Announcements",
    tone = "primary",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const visible = useDocumentVisible();
  const now = useMinuteClock();
  const [open, setOpen] = useControllableState<boolean>({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: "open" });
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [manual, setManual] = React.useState(false);
  const [instant, setInstant] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const count = messages.length;
  const at = count === 0 ? 0 : index % count;
  const current = messages[at];
  const deadline = endsAt === undefined ? null : new Date(endsAt).getTime();
  const expired = deadline !== null && now !== null && now >= deadline;
  const rotating = count > 1 && interval > 0 && !reduced;
  const running = rotating && !paused && !hovered && !focused && visible && open && !expired;
  // A stored dismissal of this version closes the bar before the first paint on client mounts.
  useIsomorphicLayoutEffect(() => {
    if (openProp !== undefined || !dismissible) return;
    if (readDismissed(storageKey) === version) {
      setInstant(true);
      setOpen(false);
    }
  }, [storageKey, version]);
  React.useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => {
      setManual(false);
      setIndex((i) => (i + 1) % count);
    }, interval);
    return () => window.clearTimeout(id);
  }, [running, interval, count, at]);
  const go = (delta: number) => {
    setManual(true);
    setIndex((i) => (i + delta + count) % count);
  };
  const dismiss = () => {
    try {
      window.localStorage.setItem(storageKey, version);
    } catch {
      // Private mode or storage disabled: it still closes for this visit.
    }
    setInstant(false);
    setOpen(false);
    setMessage("Announcement dismissed");
    onDismiss?.();
  };
  const show = open && !expired && count > 0;
  const solid = variant !== "soft";
  const iconButton = cn(
    focusRing,
    "grid size-7 shrink-0 cursor-pointer place-items-center rounded-pui-full opacity-80 transition-[opacity,background-color] duration-(--pui-duration-fast) hover:bg-current/12 hover:opacity-100",
    solid && "focus-visible:outline-current",
  );
  const collapse = reduced || instant ? { duration: 0 } : { duration: durations.slow, ease: easings.out };
  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      aria-roledescription={count > 1 ? "carousel" : undefined}
      data-state={show ? "open" : "closed"}
      data-variant={variant}
      data-tone={tone}
      {...props}
      className={cn(blockReset, "@container w-full", toneClasses[tone], className)}
    >
      <AnimatePresence initial={false}>
        {show ? (
          <motion.div
            key="bar"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={collapse}
            className={cn(blockReset, "overflow-hidden")}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
            }}
          >
            <div
              className={cn(
                blockReset,
                "relative isolate flex h-10 items-center overflow-hidden px-2 text-sm",
                solid ? "bg-(--pui-tone) text-(--pui-tone-fg)" : "border-b border-(--pui-tone)/20 bg-(--pui-tone)/10 text-(--pui-tone-text)",
              )}
            >
              {variant === "shine" && !reduced ? (
                <motion.span
                  aria-hidden="true"
                  className={cn(blockReset, "pointer-events-none absolute inset-y-0 -z-10 block w-1/3 bg-linear-to-r from-transparent via-(--pui-tone-fg)/20 to-transparent")}
                  initial={{ left: "-35%" }}
                  animate={{ left: "110%" }}
                  transition={{ duration: 2.8, ease: easings.inOut, repeat: Infinity, repeatDelay: 3.2 }}
                />
              ) : null}
              <div className={cn(blockReset, "flex w-9 shrink-0 items-center @md:w-[7.5rem]")}>
                {rotating ? (
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Resume announcements" : "Pause announcements"}
                    className={cn(controlReset, iconButton)}
                  >
                    {paused ? <PlayIcon className={cn("size-3")} fill="currentColor" /> : <PauseIcon className={cn("size-3")} fill="currentColor" strokeWidth={0} />}
                  </button>
                ) : null}
              </div>
              <div className={cn(blockReset, "flex h-full min-w-0 flex-1 items-center gap-2")}>
                <div className={cn(blockReset, "relative h-full min-w-0 flex-1")} aria-live={manual ? "polite" : "off"} aria-atomic="true">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.div
                      key={current?.id ?? at}
                      role={count > 1 ? "group" : undefined}
                      aria-roledescription={count > 1 ? "slide" : undefined}
                      aria-label={count > 1 ? `${at + 1} of ${count}` : undefined}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -14 }}
                      transition={reduced ? { duration: 0 } : springs.smooth}
                      className={cn(blockReset, "absolute inset-0 flex items-center justify-center gap-2 text-center")}
                      data-pui-announcement={current?.id}
                    >
                      {current?.badge ? (
                        <span
                          className={cn(
                            blockReset,
                            "hidden h-5 shrink-0 items-center rounded-pui-full px-2 text-[11px] font-semibold tracking-wide uppercase @xs:inline-flex",
                            solid ? "bg-(--pui-tone-fg)/18" : "bg-(--pui-tone)/15",
                          )}
                        >
                          {current.badge}
                        </span>
                      ) : null}
                      {current?.href ? (
                        <a
                          href={current.href}
                          className={cn(
                            blockReset,
                            focusRing,
                            "group/link inline-flex min-w-0 items-center gap-1.5 rounded-pui-sm font-medium",
                            solid && "focus-visible:outline-current",
                          )}
                        >
                          <span className={cn(blockReset, "min-w-0 truncate")}>{current.content}</span>
                          <span className={cn(blockReset, "hidden shrink-0 font-semibold underline decoration-current/40 underline-offset-4 group-hover/link:decoration-current @2xl:inline")}>
                            {current.linkLabel ?? "Learn more"}
                          </span>
                          <ChevronRightIcon className={cn("size-3.5 transition-transform duration-(--pui-duration-fast) group-hover/link:translate-x-0.5")} />
                        </a>
                      ) : (
                        <span className={cn(blockReset, "min-w-0 truncate font-medium")}>{current?.content}</span>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
                {deadline !== null ? (
                  <span
                    className={cn(
                      blockReset,
                      "hidden h-6 shrink-0 items-center gap-1 rounded-pui-full px-2 text-[11px] font-semibold whitespace-nowrap tabular-nums @lg:inline-flex",
                      solid ? "bg-(--pui-tone-fg)/15" : "bg-(--pui-tone)/12",
                    )}
                    data-pui-announcement-countdown=""
                  >
                    <ClockIcon className={cn("size-3")} />
                    <span className={cn(blockReset, "sr-only")}>{endsLabel}</span>
                    {now === null || deadline === null ? "··" : remaining(deadline - now)}
                  </span>
                ) : null}
              </div>
              <div className={cn(blockReset, "flex w-9 shrink-0 items-center justify-end gap-0.5 @md:w-[7.5rem]")}>
                {count > 1 ? (
                  <span className={cn(blockReset, "hidden items-center @md:inline-flex")}>
                    <button type="button" onClick={() => go(-1)} aria-label="Previous announcement" className={cn(controlReset, iconButton)}>
                      <ChevronLeftIcon className={cn("size-3.5")} />
                    </button>
                    <span className={cn(blockReset, "w-7 text-center text-[11px] font-medium tabular-nums opacity-80")} aria-hidden="true">
                      {at + 1}/{count}
                    </span>
                    <button type="button" onClick={() => go(1)} aria-label="Next announcement" className={cn(controlReset, iconButton)}>
                      <ChevronRightIcon className={cn("size-3.5")} />
                    </button>
                  </span>
                ) : null}
                {dismissible ? (
                  <button type="button" onClick={dismiss} aria-label="Dismiss announcement" className={cn(controlReset, iconButton)}>
                    <XIcon className={cn("size-3.5")} />
                  </button>
                ) : null}
              </div>
              {rotating ? (
                <motion.span
                  key={`${at}-${running ? "run" : "stop"}`}
                  aria-hidden="true"
                  className={cn(blockReset, "absolute inset-x-0 bottom-0 block h-[2px] origin-left", solid ? "bg-(--pui-tone-fg)/45" : "bg-(--pui-tone)/50")}
                  initial={{ scaleX: 0, opacity: running ? 1 : 0 }}
                  animate={{ scaleX: running ? 1 : 0, opacity: running ? 1 : 0 }}
                  transition={{ duration: running ? interval / 1000 : 0, ease: "linear" }}
                />
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {message}
      </span>
    </div>
  );
});
