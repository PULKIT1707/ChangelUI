"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CircleCheckIcon, CircleXIcon, FileIcon } from "../lib/icons";
import { easings } from "../lib/motion";
import { blockReset, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";
import { Progress } from "./progress";

export interface ExportColumn {
  id: string;
  label: string;
  /** Checked when the dialog opens. Default true. */
  defaultSelected?: boolean;
  /** Always exported (for example the id column). */
  required?: boolean;
}

export interface ExportFormat {
  value: string;
  label: string;
  /** One short line under the label. */
  hint?: string;
  /** Average bytes per cell, used for the size estimate. Default 12. */
  bytesPerCell?: number;
  /** File extension without the dot. Default the value. */
  extension?: string;
}

export interface ExportRange {
  value: string;
  label: string;
  /** Rows this range exports, used for the estimate. */
  rows: number;
}

export interface ExportOptions {
  format: string;
  range: string;
  columns: string[];
  rows: number;
}

export interface ExportController {
  /** Aborted when the user cancels or closes the dialog. */
  signal: AbortSignal;
  /** Report progress from 0 to 1. Without calls the bar is indeterminate. */
  progress: (fraction: number) => void;
}

/** A Blob becomes a download link, a string is used as the download URL. */
export type ExportResult = Blob | string | void;

export interface ExportDialogProps extends MotionSafeHTMLProps<HTMLDivElement> {
  columns: ExportColumn[];
  /** Runs the export. Throw (or reject) to show the error with Retry. */
  onExport: (options: ExportOptions, controller: ExportController) => Promise<ExportResult> | ExportResult;
  /** Default CSV, Excel and JSON. */
  formats?: ExportFormat[];
  /** Default one "All rows" range with 0 rows. */
  ranges?: ExportRange[];
  defaultFormat?: string;
  defaultRange?: string;
  /** Base file name without extension. Default "export". */
  filename?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the dialog. Default an outline "Export" button. */
  trigger?: React.ReactElement;
  /** Default "Export data". */
  title?: string;
  description?: string;
  /** Override any label. */
  labels?: Partial<Record<"export" | "cancel" | "download" | "again" | "retry" | "close" | "format" | "range" | "columns" | "selectAll" | "running" | "done" | "failed" | "canceled", string>>;
}

const defaultFormats: ExportFormat[] = [
  { value: "csv", label: "CSV", hint: "Spreadsheets and imports", bytesPerCell: 10 },
  { value: "xlsx", label: "Excel", hint: "Keeps column types", bytesPerCell: 7 },
  { value: "json", label: "JSON", hint: "For scripts and APIs", bytesPerCell: 22 },
];

const defaultLabels = {
  export: "Export",
  cancel: "Cancel",
  download: "Download",
  again: "Export again",
  retry: "Retry",
  close: "Close",
  format: "Format",
  range: "Rows",
  columns: "Columns",
  selectAll: "Select all",
  running: "Preparing your file…",
  done: "Your file is ready",
  failed: "Export failed",
  canceled: "Export canceled",
};

type Phase = "form" | "running" | "done" | "error";

const numberFormat = new Intl.NumberFormat("en-US");

/** Human file size from bytes ("48 KB", "1.2 MB"). */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${Math.max(1, Math.round(bytes))} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}

const optionCard = cn(
  "flex cursor-pointer flex-col gap-0.5 rounded-pui-lg border border-pui-border bg-pui-background px-3 py-2 text-start transition-[border-color,background-color,box-shadow] duration-(--pui-duration-fast) hover:border-pui-ring/60 has-[:checked]:border-pui-primary has-[:checked]:bg-pui-primary/8 has-[:checked]:shadow-[0_0_0_1px_var(--pui-primary)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-pui-ring",
);

/**
 * Export dialog: pick a format, the rows and the columns with a live row and file-size estimate,
 * then a cancelable progress phase that turns into a Download button (or an error with Retry).
 */
