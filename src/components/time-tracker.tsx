"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { PlayIcon, XIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface TimeEntry {
  id: string;
  task: string;
  project?: string;
  /** Epoch milliseconds. */
  start: number;
  /** Epoch milliseconds. */
  end: number;
}
export interface TimeTrackerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  entries?: TimeEntry[];
  defaultEntries?: TimeEntry[];
  onEntriesChange?: (entries: TimeEntry[]) => void;
  /** Project names; each gets a chart colour in order. */
  projects?: string[];
  /** Task typed in at start. */
  defaultTask?: string;
  /** Default "What are you working on?". */
  placeholder?: string;
  onStart?: (task: string, project: string | undefined) => void;
  onStop?: (entry: TimeEntry) => void;
  /** First and last hour of the day strip. Default [8, 20]. */
  dayHours?: [number, number];
  /** Entries shorter than this are discarded on stop (ms). Default 1000. */
  minDuration?: number;
}
const COLORS = ["var(--pui-chart-1)", "var(--pui-chart-2)", "var(--pui-chart-3)", "var(--pui-chart-4)", "var(--pui-chart-5)", "var(--pui-chart-6)"];
const pad = (n: number) => String(n).padStart(2, "0");
function clock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
function short(ms: number): string {
  const m = Math.round(ms / 60000);
  if (m < 1) return "<1m";
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`;
}
function StopGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" {...props}>
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
    </svg>
  );
}
let seq = 0;
const nowMs = () => Date.now();
const newId = (t: number) => `te-${t}-${(seq++).toString(36)}`;
const noopSubscribe = () => () => undefined;
/**
 * Task timer from time-tracking and freelancing apps: type what you are working on, pick a
 * project and press start; a pulsing stop button and ticking clock run until you stop, then the
 * entry drops into today's list and onto a day strip coloured by project, with a running total.
 */
export const TimeTracker = React.forwardRef<HTMLDivElement, TimeTrackerProps>(function TimeTracker(
  {
    entries: entriesProp,
    defaultEntries = [],
    onEntriesChange,
    projects = [],
    defaultTask = "",
    placeholder = "What are you working on?",
    onStart,
    onStop,
    dayHours = [8, 20],
    minDuration = 1000,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [entries, setEntries] = useControllableState<TimeEntry[]>({ value: entriesProp, defaultValue: defaultEntries, onChange: onEntriesChange, name: "TimeTracker" });
  const [task, setTask] = React.useState(defaultTask);
  const [project, setProject] = React.useState<string | undefined>(projects[0]);
  const [since, setSince] = React.useState<number | null>(null);
  const [now, setNow] = React.useState(0);
  // Clock times depend on the viewer's time zone, so they render only on the client.
  const mounted = React.useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [announce, setAnnounce] = React.useState("");
  React.useEffect(() => {
    if (since === null) return;
    const t = window.setInterval(() => setNow(nowMs()), 1000);
    return () => window.clearInterval(t);
  }, [since]);
  const color = (p: string | undefined) => COLORS[Math.max(0, p ? projects.indexOf(p) : 0) % COLORS.length];
  const label = task.trim() || "Untitled task";
  const toggle = () => {
    const t = nowMs();
    setNow(t);
    if (since === null) {
      setSince(t);
      setAnnounce(`Timer started for ${label}`);
      onStart?.(label, project);
      return;
    }
    setSince(null);
    if (t - since < minDuration) {
      setAnnounce("Timer stopped; too short to log");
      return;
    }
    const entry: TimeEntry = { id: newId(t), task: label, project, start: since, end: t };
    setEntries((list) => [entry, ...list]);
    setAnnounce(`Logged ${short(t - since)} on ${label}`);
    onStop?.(entry);
  };
  const running = since !== null;
  const elapsed = running ? now - since : 0;
  const total = entries.reduce((sum, e) => sum + (e.end - e.start), 0) + elapsed;
  const fmtTime = React.useMemo(() => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }), []);
  const [h0, h1] = dayHours;
  const pos = (ms: number) => {
    const d = new Date(ms);
    const h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
    return Math.min(100, Math.max(0, ((h - h0) / (h1 - h0)) * 100));
  };
  const blocks = mounted ? [...entries, ...(running ? [{ id: "running", task: label, project, start: since, end: now }] : [])] : [];
  const ticks = Array.from({ length: Math.floor((h1 - h0) / 2) + 1 }, (_, i) => h0 + i * 2);
  return (
    <div
      ref={ref}
      {...props}
      data-state={running ? "running" : "idle"}
      className={cn(blockReset, "flex w-full max-w-xl flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground shadow-sm", className)}
    >
      <div className={cn(blockReset, "flex flex-wrap items-center gap-2")}>
        <input
          aria-label="Task"
          value={task}
          placeholder={placeholder}
          onChange={(e) => setTask(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              toggle();
            }
          }}
          className={cn(controlReset, focusRing, "h-10 min-w-40 flex-1 rounded-pui-md border border-pui-input bg-pui-background px-3 text-sm text-pui-foreground placeholder:text-pui-muted-foreground")}
        />
        {projects.length ? (
          <span className={cn(blockReset, "relative inline-flex items-center")}>
            <span aria-hidden="true" className={cn(blockReset, "pointer-events-none absolute left-2.5 size-2 rounded-pui-full")} style={{ background: color(project) }} />
            <select
              aria-label="Project"
              value={project}
              onChange={(e) => setProject(e.currentTarget.value)}
              className={cn(controlReset, focusRing, "h-10 cursor-pointer rounded-pui-md border border-pui-input bg-pui-background pl-6 pr-3 text-sm text-pui-foreground")}
            >
              {projects.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </span>
        ) : null}
        <span aria-label="Elapsed time" role="timer" className={cn(blockReset, "w-24 text-right font-mono text-lg font-semibold tabular-nums", running ? "text-pui-foreground" : "text-pui-muted-foreground")}>
          {clock(elapsed)}
        </span>
        <button
          type="button"
          onClick={toggle}
          aria-label={running ? `Stop timer for ${label}` : `Start timer for ${label}`}
          className={cn(
            controlReset,
            focusRing,
            "relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-pui-full transition-colors",
            running ? "bg-pui-danger text-pui-danger-foreground" : "bg-pui-primary text-pui-primary-foreground hover:opacity-90",
          )}
        >
          {running && !reduced ? (
            <motion.span aria-hidden="true" className={cn(blockReset, "absolute inset-0 rounded-pui-full bg-pui-danger")} initial={{ opacity: 0.5, scale: 1 }} animate={{ opacity: 0, scale: 1.6 }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }} />
          ) : null}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={running ? "stop" : "play"}
              initial={reduced ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduced ? undefined : { scale: 0.4, opacity: 0 }}
              transition={reduced ? { duration: 0 } : springs.bouncy}
              className={cn(blockReset, "relative inline-flex")}
            >
              {running ? <StopGlyph className={cn(blockReset, "size-4")} /> : <PlayIcon className={cn(blockReset, "size-4")} />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      <div className={cn(blockReset, "flex flex-col gap-1")}>
        <div className={cn(blockReset, "flex items-baseline justify-between text-xs")}>
          <span className={cn(blockReset, "font-medium text-pui-foreground")}>
            Today
          </span>
          <span className={cn(blockReset, "tabular-nums text-pui-muted-foreground")}>Total {clock(total)}</span>
        </div>
        <div role="img" aria-label={`Day strip: ${entries.length} entries, ${short(total)} in total`} className={cn(blockReset, "relative h-6 overflow-hidden rounded-pui-md bg-pui-muted")}>
          {blocks.map((b) => {
            const left = pos(b.start);
            const width = Math.max(0.6, pos(b.end) - left);
            return (
              <motion.span
                key={b.id}
                className={cn(blockReset, "absolute inset-y-1 origin-left rounded-pui-sm", b.id === "running" && "opacity-70")}
                style={{ left: `${left}%`, width: `${width}%`, background: color(b.project) }}
                initial={reduced || b.id === "running" ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={reduced ? { duration: 0 } : springs.smooth}
              />
            );
          })}
        </div>
        <div aria-hidden="true" className={cn(blockReset, "relative h-4 text-[10px] tabular-nums text-pui-muted-foreground")}>
          {ticks.map((h) => (
            <span key={h} className={cn(blockReset, "absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full")} style={{ left: `${((h - h0) / (h1 - h0)) * 100}%` }}>
              {h % 24}:00
            </span>
          ))}
        </div>
      </div>
      <ul aria-label="Today's entries" className={cn(listReset, "flex flex-col divide-y divide-pui-border")}>
        <AnimatePresence initial={false}>
          {entries.map((e) => (
            <motion.li
              key={e.id}
              layout={!reduced}
              initial={reduced ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: 16 }}
              transition={reduced ? { duration: 0 } : springs.layout}
              className={cn(blockReset, "group flex items-center gap-3 py-2 text-sm")}
            >
              <span aria-hidden="true" className={cn(blockReset, "size-2 shrink-0 rounded-pui-full")} style={{ background: color(e.project) }} />
              <span className={cn(blockReset, "min-w-0 flex-1 truncate text-pui-foreground")}>
                {e.task}
                {e.project ? <span className={cn(blockReset, "ml-2 text-xs text-pui-muted-foreground")}>{e.project}</span> : null}
              </span>
              <span className={cn(blockReset, "hidden text-xs tabular-nums text-pui-muted-foreground sm:inline")}>
                {mounted ? `${fmtTime.format(e.start)} – ${fmtTime.format(e.end)}` : ""}
              </span>
              <span className={cn(blockReset, "w-14 text-right font-medium tabular-nums text-pui-foreground")}>{short(e.end - e.start)}</span>
              <button
                type="button"
                aria-label={`Delete entry ${e.task}`}
                onClick={() => setEntries((list) => list.filter((x) => x.id !== e.id))}
                className={cn(controlReset, focusRing, "inline-flex size-7 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground opacity-60 transition-opacity hover:bg-pui-muted hover:text-pui-foreground hover:opacity-100 group-hover:opacity-100")}
              >
                <XIcon className={cn(blockReset, "size-3.5")} />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
        {!entries.length ? <li className={cn(blockReset, "py-3 text-center text-sm text-pui-muted-foreground")}>No time logged yet today.</li> : null}
      </ul>
      <p role="status" className={cn(blockReset, "sr-only")}>
        {announce}
      </p>
    </div>
  );
});
