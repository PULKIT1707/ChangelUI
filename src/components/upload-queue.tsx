"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronDownIcon, CircleXIcon, FileIcon, RotateCcwIcon, XIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type UploadStatus = "queued" | "uploading" | "done" | "error";
export interface UploadItem {
  id: string;
  name: string;
  /** Bytes. */
  size: number;
  /** 0 to 1. */
  progress?: number;
  status: UploadStatus;
  /** Why it failed, in plain words. */
  error?: string;
  /** Bytes per second, for the time-left estimate. */
  speed?: number;
}
export interface UploadQueueProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  items: readonly UploadItem[];
  onCancel?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** Removes a finished or failed row. */
  onRemove?: (id: string) => void;
  /** Shows "Retry all" when more than one upload failed. */
  onRetryAll?: () => void;
  /** Shows "Clear finished" once something is done. */
  onClearFinished?: () => void;
  /** Default "Uploads". */
  title?: string;
  defaultCollapsed?: boolean;
}
/** "1.2 MB" style sizes. */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let n = bytes / 1024;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n >= 100 ? Math.round(n) : n.toFixed(1)} ${units[i]}`;
}
function timeLeft(item: UploadItem): string | null {
  if (item.status !== "uploading" || !item.speed) return null;
  const s = Math.ceil((item.size * (1 - (item.progress ?? 0))) / item.speed);
  return s < 60 ? `${s}s left` : `${Math.ceil(s / 60)} min left`;
}
const iconBtn = cn(controlReset, focusRing, "grid size-7 shrink-0 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground");
/**
 * A recovery-first upload list: an overall summary you can collapse, per-file progress with time
 * left, Cancel while running, and failures that stay put with their reason and a Retry button
 * (plus Retry all) until the user deals with them.
 */
export const UploadQueue = React.forwardRef<HTMLDivElement, UploadQueueProps>(function UploadQueue(
  { items, onCancel, onRetry, onRemove, onRetryAll, onClearFinished, title = "Uploads", defaultCollapsed = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed);
  const total = items.reduce((s, i) => s + i.size, 0);
  const sent = items.reduce((s, i) => s + i.size * (i.status === "done" ? 1 : i.status === "error" ? 0 : (i.progress ?? 0)), 0);
  const done = items.filter((i) => i.status === "done").length;
  const failed = items.filter((i) => i.status === "error").length;
  const active = items.filter((i) => i.status === "uploading" || i.status === "queued").length;
  const ratio = total ? sent / total : 0;
  const summary = active ? `Uploading ${items.length - active + 1} of ${items.length}` : failed ? `${failed} ${failed === 1 ? "upload" : "uploads"} failed` : items.length ? `${done} ${done === 1 ? "file" : "files"} uploaded` : "No uploads";
  const ease = reduced ? { duration: 0 } : { duration: durations.slow, ease: easings.out };
  return (
    <div ref={ref} {...props} data-state={active ? "uploading" : failed ? "error" : "idle"} className={cn(blockReset, "w-full max-w-md overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-sm text-pui-surface-foreground shadow-pui-md", className)}>
      <div className={cn(blockReset, "flex items-center gap-3 px-4 py-3")}>
        <div className={cn(blockReset, "min-w-0 flex-1")}>
          <h3 id={`${id}-t`} className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>
            {title}
          </h3>
          <p role="status" className={cn(blockReset, "mt-0.5 text-xs", failed && !active ? "text-pui-danger-text" : "text-pui-muted-foreground")}>
            {summary}
            {total ? ` · ${formatBytes(sent)} of ${formatBytes(total)}` : ""}
            {failed && active ? ` · ${failed} failed` : ""}
          </p>
        </div>
        {failed > 1 && onRetryAll ? (
          <button type="button" onClick={onRetryAll} className={cn(controlReset, focusRing, "h-7 cursor-pointer rounded-pui-md px-2 text-xs font-medium text-pui-primary-text hover:bg-pui-muted")}>
            Retry all
          </button>
        ) : null}
        {done && onClearFinished ? (
          <button type="button" onClick={onClearFinished} className={cn(controlReset, focusRing, "h-7 cursor-pointer rounded-pui-md px-2 text-xs text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}>
            Clear finished
          </button>
        ) : null}
        <button type="button" aria-expanded={!collapsed} aria-controls={`${id}-l`} aria-label={collapsed ? "Show uploads" : "Hide uploads"} onClick={() => setCollapsed((c) => !c)} className={iconBtn}>
          <ChevronDownIcon className={cn("size-4 transition-transform", collapsed && "-rotate-90")} />
        </button>
      </div>
      <div aria-hidden="true" className={cn(blockReset, "h-0.5 bg-pui-muted")}>
        <motion.div initial={false} animate={{ scaleX: ratio }} transition={ease} className={cn(blockReset, "h-full origin-left", failed && !active ? "bg-pui-danger" : "bg-pui-primary")} />
      </div>
      <AnimatePresence initial={false}>
        {!collapsed ? (
          <motion.div key="list" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={reduced ? { duration: 0 } : springs.layout} className={cn(blockReset, "overflow-hidden")}>
            <ul id={`${id}-l`} aria-labelledby={`${id}-t`} className={cn(listReset, "max-h-80 overflow-y-auto py-1")}>
              <AnimatePresence initial={false}>
                {items.map((item) => {
                  const pct = Math.round((item.status === "done" ? 1 : (item.progress ?? 0)) * 100);
                  const left = timeLeft(item);
                  return (
                    <motion.li
                      key={item.id}
                      layout={!reduced}
                      data-status={item.status}
                      initial={reduced ? false : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: 24 }}
                      transition={ease}
                      className={cn(blockReset, "flex items-center gap-3 px-4 py-2.5", item.status === "error" && "bg-pui-danger/6")}
                    >
                      <span aria-hidden="true" className={cn(blockReset, "relative grid size-9 shrink-0 place-items-center rounded-pui-md", item.status === "error" ? "bg-pui-danger/12 text-pui-danger-text" : item.status === "done" ? "bg-pui-success/12 text-pui-success-text" : "bg-pui-muted text-pui-muted-foreground")}>
                        {item.status === "done" ? <CheckIcon className="size-4" /> : item.status === "error" ? <CircleXIcon className="size-4" /> : <FileIcon className="size-4" />}
                      </span>
                      <div className={cn(blockReset, "min-w-0 flex-1")}>
                        <div className={cn(blockReset, "flex items-baseline gap-2")}>
                          <span className={cn(blockReset, "min-w-0 flex-1 truncate font-medium text-pui-foreground")} title={item.name}>
                            {item.name}
                          </span>
                          <span className={cn(blockReset, "shrink-0 text-xs tabular-nums text-pui-muted-foreground")}>
                            {item.status === "uploading" ? `${pct}%` : formatBytes(item.size)}
                          </span>
                        </div>
                        {item.status === "uploading" || item.status === "queued" ? (
                          <div className={cn(blockReset, "mt-1.5 flex items-center gap-2")}>
                            <div role="progressbar" aria-label={`Uploading ${item.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className={cn(blockReset, "h-1.5 flex-1 overflow-hidden rounded-pui-full bg-pui-muted")}>
                              <motion.div initial={false} animate={{ scaleX: pct / 100 }} transition={ease} className={cn(blockReset, "h-full origin-left rounded-pui-full bg-pui-primary")} />
                            </div>
                            <span className={cn(blockReset, "w-16 shrink-0 text-right text-xs tabular-nums text-pui-muted-foreground")}>{item.status === "queued" ? "Waiting" : (left ?? "")}</span>
                          </div>
                        ) : (
                          <p className={cn(blockReset, "mt-0.5 truncate text-xs", item.status === "error" ? "text-pui-danger-text" : "text-pui-muted-foreground")}>{item.status === "error" ? (item.error ?? "Upload failed.") : "Uploaded"}</p>
                        )}
                      </div>
                      <div className={cn(blockReset, "flex shrink-0 items-center")}>
                        {item.status === "error" && onRetry ? (
                          <button type="button" aria-label={`Retry ${item.name}`} onClick={() => onRetry(item.id)} className={cn(iconBtn, "text-pui-danger-text")}>
                            <RotateCcwIcon className="size-4" />
                          </button>
                        ) : null}
                        {(item.status === "uploading" || item.status === "queued") && onCancel ? (
                          <button type="button" aria-label={`Cancel ${item.name}`} onClick={() => onCancel(item.id)} className={iconBtn}>
                            <XIcon className="size-4" />
                          </button>
                        ) : (item.status === "done" || item.status === "error") && onRemove ? (
                          <button type="button" aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)} className={iconBtn}>
                            <XIcon className="size-4" />
                          </button>
                        ) : null}
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
