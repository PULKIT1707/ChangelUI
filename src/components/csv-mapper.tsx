"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, SparklesIcon, TriangleAlertIcon } from "../lib/icons";
import { toIdPart } from "../lib/ids";
import { easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CsvField {
  key: string;
  label: string;
  required?: boolean;
  /** Other header spellings that should auto-match, e.g. ["e-mail", "mail"]. */
  aliases?: readonly string[];
  /** Short hint under the label, e.g. "ISO date or 03/14/2026". */
  hint?: string;
}

/** Field key → column header, or null for "don't import". */
export type CsvMapping = Record<string, string | null>;

export interface CsvMapperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Headers of the uploaded file, in file order. */
  columns: readonly string[];
  /** First rows of the file (cells in column order), used for the sample preview. */
  rows?: readonly (readonly string[])[];
  /** The fields your app imports. */
  fields: readonly CsvField[];
  /** Controlled mapping. */
  value?: CsvMapping;
  /** Initial mapping when uncontrolled. Default: autoMapColumns(columns, fields). */
  defaultValue?: CsvMapping;
  onValueChange?: (mapping: CsvMapping) => void;
  /** Label of the "skip" option. Default "Don't import". */
  skipLabel?: string;
}

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Best-guess mapping from header names: exact key, label or alias match first, then containment. */
export function autoMapColumns(columns: readonly string[], fields: readonly CsvField[]): CsvMapping {
  const used = new Set<string>();
  const mapping: CsvMapping = {};
  const candidates = (field: CsvField) => [field.key, field.label, ...(field.aliases ?? [])].map(normalize).filter(Boolean);
  for (const pass of ["exact", "contains"] as const) {
    for (const field of fields) {
      if (mapping[field.key]) continue;
      const names = candidates(field);
      const hit = columns.find((column) => {
        if (used.has(column)) return false;
        const c = normalize(column);
        return pass === "exact" ? names.includes(c) : names.some((n) => n.length > 2 && (c.includes(n) || n.includes(c)) && c.length > 2);
      });
      if (hit) {
        mapping[field.key] = hit;
        used.add(hit);
      }
    }
  }
  for (const field of fields) if (!(field.key in mapping)) mapping[field.key] = null;
  return mapping;
}

/**
 * Column-mapping step of a CSV import: every field your app needs gets a header picker that is
 * pre-filled by name and alias matching (marked Auto so people check it), shows real sample values
 * from the file, flags missing required fields and headers used twice, and sums it all up in a
 * progress bar so "Import" can stay disabled until the mapping is valid.
 */
