"use client";
import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { getGlobal } from "../lib/global";
import { RotateCcwIcon, TriangleAlertIcon, XIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { Portal } from "../lib/portal";
import { blockReset, controlReset, listReset } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface UndoOptions {
  /** What happened. With a group, a function gets the merged count: (n) => `Deleted ${n} files`. */
  label: React.ReactNode | ((count: number) => React.ReactNode);
  /** The real change, run when the window ends, on "Dismiss" or when the page is hidden for good. */
  commit: () => void | Promise<unknown>;
  /** Puts the optimistic change back. Also runs for a commit that throws or rejects. */
  undo: () => void;
  /** Actions with the same group while one is pending merge into one toast and one window. */
  group?: string;
  /** Undo window. Default 6000 ms. */
  durationMs?: number;
  /** Shown after a failed commit was rolled back. */
  errorLabel?: React.ReactNode | ((failed: number, count: number) => React.ReactNode);
  /** Default "Undo". */
  undoLabel?: string;
  /** Which UndoToaster shows it. Default "default". */
  scope?: string;
}

export type UndoState = "pending" | "committing" | "failed";

export interface UndoRecord {
  id: string;
  scope: string;
  group?: string;
  /** Merged actions. */
  count: number;
  label: React.ReactNode;
  state: UndoState;
  durationMs: number;
  /** Time left when the timer last started or paused. */
  remaining: number;
  /** Date.now() when the timer last started; null while paused or settled. */
  runningSince: number | null;
  errorLabel?: React.ReactNode;
  undoLabel: string;
  /** Changes on every merge; the window restarts. */
  rev: number;
}

interface InternalRecord extends UndoRecord {
  commits: Array<() => void | Promise<unknown>>;
  undos: Array<() => void>;
  labelOf: UndoOptions["label"];
  errorOf: UndoOptions["errorLabel"];
  timer: ReturnType<typeof setTimeout> | undefined;
}

interface UndoStore {
  records: readonly InternalRecord[];
  listeners: Set<() => void>;
  counter: number;
  /** Paused scopes (pointer or focus in their toaster, or the tab hidden). */
  paused: Set<string>;
  unloadBound: boolean;
}

const DEFAULT_SCOPE = "default";
const EMPTY: readonly InternalRecord[] = [];
const getStore = () =>
  getGlobal<UndoStore>("undo", () => ({ records: EMPTY, listeners: new Set(), counter: 0, paused: new Set(), unloadBound: false }));

function emit(store: UndoStore) {
  for (const listener of store.listeners) listener();
}

function patch(id: string, fn: (r: InternalRecord) => InternalRecord) {
  const store = getStore();
  store.records = store.records.map((r) => (r.id === id ? fn(r) : r));
}

function resolveLabel(r: Pick<InternalRecord, "labelOf" | "count">) {
  return typeof r.labelOf === "function" ? r.labelOf(r.count) : r.labelOf;
}

function startTimer(r: InternalRecord): InternalRecord {
  clearTimeout(r.timer);
  if (r.state !== "pending" || getStore().paused.has(r.scope)) return { ...r, timer: undefined, runningSince: null };
  const timer = setTimeout(() => commitRecord(r.id), r.remaining);
  return { ...r, timer, runningSince: Date.now() };
}

function stopTimer(r: InternalRecord): InternalRecord {
  clearTimeout(r.timer);
  if (r.runningSince === null) return { ...r, timer: undefined };
  return { ...r, timer: undefined, remaining: Math.max(0, r.remaining - (Date.now() - r.runningSince)), runningSince: null };
}

function remove(id: string) {
  const store = getStore();
  const record = store.records.find((r) => r.id === id);
  if (!record) return;
  clearTimeout(record.timer);
  store.records = store.records.filter((r) => r.id !== id);
  emit(store);
}

function commitRecord(id: string) {
  const store = getStore();
  const record = store.records.find((r) => r.id === id);
  if (!record || record.state !== "pending") return;
  patch(id, (r) => ({ ...stopTimer(r), state: "committing", runningSince: null }));
  emit(store);
  const { commits, undos, count } = record;
  void Promise.allSettled(commits.map((run) => Promise.resolve().then(run))).then((results) => {
    const failed = results.flatMap((result, index) => (result.status === "rejected" ? [index] : []));
    if (failed.length === 0) {
      remove(id);
      return;
    }
    for (const index of [...failed].reverse()) undos[index]?.();
    const errorOf = record.errorOf;
    const errorLabel =
      typeof errorOf === "function"
        ? errorOf(failed.length, count)
        : (errorOf ?? (failed.length === count ? "Couldn't finish. Your items are back." : `Couldn't finish ${failed.length} of ${count}. Those are back.`));
    patch(id, (r) => ({ ...r, state: "failed", errorLabel, rev: r.rev + 1 }));
    emit(getStore());
  });
}

function bindUnload(store: UndoStore) {
  if (store.unloadBound || typeof window === "undefined") return;
  store.unloadBound = true;
  // Leaving the page commits what's pending, so nothing the person did is silently dropped.
  window.addEventListener("pagehide", () => {
    for (const r of getStore().records) if (r.state === "pending") commitRecord(r.id);
  });
}

function schedule(options: UndoOptions): string {
  const store = getStore();
  bindUnload(store);
  const scope = options.scope ?? DEFAULT_SCOPE;
  const durationMs = Math.max(1000, options.durationMs ?? 6000);
  const existing = options.group
    ? store.records.find((r) => r.scope === scope && r.group === options.group && r.state === "pending")
    : undefined;
  if (existing) {
    patch(existing.id, (r) => {
      const merged: InternalRecord = {
        ...stopTimer(r),
        count: r.count + 1,
        commits: [...r.commits, options.commit],
        undos: [...r.undos, options.undo],
        labelOf: options.label,
        errorOf: options.errorLabel ?? r.errorOf,
        durationMs,
        remaining: durationMs,
        rev: r.rev + 1,
      };
      return startTimer({ ...merged, label: resolveLabel(merged) });
    });
    emit(store);
    return existing.id;
  }
  const id = `pui-undo-${++store.counter}`;
  const base: InternalRecord = {
    id,
    scope,
    group: options.group,
    count: 1,
    label: null,
    state: "pending",
    durationMs,
    remaining: durationMs,
    runningSince: null,
    undoLabel: options.undoLabel ?? "Undo",
    rev: 0,
    commits: [options.commit],
    undos: [options.undo],
    labelOf: options.label,
    errorOf: options.errorLabel,
    timer: undefined,
  };
  store.records = [...store.records, startTimer({ ...base, label: resolveLabel(base) })];
  emit(store);
  return id;
}

function latestPending(scope?: string) {
  const records = getStore().records.filter((r) => r.state === "pending" && (scope === undefined || r.scope === scope));
  return records[records.length - 1];
}

function undoRecord(id?: string, scope?: string): boolean {
  const record = id ? getStore().records.find((r) => r.id === id) : latestPending(scope);
  if (!record || record.state !== "pending") return false;
  clearTimeout(record.timer);
  for (const run of [...record.undos].reverse()) run();
  remove(record.id);
  return true;
}

function commitNow(id?: string, scope?: string) {
  const targets = id ? getStore().records.filter((r) => r.id === id) : getStore().records.filter((r) => scope === undefined || r.scope === scope);
  for (const r of targets) commitRecord(r.id);
}

function setScopePaused(scope: string, paused: boolean) {
  const store = getStore();
  if (store.paused.has(scope) === paused) return;
  if (paused) store.paused.add(scope);
  else store.paused.delete(scope);
  store.records = store.records.map((r) => (r.scope !== scope || r.state !== "pending" ? r : paused ? stopTimer(r) : startTimer(r)));
  emit(store);
}

export interface UndoableFunction {
  /** Shows an undo toast and defers commit until the window ends. Returns the toast id (shared when merged). */
  (options: UndoOptions): string;
  /** Rolls back one pending action, or the newest one (optionally in a scope). Returns whether anything was undone. */
  undo: (id?: string, scope?: string) => boolean;
  /** Commits one action now, or every pending one (optionally in a scope). */
  commit: (id?: string, scope?: string) => void;
  /** Removes a failed toast. */
  dismiss: (id: string) => void;
}

/** Do it now, commit later: an optimistic action with an undo window. Works before an UndoToaster mounts. */
export const undoable: UndoableFunction = Object.assign((options: UndoOptions) => schedule(options), {
  undo: undoRecord,
  commit: commitNow,
  dismiss: (id: string) => {
    const record = getStore().records.find((r) => r.id === id);
    if (record && record.state !== "pending") remove(id);
  },
});

const subscribe = (listener: () => void) => {
  const { listeners } = getStore();
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => getStore().records;
const getServerSnapshot = () => EMPTY;

export interface UseUndoResult {
  /** undoable() bound to this scope. */
  schedule: (options: Omit<UndoOptions, "scope">) => string;
  undo: (id?: string) => boolean;
  commit: (id?: string) => void;
  /** This scope's toasts, oldest first. */
  records: readonly UndoRecord[];
}

/** The undo queue for one scope plus schedule / undo / commit bound to it. */
export function useUndo(scope: string = DEFAULT_SCOPE): UseUndoResult {
  const all = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const records = React.useMemo(() => all.filter((r) => r.scope === scope), [all, scope]);
  return React.useMemo(
    () => ({
      schedule: (options: Omit<UndoOptions, "scope">) => schedule({ ...options, scope }),
      undo: (id?: string) => undoRecord(id, scope),
      commit: (id?: string) => commitNow(id, scope),
      records,
    }),
    [records, scope],
  );
}

// ---------------------------------------------------------------------------------------------
// Toaster

export type UndoToasterPosition = "bottom-center" | "bottom-left" | "bottom-right" | "top-center";

export interface UndoToasterProps extends React.HTMLAttributes<HTMLElement> {
  /** Default "bottom-center". */
  position?: UndoToasterPosition;
  /** "fixed" portals to the body; "absolute" renders in place inside the nearest positioned box. Default "fixed". */
  strategy?: "fixed" | "absolute";
  /** Which undoable() scope it shows. Default "default". */
  scope?: string;
  /** Toasts shown at once, newest last; older ones keep their timers. Default 3. */
  max?: number;
  /** Mod+Z undoes the newest pending action when focus isn't in a text field. Default true. */
  hotkey?: boolean;
  /** Region name. Default "Undo". */
  label?: string;
  /** Portal target for "fixed". */
  container?: HTMLElement | null;
}

const positions: Record<UndoToasterPosition, string> = {
  "bottom-center": "bottom-0 left-1/2 -translate-x-1/2",
  "bottom-left": "bottom-0 left-0",
  "bottom-right": "bottom-0 right-0",
  "top-center": "top-0 left-1/2 -translate-x-1/2",
};

const alignments: Record<UndoToasterPosition, string> = {
  "bottom-center": "items-center",
  "bottom-left": "items-start",
  "bottom-right": "items-end",
  "top-center": "flex-col-reverse items-center",
};

const textOf = (node: React.ReactNode) => (typeof node === "string" || typeof node === "number" ? String(node) : "");

const isEditable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT");

const subscribeNever = () => () => {};
const isApplePlatform = () => /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);

const subscribeVisibility = (listener: () => void) => {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
};

const RING = 2 * Math.PI * 11;

function Countdown({ record, reduced }: { record: UndoRecord; reduced: boolean }) {
  /** Fraction of the window left, 1 → 0. */
  const left = useMotionValue(record.remaining / record.durationMs);
  const duration = useLatestRef(record.durationMs);
  const seconds = useTransform(left, (v) => String(Math.max(0, Math.ceil((v * duration.current) / 1000 - 0.05))));
  const offset = useTransform(left, (v) => RING * (1 - v));
  React.useEffect(() => {
    const now = record.runningSince === null ? record.remaining : Math.max(0, record.remaining - (Date.now() - record.runningSince));
    left.set(now / record.durationMs);
    if (record.runningSince === null) return;
    const controls = animate(left, 0, { duration: now / 1000, ease: "linear" });
    return () => controls.stop();
  }, [left, record.remaining, record.runningSince, record.durationMs, record.rev]);
  return (
    <span aria-hidden="true" className={cn(blockReset, "relative inline-flex size-7 shrink-0 items-center justify-center")}>
      <svg viewBox="0 0 28 28" className={cn(blockReset, "absolute inset-0 size-7 -rotate-90")}>
        <circle cx="14" cy="14" r="11" fill="none" strokeWidth="2.5" className="stroke-pui-background/20" />
        {reduced ? null : (
          <motion.circle
            cx="14"
            cy="14"
            r="11"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={RING}
            style={{ strokeDashoffset: offset }}
            className="stroke-pui-background"
          />
        )}
      </svg>
      <motion.span className={cn(blockReset, "relative text-[0.6875rem] font-semibold tabular-nums")}>{seconds}</motion.span>
    </span>
  );
}

function Spinner() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cn(blockReset, "size-4 shrink-0 animate-spin motion-reduce:animate-none")}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const pillButton = cn(
  controlReset,
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-pui-md px-2.5 text-sm font-semibold transition-colors outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-pui-background disabled:cursor-default disabled:opacity-50",
);

