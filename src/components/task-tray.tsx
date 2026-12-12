"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronDownIcon, CircleXIcon, RotateCcwIcon, XIcon } from "../lib/icons";
import { easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type TaskTrayStatus = "queued" | "running" | "done" | "error" | "canceled";
export interface TaskTrayTask {
  id: string;
  title: string;
  status: TaskTrayStatus;
  /** 0-100 while running; omit for an indeterminate spinner. */
  progress?: number;
  /** Secondary line, e.g. "2.4 MB of 8 MB" or an error message. */
  detail?: string;
  icon?: React.ReactNode;
}
export interface TaskTrayProps extends MotionSafeHTMLProps<HTMLDivElement> {
  tasks: TaskTrayTask[];
  onCancel?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** Shows "Clear" once some tasks are finished. */
  onClear?: () => void;
  /** Shows a close button once every task is finished. */
  onClose?: () => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** "fixed" docks to the bottom-right corner; "inline" leaves it in flow. Default "fixed". */
  position?: "fixed" | "inline";
  /** Noun for the summary line. Default ["task", "tasks"]. */
  noun?: [string, string];
}
const finished = (s: TaskTrayStatus) => s === "done" || s === "error" || s === "canceled";
function Ring({ value, tone, size = 20, spin }: { value: number | null; tone: string; size?: number; spin?: boolean }) {
  const r = (size - 4) / 2;
  const c = 2 * Math.PI * r;
  const v = value ?? 25;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className={cn(blockReset, "shrink-0 -rotate-90", spin && "motion-safe:animate-spin")}
    >
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={2.5} className="stroke-pui-muted" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.max(0, Math.min(100, v)) / 100)}
        className={cn(tone, "transition-[stroke-dashoffset] duration-(--pui-duration-slow)")}
      />
    </svg>
  );
}
function StatusGlyph({ task }: { task: TaskTrayTask }) {
  if (task.status === "done")
    return (
      <motion.span
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={springs.bouncy}
        className={cn(blockReset, "grid size-5 shrink-0 place-items-center rounded-pui-full bg-pui-success text-pui-success-foreground")}
      >
        <CheckIcon aria-hidden="true" className="size-3" />
      </motion.span>
    );
  if (task.status === "error") return <CircleXIcon aria-hidden="true" className="size-5 shrink-0 text-pui-danger" />;
  if (task.status === "canceled") return <XIcon aria-hidden="true" className="size-5 shrink-0 text-pui-muted-foreground" />;
  if (task.status === "queued") return <Ring value={0} tone="stroke-pui-muted-foreground" />;
  return <Ring value={task.progress ?? null} tone="stroke-pui-primary" spin={task.progress === undefined} />;
}
const statusText: Record<TaskTrayStatus, string> = {
  queued: "Waiting",
  running: "In progress",
  done: "Done",
  error: "Failed",
  canceled: "Canceled",
};
const iconBtn = cn(
  controlReset,
  focusRing,
  "grid size-7 shrink-0 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground",
);
/**
 * A docked tray for background jobs (uploads, exports, imports) that outlives the page that
 * started them: a summary header with an overall progress ring, a collapsible list with per-task
 * progress, cancel and retry, and Clear once things finish.
 */