export const CsvMapper = React.forwardRef<HTMLDivElement, CsvMapperProps>(function CsvMapper(
  { columns, rows = [], fields, value: valueProp, defaultValue, onValueChange, skipLabel = "Don't import", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const baseId = toIdPart(React.useId());
  const auto = React.useMemo(() => autoMapColumns(columns, fields), [columns, fields]);
  const [mapping, setMapping] = useControllableState<CsvMapping>({
    value: valueProp,
    defaultValue: () => defaultValue ?? auto,
    onChange: onValueChange,
    name: "CsvMapper.value",
  });
  const counts = new Map<string, number>();
  for (const field of fields) {
    const column = mapping[field.key];
    if (column) counts.set(column, (counts.get(column) ?? 0) + 1);
  }
  const mapped = fields.filter((f) => mapping[f.key]).length;
  const missing = fields.filter((f) => f.required && !mapping[f.key]);
  const duplicates = [...counts].filter(([, n]) => n > 1).map(([c]) => c);
  const unused = columns.filter((c) => !counts.has(c));
  const ratio = fields.length ? mapped / fields.length : 0;
  const ok = missing.length === 0 && duplicates.length === 0;

  return (
    <div
      ref={ref}
      data-valid={ok || undefined}
      {...props}
      className={cn(
        blockReset,
        "flex w-full flex-col overflow-hidden rounded-pui-lg border border-pui-border bg-pui-background text-pui-foreground",
        className,
      )}
    >
      <div className={cn(blockReset, "flex flex-col gap-2 border-b border-pui-border px-4 py-3")}>
        <div className={cn(blockReset, "flex items-center justify-between gap-3 text-sm")}>
          <span className={cn(blockReset, "font-semibold")}>
            {mapped} of {fields.length} fields mapped
          </span>
          <span
            role="status"
            className={cn(
              blockReset,
              "flex items-center gap-1.5 text-xs font-medium",
              ok ? "text-pui-success-text" : "text-pui-warning-text",
            )}
          >
            {ok ? <CheckIcon className="size-3.5" /> : <TriangleAlertIcon className="size-3.5" />}
            {ok
              ? "Ready to import"
              : [
                  missing.length ? `${missing.length} required field${missing.length === 1 ? "" : "s"} missing` : null,
                  duplicates.length ? `${duplicates.length} column${duplicates.length === 1 ? "" : "s"} used twice` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
          </span>
        </div>
        <div aria-hidden="true" className={cn(blockReset, "h-1.5 overflow-hidden rounded-pui-full bg-pui-muted")}>
          <motion.div
            className={cn(blockReset, "h-full origin-left rounded-pui-full", ok ? "bg-pui-success" : "bg-pui-primary")}
            initial={false}
            animate={{ scaleX: ratio }}
            transition={reduced ? { duration: 0 } : { duration: 0.35, ease: easings.out }}
          />
        </div>
      </div>
      <div role="table" aria-label="Column mapping" className={cn(blockReset, "flex flex-col")}>
        <div
          role="row"
          className={cn(
            blockReset,
            "hidden grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.2fr)] gap-3 border-b border-pui-border bg-pui-muted/50 px-4 py-1.5 text-[11px] font-medium uppercase tracking-wide text-pui-muted-foreground sm:grid",
          )}
        >
          <span role="columnheader">Field</span>
          <span role="columnheader">Column in file</span>
          <span role="columnheader">Sample</span>
        </div>
        {fields.map((field) => {
          const column = mapping[field.key] ?? null;
          const index = column ? columns.indexOf(column) : -1;
          const samples = index >= 0 ? rows.slice(0, 3).map((r) => r[index] ?? "").filter((v) => v !== "") : [];
          const isAuto = !!column && auto[field.key] === column;
          const isDuplicate = !!column && (counts.get(column) ?? 0) > 1;
          const isMissing = !!field.required && !column;
          const selectId = `${baseId}-${toIdPart(field.key)}`;
          const problem = isMissing ? "Required" : isDuplicate ? "Used by another field" : null;
          return (
            <div
              role="row"
              key={field.key}
              data-problem={problem ? "" : undefined}
              className={cn(
                blockReset,
                "grid grid-cols-1 gap-2 border-b border-pui-border px-4 py-2.5 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.2fr)] sm:items-center sm:gap-3",
                problem ? "bg-pui-warning/6" : null,
              )}
            >
              <span role="cell" className={cn(blockReset, "flex min-w-0 flex-col")}>
                <label htmlFor={selectId} className={cn(blockReset, "flex items-center gap-1 text-sm font-medium")}>
                  {field.label}
                  {field.required ? (
                    <span aria-label="required" className={cn(blockReset, "text-pui-danger-text")}>
                      *
                    </span>
                  ) : null}
                </label>
                {field.hint ? <span className={cn(blockReset, "truncate text-xs text-pui-muted-foreground")}>{field.hint}</span> : null}
              </span>
              <span role="cell" className={cn(blockReset, "flex min-w-0 items-center gap-2")}>
                <select
                  id={selectId}
                  value={column ?? ""}
                  aria-invalid={problem ? true : undefined}
                  aria-describedby={problem ? `${selectId}-problem` : undefined}
                  onChange={(e) => setMapping((prev) => ({ ...prev, [field.key]: e.target.value || null }))}
                  className={cn(
                    controlReset,
                    focusRing,
                    "h-8 min-w-0 flex-1 cursor-pointer rounded-pui-md border bg-pui-background px-2 text-sm",
                    problem ? "border-pui-warning" : "border-pui-input",
                    column ? "text-pui-foreground" : "text-pui-muted-foreground",
                  )}
                >
                  <option value="">{skipLabel}</option>
                  {columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                      {counts.has(c) && c !== column ? " (in use)" : ""}
                    </option>
                  ))}
                </select>
                <AnimatePresence initial={false} mode="popLayout">
                  {problem ? (
                    <motion.span
                      key="problem"
                      id={`${selectId}-problem`}
                      className={cn(blockReset, "shrink-0 text-xs font-medium text-pui-warning-text")}
                      initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.8 }}
                    >
                      {problem}
                    </motion.span>
                  ) : isAuto ? (
                    <motion.span
                      key="auto"
                      title="Matched by header name. Check it."
                      className={cn(
                        blockReset,
                        "flex shrink-0 items-center gap-1 rounded-pui-sm bg-pui-info/12 px-1.5 py-0.5 text-[10px] font-medium text-pui-info-text",
                      )}
                      initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.8 }}
                    >
                      <SparklesIcon className="size-3" />
                      Auto
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </span>
              <span role="cell" className={cn(blockReset, "flex min-w-0 flex-wrap gap-1")}>
                {samples.length ? (
                  samples.map((s, i) => (
                    <span
                      key={`${s}-${i}`}
                      className={cn(blockReset, "max-w-full truncate rounded-pui-sm bg-pui-muted px-1.5 py-0.5 font-mono text-[11px] text-pui-foreground")}
                    >
                      {s}
                    </span>
                  ))
                ) : (
                  <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{column ? "No values in the first rows" : "Not imported"}</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
      {unused.length ? (
        <div className={cn(blockReset, "border-t border-pui-border bg-pui-muted/40 px-4 py-2 text-xs text-pui-muted-foreground")}>
          Skipped columns: {unused.join(", ")}
        </div>
      ) : null}
    </div>
  );
});
