"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { RotateCcwIcon, XIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface Attachment {
  id: string;
  name: string;
  /** Size in bytes. */
  size?: number;
  /** Upload progress 0-100. Omit once uploaded. */
  progress?: number;
  /** Error message; shows the retry action. */
  error?: string;
  /** Image URL for a thumbnail. */
  previewUrl?: string;
}
export interface AttachmentListProps extends React.HTMLAttributes<HTMLDivElement> {
  attachments: Attachment[];
  /** Shows a remove button on each chip. */
  onRemove?: (id: string) => void;
  /** Shows a retry button on failed chips. */
  onRetry?: (id: string) => void;
  /** "chips" wraps compact chips (composer); "list" stacks full-width rows. Default "chips". */
  variant?: "chips" | "list";
  /** Accessible list name. Default "Attachments". */
  label?: string;
}
const kinds: { test: RegExp; label: string; cls: string }[] = [
  { test: /\.(png|jpe?g|gif|webp|avif|svg|heic)$/i, label: "IMG", cls: "bg-pui-info/15 text-pui-info-text" },
  { test: /\.pdf$/i, label: "PDF", cls: "bg-pui-danger/12 text-pui-danger-text" },
  { test: /\.(xlsx?|csv|numbers)$/i, label: "XLS", cls: "bg-pui-success/15 text-pui-success-text" },
  { test: /\.(docx?|txt|md|rtf|pages)$/i, label: "DOC", cls: "bg-pui-primary/12 text-pui-primary-text" },
  { test: /\.(zip|tar|gz|rar|7z)$/i, label: "ZIP", cls: "bg-pui-warning/15 text-pui-warning-text" },
  { test: /\.(mp4|mov|webm|mp3|wav|m4a)$/i, label: "MED", cls: "bg-pui-info/15 text-pui-info-text" },
];
function kindOf(name: string) {
  const k = kinds.find((x) => x.test.test(name));
  if (k) return k;
  const ext = name.includes(".") ? name.split(".").pop()!.slice(0, 3).toUpperCase() : "FILE";
  return { label: ext, cls: "bg-pui-muted text-pui-muted-foreground" };
}
function formatBytes(b: number) {
  if (b < 1024) return `${b} B`;
  const units = ["KB", "MB", "GB"];
  let v = b / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v < 10 ? v.toFixed(1) : Math.round(v)} ${units[i]}`;
}
/** Splits a name so the extension never truncates away: "quarterly-rep….pdf". */
function splitName(name: string) {
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || name.length - dot > 6) return [name, ""] as const;
  return [name.slice(0, dot), name.slice(dot)] as const;
}
/**
 * Attachment chips for composers, comments and tickets: a coloured file-type badge or image
 * thumbnail, a middle-truncated name that keeps its extension, size, inline upload progress, an
 * error state with retry, and remove buttons that move focus sensibly when a chip leaves.
 */
export const AttachmentList = React.forwardRef<HTMLDivElement, AttachmentListProps>(function AttachmentList(
  { attachments, onRemove, onRetry, variant = "chips", label = "Attachments", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const listRef = React.useRef<HTMLUListElement>(null);
  const remove = (id: string, index: number) => {
    onRemove?.(id);
    requestAnimationFrame(() => {
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>("[data-remove]");
      if (!buttons) return;
      const live = [...buttons].filter((b) => b.dataset.remove !== id);
      live[Math.min(index, live.length - 1)]?.focus();
    });
  };
  return (
    <div ref={ref} {...props} className={cn(blockReset, "w-full", className)}>
      <ul ref={listRef} aria-label={label} className={cn(listReset, variant === "chips" ? "flex flex-wrap gap-2" : "flex flex-col gap-2")}>
        <AnimatePresence initial={false}>
          {attachments.map((a, index) => {
            const k = kindOf(a.name);
            const [base, ext] = splitName(a.name);
            const uploading = a.progress !== undefined && a.progress < 100 && !a.error;
            const meta = a.error ? a.error : uploading ? `${Math.round(a.progress!)}%` : a.size !== undefined ? formatBytes(a.size) : "";
            return (
              <motion.li
                key={a.id}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.9 }}
                transition={reduced ? { duration: 0 } : springs.snappy}
                data-state={a.error ? "error" : uploading ? "uploading" : "done"}
                className={cn(
                  blockReset,
                  "relative flex items-center gap-2.5 overflow-hidden rounded-pui-lg border bg-pui-surface p-1.5 pr-2 text-sm text-pui-surface-foreground",
                  variant === "chips" ? "max-w-64" : "w-full",
                  a.error ? "border-pui-danger/50" : "border-pui-border",
                )}
              >
                {a.previewUrl ? (
                  <img src={a.previewUrl} alt="" className={cn(blockReset, "size-9 shrink-0 rounded-pui-md object-cover")} />
                ) : (
                  <span aria-hidden="true" className={cn(blockReset, "grid size-9 shrink-0 place-items-center rounded-pui-md text-[10px] font-bold tracking-wide", k.cls)}>
                    {k.label}
                  </span>
                )}
                <span className={cn(blockReset, "flex min-w-0 flex-1 flex-col")}>
                  <span className={cn(blockReset, "flex min-w-0 font-medium text-pui-foreground")} title={a.name}>
                    <span className="truncate">{base}</span>
                    <span className="shrink-0">{ext}</span>
                  </span>
                  <span className={cn(blockReset, "truncate text-xs tabular-nums", a.error ? "text-pui-danger-text" : "text-pui-muted-foreground")}>
                    {a.error ? <span className="sr-only">Failed: </span> : uploading ? <span className="sr-only">Uploading </span> : null}
                    {meta}
                  </span>
                </span>
                {a.error && onRetry ? (
                  <button
                    type="button"
                    onClick={() => onRetry(a.id)}
                    aria-label={`Retry ${a.name}`}
                    className={cn(controlReset, focusRing, "grid size-7 shrink-0 cursor-pointer place-items-center rounded-pui-md text-pui-danger-text hover:bg-pui-danger/10")}
                  >
                    <RotateCcwIcon className="size-3.5" />
                  </button>
                ) : null}
                {onRemove ? (
                  <button
                    type="button"
                    data-remove={a.id}
                    onClick={() => remove(a.id, index)}
                    aria-label={uploading ? `Cancel upload of ${a.name}` : `Remove ${a.name}`}
                    className={cn(controlReset, focusRing, "grid size-7 shrink-0 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
                  >
                    <XIcon className="size-3.5" />
                  </button>
                ) : null}
                {uploading ? (
                  <span
                    role="progressbar"
                    aria-label={`Uploading ${a.name}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(a.progress!)}
                    className={cn(blockReset, "absolute inset-x-0 bottom-0 h-0.5 bg-pui-muted")}
                  >
                    <motion.span
                      className={cn(blockReset, "absolute inset-y-0 left-0 bg-pui-primary")}
                      initial={false}
                      animate={{ width: `${a.progress}%` }}
                      transition={reduced ? { duration: 0 } : springs.smooth}
                    />
                  </span>
                ) : null}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
});