export const TaskTray = React.forwardRef<HTMLDivElement, TaskTrayProps>(function TaskTray(
  {
    tasks,
    onCancel,
    onRetry,
    onClear,
    onClose,
    collapsed,
    defaultCollapsed = false,
    onCollapsedChange,
    position = "fixed",
    noun = ["task", "tasks"],
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const listId = React.useId();
  const [isCollapsed, setCollapsed] = useControllableState<boolean>({ value: collapsed, defaultValue: defaultCollapsed, onChange: onCollapsedChange });
  const active = tasks.filter((t) => !finished(t.status));
  const failed = tasks.filter((t) => t.status === "error").length;
  const done = tasks.filter((t) => t.status === "done").length;
  const n = (k: number) => `${k} ${k === 1 ? noun[0] : noun[1]}`;
  const overall = tasks.length
    ? tasks.reduce((sum, t) => sum + (finished(t.status) ? 100 : t.status === "running" ? (t.progress ?? 0) : 0), 0) / tasks.length
    : 0;
  const summary = active.length
    ? `${n(active.length)} in progress`
    : failed
      ? `${done} done, ${failed} failed`
      : `${n(done)} complete`;
  const allDone = tasks.length > 0 && active.length === 0;
  return (
    <div
      ref={ref}
      role="region"
      aria-label="Background tasks"
      {...props}
      className={cn(
        blockReset,
        "w-full max-w-sm overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-lg",
        position === "fixed" && "fixed bottom-4 end-4 z-50 w-[min(24rem,calc(100vw-2rem))]",
        className,
      )}
    >
      <div className={cn(blockReset, "flex items-center gap-2.5 px-3 py-2.5", !isCollapsed && "border-b border-pui-border")}>
        {allDone ? (
          failed ? (
            <CircleXIcon aria-hidden="true" className="size-6 shrink-0 text-pui-danger" />
          ) : (
            <span className={cn(blockReset, "grid size-6 shrink-0 place-items-center rounded-pui-full bg-pui-success text-pui-success-foreground")}>
              <CheckIcon aria-hidden="true" className="size-3.5" />
            </span>
          )
        ) : (
          <Ring value={overall} tone="stroke-pui-primary" size={24} />
        )}
        <p className={cn(blockReset, "min-w-0 flex-1 truncate text-sm font-semibold")} aria-live="polite">
          {summary}
        </p>
        {onClear && tasks.some((t) => finished(t.status)) ? (
          <button
            type="button"
            onClick={onClear}
            className={cn(controlReset, focusRing, "h-7 cursor-pointer rounded-pui-md px-2 text-xs font-medium text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
          >
            Clear
          </button>
        ) : null}
        <button
          type="button"
          aria-expanded={!isCollapsed}
          aria-controls={listId}
          aria-label={isCollapsed ? "Show tasks" : "Hide tasks"}
          onClick={() => setCollapsed(!isCollapsed)}
          className={iconBtn}
        >
          <ChevronDownIcon aria-hidden="true" className={cn("size-4 transition-transform duration-(--pui-duration-base)", isCollapsed && "rotate-180")} />
        </button>
        {onClose && allDone ? (
          <button type="button" aria-label="Close" onClick={onClose} className={iconBtn}>
            <XIcon aria-hidden="true" className="size-4" />
          </button>
        ) : null}
      </div>
      <AnimatePresence initial={false}>
        {isCollapsed ? null : (
          <motion.div
            key="list"
            id={listId}
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0.1 : 0.24, ease: easings.out }}
            className="overflow-hidden"
          >
            <ul className={cn(listReset, "max-h-72 overflow-y-auto py-1")}>
              <AnimatePresence initial={false}>
                {tasks.map((task) => (
                  <motion.li
                    key={task.id}
                    layout={reduced ? false : "position"}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: easings.out }}
                    data-status={task.status}
                    className={cn(blockReset, "group flex items-center gap-3 px-3 py-2 hover:bg-pui-muted/40")}
                  >
                    {task.icon ? (
                      <span aria-hidden="true" className={cn(blockReset, "grid size-8 shrink-0 place-items-center rounded-pui-md bg-pui-muted text-pui-muted-foreground [&>svg]:size-4")}>
                        {task.icon}
                      </span>
                    ) : null}
                    <div className={cn(blockReset, "min-w-0 flex-1")}>
                      <p className={cn(blockReset, "truncate text-sm", task.status === "canceled" && "text-pui-muted-foreground line-through")}>{task.title}</p>
                      <p className={cn(blockReset, "truncate text-xs", task.status === "error" ? "text-pui-danger-text" : "text-pui-muted-foreground")}>
                        <span className="sr-only">{statusText[task.status]}. </span>
                        {task.detail ?? (task.status === "running" && task.progress !== undefined ? `${Math.round(task.progress)}%` : statusText[task.status])}
                      </p>
                    </div>
                    {task.status === "error" && onRetry ? (
                      <button type="button" aria-label={`Retry ${task.title}`} onClick={() => onRetry(task.id)} className={iconBtn}>
                        <RotateCcwIcon aria-hidden="true" className="size-4" />
                      </button>
                    ) : null}
                    {!finished(task.status) && onCancel ? (
                      <span className="relative grid size-7 shrink-0 place-items-center">
                        <span className="transition-opacity group-hover:opacity-0 group-focus-within:opacity-0">
                          <StatusGlyph task={task} />
                        </span>
                        <button
                          type="button"
                          aria-label={`Cancel ${task.title}`}
                          onClick={() => onCancel(task.id)}
                          className={cn(iconBtn, "absolute inset-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100")}
                        >
                          <XIcon aria-hidden="true" className="size-4" />
                        </button>
                      </span>
                    ) : task.status === "error" && onRetry ? null : (
                      <span className="grid size-7 shrink-0 place-items-center">
                        <StatusGlyph task={task} />
                      </span>
                    )}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