export const ExportDialog = React.forwardRef<HTMLDivElement, ExportDialogProps>(function ExportDialog(
  {
    columns,
    onExport,
    formats = defaultFormats,
    ranges,
    defaultFormat,
    defaultRange,
    filename = "export",
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    trigger,
    title = "Export data",
    description,
    labels,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaultLabels, ...labels };
  const rangeList = React.useMemo(() => ranges ?? [{ value: "all", label: "All rows", rows: 0 }], [ranges]);
  const id = React.useId();
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const [format, setFormat] = React.useState(defaultFormat ?? formats[0]?.value ?? "csv");
  const [range, setRange] = React.useState(defaultRange ?? rangeList[0]?.value ?? "all");
  const [selected, setSelected] = React.useState<Set<string>>(
    () => new Set(columns.filter((c) => c.required || c.defaultSelected !== false).map((c) => c.id)),
  );
  const [phase, setPhase] = React.useState<Phase>("form");
  const [fraction, setFraction] = React.useState<number | null>(null);
  const [notice, setNotice] = React.useState("");
  const [href, setHref] = React.useState<string>();
  const [error, setError] = React.useState("");
  const abortRef = React.useRef<AbortController | null>(null);
  const objectUrl = React.useRef<string | undefined>(undefined);

  const fmt = formats.find((f) => f.value === format) ?? formats[0];
  const rows = rangeList.find((r) => r.value === range)?.rows ?? 0;
  const chosen = columns.filter((c) => selected.has(c.id) || c.required).map((c) => c.id);
  const bytes = rows * chosen.length * (fmt?.bytesPerCell ?? 12);
  const fileName = `${filename}.${fmt?.extension ?? fmt?.value ?? "csv"}`;
  const optional = columns.filter((c) => !c.required);
  const allState = optional.every((c) => selected.has(c.id))
    ? true
    : optional.some((c) => selected.has(c.id))
      ? "indeterminate"
      : false;

  const revoke = () => {
    if (objectUrl.current && typeof URL !== "undefined" && URL.revokeObjectURL) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = undefined;
  };
  React.useEffect(
    () => () => {
      abortRef.current?.abort();
      revoke();
    },
    [],
  );

  const reset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    revoke();
    setHref(undefined);
    setPhase("form");
    setFraction(null);
    setError("");
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      reset();
      setNotice("");
    }
  };

  const run = async () => {
    reset();
    setNotice("");
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("running");
    try {
      const result = await onExport(
        { format, range, columns: chosen, rows },
        {
          signal: controller.signal,
          progress: (f) => {
            if (!controller.signal.aborted) setFraction(Math.min(1, Math.max(0, f)));
          },
        },
      );
      if (controller.signal.aborted) return;
      if (typeof Blob !== "undefined" && result instanceof Blob && typeof URL !== "undefined" && URL.createObjectURL) {
        objectUrl.current = URL.createObjectURL(result);
        setHref(objectUrl.current);
      } else if (typeof result === "string") setHref(result);
      setFraction(1);
      setPhase("done");
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(e instanceof Error ? e.message : String(e));
      setPhase("error");
    }
  };

  const cancel = () => {
    reset();
    setNotice(text.canceled);
  };

  const toggle = (colId: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(colId);
      else next.delete(colId);
      return next;
    });
  const toggleAll = (on: boolean) =>
    setSelected(new Set(columns.filter((c) => c.required || on).map((c) => c.id)));

  const fade = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 } };
  const legend = "mb-1.5 p-0 text-xs font-semibold uppercase tracking-wide text-pui-muted-foreground";
  const estimate = `${numberFormat.format(rows)} ${rows === 1 ? "row" : "rows"} × ${chosen.length} ${chosen.length === 1 ? "column" : "columns"}`;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} dismissible={phase !== "running"}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" tone="neutral" leadingIcon={<FileIcon aria-hidden="true" />}>
            {text.export}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent ref={ref} size="lg" data-phase={phase} {...props} className={cn(blockReset, className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <AnimatePresence initial={false} mode="wait">
          {phase === "form" ? (
            <motion.div
              key="form"
              {...fade}
              transition={{ duration: 0.18, ease: easings.out }}
              className={cn(blockReset, "flex flex-col gap-4 py-1")}
            >
              <fieldset className={cn(blockReset, "min-w-0 border-0 p-0")}>
                <legend className={cn(blockReset, legend)}>{text.format}</legend>
                <div className={cn(blockReset, "grid grid-cols-1 gap-2 sm:grid-cols-3")}>
                  {formats.map((f) => (
                    <label key={f.value} className={cn(blockReset, optionCard)}>
                      <input
                        type="radio"
                        name={`${id}-format`}
                        value={f.value}
                        checked={format === f.value}
                        onChange={() => setFormat(f.value)}
                        className="sr-only"
                      />
                      <span className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>{f.label}</span>
                      {f.hint ? <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{f.hint}</span> : null}
                    </label>
                  ))}
                </div>
              </fieldset>
              {rangeList.length > 1 ? (
                <fieldset className={cn(blockReset, "min-w-0 border-0 p-0")}>
                  <legend className={cn(blockReset, legend)}>{text.range}</legend>
                  <div className={cn(blockReset, "flex flex-wrap gap-2")}>
                    {rangeList.map((r) => (
                      <label key={r.value} className={cn(blockReset, optionCard, "flex-row items-baseline gap-1.5 rounded-pui-full py-1.5")}>
                        <input
                          type="radio"
                          name={`${id}-range`}
                          value={r.value}
                          checked={range === r.value}
                          onChange={() => setRange(r.value)}
                          className="sr-only"
                        />
                        <span className={cn(blockReset, "text-sm font-medium text-pui-foreground")}>{r.label}</span>
                        <span className={cn(blockReset, "text-xs tabular-nums text-pui-muted-foreground")}>{numberFormat.format(r.rows)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              <fieldset className={cn(blockReset, "min-w-0 border-0 p-0")}>
                <div className={cn(blockReset, "flex items-center justify-between gap-2")}>
                  <legend className={cn(blockReset, legend)}>{text.columns}</legend>
                  <label className={cn(blockReset, "mb-1.5 flex items-center gap-2 text-xs font-medium text-pui-muted-foreground")}>
                    <Checkbox size="sm" checked={allState} onCheckedChange={toggleAll} />
                    {text.selectAll}
                  </label>
                </div>
                <ul className={cn(listReset, "grid max-h-44 grid-cols-1 gap-x-4 gap-y-1 overflow-auto rounded-pui-lg border border-pui-border p-2 sm:grid-cols-2")}>
                  {columns.map((c) => (
                    <li key={c.id} className={cn(blockReset)}>
                      <label className={cn(blockReset, "flex items-center gap-2 rounded-pui-md px-1.5 py-1 text-sm text-pui-foreground hover:bg-pui-muted")}>
                        <Checkbox
                          size="sm"
                          checked={c.required || selected.has(c.id)}
                          disabled={c.required}
                          onCheckedChange={(on) => toggle(c.id, on)}
                        />
                        <span className={cn(blockReset, "truncate")}>{c.label}</span>
                        {c.required ? <span className={cn(blockReset, "ms-auto text-xs text-pui-muted-foreground")}>Required</span> : null}
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
              <div
                className={cn(blockReset, "flex items-center justify-between gap-3 rounded-pui-lg bg-pui-muted px-3 py-2 text-sm")}>
                <span className={cn(blockReset, "tabular-nums text-pui-foreground")}>{estimate}</span>
                <motion.span
                  key={formatBytes(bytes)}
                  initial={reduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16, ease: easings.out }}
                  className={cn(blockReset, "tabular-nums text-pui-muted-foreground")}
                >
                  ≈ {formatBytes(bytes)}
                </motion.span>
              </div>
              {notice ? (
                <p role="status" className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
                  {notice}
                </p>
              ) : null}
            </motion.div>
          ) : (
            <motion.div
              key="status"
              {...fade}
              transition={{ duration: 0.18, ease: easings.out }}
              className={cn(blockReset, "flex flex-col items-center gap-3 px-2 py-6 text-center")}
            >
              {phase === "done" ? (
                <CircleCheckIcon aria-hidden="true" className="size-9 text-pui-success-text" />
              ) : phase === "error" ? (
                <CircleXIcon aria-hidden="true" className="size-9 text-pui-danger-text" />
              ) : (
                <FileIcon aria-hidden="true" className="size-9 text-pui-muted-foreground" />
              )}
              <div role="status" aria-live="polite" className={cn(blockReset, "flex flex-col gap-1")}>
                <p className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>
                  {phase === "done" ? text.done : phase === "error" ? text.failed : text.running}
                </p>
                <p className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
                  {phase === "error" ? error : `${fileName} · ${estimate}`}
                </p>
              </div>
              {phase === "running" || phase === "done" ? (
                <Progress
                  value={phase === "done" ? 1 : fraction}
                  max={1}
                  tone={phase === "done" ? "success" : "primary"}
                  showValue={fraction !== null}
                  label={text.running}
                  className="w-full max-w-sm"
                />
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
        <DialogFooter>
          {phase === "form" ? (
            <>
              <Button variant="ghost" tone="neutral" onClick={() => handleOpenChange(false)}>
                {text.cancel}
              </Button>
              <Button onClick={() => void run()} disabled={chosen.length === 0}>
                {text.export} {fmt?.label}
              </Button>
            </>
          ) : phase === "running" ? (
            <Button variant="outline" tone="neutral" onClick={cancel}>
              {text.cancel}
            </Button>
          ) : phase === "error" ? (
            <>
              <Button variant="ghost" tone="neutral" onClick={reset}>
                {text.close}
              </Button>
              <Button onClick={() => void run()}>{text.retry}</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" tone="neutral" onClick={reset}>
                {text.again}
              </Button>
              {href ? (
                <Button asChild>
                  <a href={href} download={fileName}>
                    {text.download}
                  </a>
                </Button>
              ) : (
                <Button onClick={() => handleOpenChange(false)}>{text.close}</Button>
              )}
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});