function UndoItem({ record, reduced, mac, fromTop }: { record: UndoRecord; reduced: boolean; mac: boolean; fromTop: boolean }) {
  const failed = record.state === "failed";
  const committing = record.state === "committing";
  // A failed toast clears itself after a while.
  React.useEffect(() => {
    if (!failed) return;
    const t = setTimeout(() => undoable.dismiss(record.id), 7000);
    return () => clearTimeout(t);
  }, [failed, record.id, record.rev]);
  return (
    <motion.li
      layout={!reduced}
      data-pui-undo-id={record.id}
      data-state={record.state}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: fromTop ? -16 : 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduced ? { opacity: 0, transition: { duration: durations.fast } } : { opacity: 0, scale: 0.96, transition: { duration: durations.fast, ease: easings.inQuint } }}
      transition={reduced ? { duration: durations.fast } : springs.smooth}
      className={cn(blockReset, "pointer-events-auto w-auto max-w-full min-w-72")}
    >
      <div
        className={cn(
          blockReset,
          "flex min-h-12 items-center gap-2.5 rounded-pui-xl py-2 ps-3 pe-2 text-sm shadow-pui-lg ring-1",
          failed ? "bg-pui-danger text-pui-danger-foreground ring-pui-danger/40" : "bg-pui-foreground text-pui-background ring-pui-foreground/10",
        )}
      >
        {failed ? <TriangleAlertIcon className="size-5 shrink-0" /> : committing ? <Spinner /> : <Countdown record={record} reduced={reduced} />}
        <div className={cn(blockReset, "relative min-w-0 flex-1 overflow-hidden")}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={failed ? "failed" : record.count}
              data-pui-undo-label={record.rev}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: durations.base, ease: easings.out }}
              className={cn(blockReset, "line-clamp-2 leading-5 font-medium")}
            >
              {failed ? record.errorLabel : record.label}
            </motion.p>
          </AnimatePresence>
        </div>
        {failed ? null : (
          <button
            type="button"
            disabled={committing}
            onClick={() => undoable.undo(record.id)}
            aria-keyshortcuts={mac ? "Meta+Z" : "Control+Z"}
            className={cn(pillButton, "text-pui-background hover:bg-pui-background/12")}
          >
            <RotateCcwIcon className="size-3.5" />
            {record.undoLabel}
            <kbd className={cn(blockReset, "ms-0.5 hidden rounded-[4px] bg-pui-background/14 px-1 font-sans text-[0.625rem] leading-4 font-medium sm:inline")}>
              {mac ? "⌘Z" : "Ctrl Z"}
            </kbd>
          </button>
        )}
        <button
          type="button"
          aria-label={failed ? "Dismiss" : "Dismiss and keep the change"}
          title={failed ? "Dismiss" : "Keep the change"}
          disabled={committing}
          onClick={() => (failed ? undoable.dismiss(record.id) : undoable.commit(record.id))}
          className={cn(pillButton, "w-8 justify-center px-0 opacity-75 hover:bg-pui-background/12 hover:opacity-100", failed && "hover:bg-pui-danger-foreground/12")}
        >
          <XIcon className="size-4" />
        </button>
      </div>
    </motion.li>
  );
}

/**
 * Renders undoable() actions as snackbars: a ring counts the window down, Undo (or Mod+Z) puts
 * things back, and repeated actions in a group merge into one toast ("Deleted 3 files") with a
 * fresh window. The timer pauses on hover, focus and hidden tabs; leaving the page commits. A
 * commit that fails rolls back and says so. The ref goes to the region.
 */
export const UndoToaster = React.forwardRef<HTMLElement, UndoToasterProps>(function UndoToaster(
  {
    position = "bottom-center",
    strategy = "fixed",
    scope = DEFAULT_SCOPE,
    max = 3,
    hotkey = true,
    label = "Undo",
    container,
    className,
    onFocus,
    onBlur,
    onPointerEnter,
    onPointerLeave,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const all = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const records = React.useMemo(() => all.filter((r) => r.scope === scope), [all, scope]);
  const visible = records.slice(-Math.max(1, max));
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const hidden = React.useSyncExternalStore(subscribeVisibility, () => document.hidden, () => false);
  const paused = hovered || focused || hidden;
  const mac = React.useSyncExternalStore(subscribeNever, isApplePlatform, () => false);
  const [announcement, setAnnouncement] = React.useState("");
  const sectionRef = React.useRef<HTMLElement | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(sectionRef, ref), [ref]);
  const seen = React.useRef(new Map<string, string>());

  // The last toast leaving takes the pointer or focus with it: the next one starts running.
  if (records.length === 0 && (hovered || focused)) {
    setHovered(false);
    setFocused(false);
  }

  React.useEffect(() => {
    setScopePaused(scope, paused);
  }, [scope, paused]);
  React.useEffect(() => () => setScopePaused(scope, false), [scope]);

  React.useEffect(() => {
    if (!hotkey) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "z" || event.shiftKey || event.altKey || !(event.metaKey || event.ctrlKey)) return;
      if (isEditable(event.target)) return;
      if (undoRecord(undefined, scope)) {
        event.preventDefault();
        setAnnouncement("Undone.");
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [hotkey, scope]);

  // Announce new and merged toasts, and failures, from their rendered text.
  React.useEffect(() => {
    const map = seen.current;
    const frame = requestAnimationFrame(() => {
      const parts: string[] = [];
      const ids = new Set<string>();
      for (const r of records) {
        ids.add(r.id);
        const key = `${r.rev}:${r.state}`;
        if (map.get(r.id) === key || r.state === "committing") continue;
        map.set(r.id, key);
        const text =
          textOf(r.state === "failed" ? r.errorLabel : r.label) ||
          (sectionRef.current?.querySelector(`[data-pui-undo-id="${r.id}"] [data-pui-undo-label="${r.rev}"]`)?.textContent?.trim() ?? "");
        if (!text) continue;
        parts.push(r.state === "failed" ? text : `${text}. ${r.undoLabel} available for ${Math.round(r.durationMs / 1000)} seconds.`);
      }
      for (const id of [...map.keys()]) if (!ids.has(id)) map.delete(id);
      if (parts.length) setAnnouncement(parts.join(" "));
    });
    return () => cancelAnimationFrame(frame);
  }, [records]);

  const fromTop = position.startsWith("top");
  const region = (
    <section
      ref={mergedRef}
      aria-label={label}
      data-position={position}
      {...props}
      onFocus={(event) => {
        onFocus?.(event);
        setFocused(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        const next = event.relatedTarget;
        if (!(next instanceof Node) || !event.currentTarget.contains(next)) setFocused(false);
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        setHovered(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHovered(false);
      }}
      className={cn(
        blockReset,
        "pointer-events-none z-(--pui-z-toast) flex w-full max-w-md flex-col gap-2 p-4",
        strategy === "fixed" ? "fixed" : "absolute",
        positions[position],
        className,
      )}
    >
      <ol className={cn(listReset, "flex w-full flex-col gap-2", alignments[position])}>
        <AnimatePresence initial={false}>
          {visible.map((record) => (
            <UndoItem key={record.id} record={record} reduced={reduced} mac={mac} fromTop={fromTop} />
          ))}
        </AnimatePresence>
      </ol>
      <span role="status" aria-live="polite" className={cn(blockReset, "sr-only")}>
        {announcement}
      </span>
    </section>
  );
  return strategy === "fixed" ? <Portal container={container}>{region}</Portal> : region;
});
