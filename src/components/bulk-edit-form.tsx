"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { fieldClasses } from "../lib/field-styles";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Checkbox } from "./checkbox";

export type BulkEditValue = string | number | null | undefined;
export type BulkEditRow = Record<string, unknown>;

export interface BulkEditField {
  /** Key read from each row. */
  id: string;
  label: string;
  /** Default "text". */
  type?: "text" | "number" | "select";
  /** Choices for type "select". */
  options?: { value: string; label: string }[];
  placeholder?: string;
}

export interface BulkEditFormProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** The selected rows. */
  rows: BulkEditRow[];
  fields: BulkEditField[];
  /** Plural noun for the rows, e.g. "tasks". Default "items". */
  noun?: string;
  /** Called with only the fields the user opted to overwrite. */
  onApply: (changes: Record<string, BulkEditValue>, rows: BulkEditRow[]) => void;
  onCancel?: () => void;
}

const btn =
  "inline-flex h-9 cursor-pointer items-center justify-center rounded-pui-md px-3.5 text-sm font-medium transition-[background-color,opacity] disabled:cursor-not-allowed disabled:opacity-50";

const key = (v: unknown): string =>
  typeof v === "string" ? v : typeof v === "number" || typeof v === "boolean" ? String(v) : v == null ? "" : JSON.stringify(v);

function display(field: BulkEditField, k: string): string {
  if (k === "") return "Empty";
  return field.options?.find((o) => o.value === k)?.label ?? k;
}

/**
 * Edit one or more fields across many selected rows without hiding that they differ today: each
 * field shows its shared value or "Mixed (n values)" with the breakdown, is only overwritten when
 * you opt in, and the footer says how many rows will actually change.
 */
export const BulkEditForm = React.forwardRef<HTMLDivElement, BulkEditFormProps>(function BulkEditForm(
  { rows, fields, noun = "items", onApply, onCancel, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [enabled, setEnabled] = React.useState<Record<string, boolean>>({});
  const [draft, setDraft] = React.useState<Record<string, string>>({});
  const inputRefs = React.useRef<Record<string, HTMLInputElement | HTMLSelectElement | null>>({});

  const stats = React.useMemo(
    () =>
      fields.map((f) => {
        const counts = new Map<string, number>();
        for (const r of rows) {
          const k = key(r[f.id]);
          counts.set(k, (counts.get(k) ?? 0) + 1);
        }
        const values = [...counts.entries()].sort((a, b) => b[1] - a[1]);
        return { field: f, values, mixed: values.length > 1, shared: values.length === 1 ? (values[0]?.[0] ?? "") : null };
      }),
    [fields, rows],
  );

  const active = stats.filter((s) => enabled[s.field.id]);
  const valueOf = (s: (typeof stats)[number]) => draft[s.field.id] ?? s.shared ?? "";
  const changedRows = rows.filter((r) => active.some((s) => key(r[s.field.id]) !== valueOf(s))).length;

  const toggle = (fid: string, on: boolean) => {
    setEnabled((e) => ({ ...e, [fid]: on }));
    if (on) window.requestAnimationFrame(() => inputRefs.current[fid]?.focus());
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active.length) return;
    const changes: Record<string, BulkEditValue> = {};
    for (const s of active) {
      const v = valueOf(s);
      changes[s.field.id] = v === "" ? null : s.field.type === "number" ? Number(v) : v;
    }
    onApply(changes, rows);
  };

  const t = reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out };

  return (
    <div
      ref={ref}
      {...props}
      className={cn(blockReset, "w-full max-w-lg overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface text-sm text-pui-foreground shadow-sm", className)}
    >
      <form aria-labelledby={`${id}-h`} onSubmit={submit}>
        <div className={cn(blockReset, "flex items-baseline justify-between gap-3 border-b border-pui-border px-5 py-3.5")}>
          <h3 id={`${id}-h`} className={cn(blockReset, "text-sm font-semibold")}>
            Edit {rows.length} {noun}
          </h3>
          <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>Only checked fields are changed</span>
        </div>
        <ul className={cn(listReset, "divide-y divide-pui-border")}>
          {stats.map((s) => {
            const f = s.field;
            const on = !!enabled[f.id];
            const cid = `${id}-${f.id}`;
            const summary = s.mixed ? `Mixed (${s.values.length} values)` : display(f, s.shared ?? "");
            return (
              <li key={f.id} data-state={on ? "editing" : "kept"} className={cn(blockReset, "px-5 py-3", on && "bg-pui-primary/5")}>
                <div className={cn(blockReset, "flex items-center gap-3")}>
                  <Checkbox
                    id={`${cid}-c`}
                    size="sm"
                    checked={on}
                    onCheckedChange={(c) => toggle(f.id, c)}
                    aria-describedby={`${cid}-s`}
                  />
                  <label htmlFor={`${cid}-c`} className={cn(blockReset, "min-w-0 flex-1 cursor-pointer font-medium")}>
                    Change {f.label.toLowerCase()}
                  </label>
                  <span
                    id={`${cid}-s`}
                    data-mixed={s.mixed || undefined}
                    className={cn(
                      blockReset,
                      "max-w-[50%] truncate rounded-full px-2 py-0.5 text-xs",
                      s.mixed ? "bg-pui-warning/15 text-pui-warning-text" : "bg-pui-muted text-pui-muted-foreground",
                    )}
                  >
                    {on ? "Now " : ""}
                    {summary}
                  </span>
                </div>
                {s.mixed ? (
                  <p className={cn(blockReset, "mt-1 pl-7 text-xs text-pui-muted-foreground")}>
                    {s.values
                      .slice(0, 3)
                      .map(([k, n]) => `${display(f, k)} ×${n}`)
                      .join(" · ")}
                    {s.values.length > 3 ? ` · +${s.values.length - 3} more` : ""}
                  </p>
                ) : null}
                <AnimatePresence initial={false}>
                  {on ? (
                    <motion.div
                      key="input"
                      initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={t}
                      className={cn(blockReset, "overflow-hidden pl-7")}
                    >
                      <div className={cn(blockReset, "pt-2")}>
                        <label htmlFor={`${cid}-v`} className={cn(blockReset, "sr-only")}>
                          New {f.label.toLowerCase()} for all {rows.length} {noun}
                        </label>
                        {f.type === "select" ? (
                          <select
                            id={`${cid}-v`}
                            ref={(el) => {
                              inputRefs.current[f.id] = el;
                            }}
                            value={valueOf(s)}
                            onChange={(e) => setDraft((d) => ({ ...d, [f.id]: e.target.value }))}
                            className={cn(controlReset, fieldClasses, "h-9 cursor-pointer px-3 text-sm")}
                          >
                            <option value="">{s.mixed ? "Choose a value" : "Empty"}</option>
                            {f.options?.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            id={`${cid}-v`}
                            ref={(el) => {
                              inputRefs.current[f.id] = el;
                            }}
                            type={f.type === "number" ? "number" : "text"}
                            value={valueOf(s)}
                            placeholder={f.placeholder ?? (s.mixed ? "Leave empty to clear" : undefined)}
                            onChange={(e) => setDraft((d) => ({ ...d, [f.id]: e.target.value }))}
                            className={cn(controlReset, fieldClasses, "h-9 px-3 text-sm")}
                          />
                        )}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
        <div className={cn(blockReset, "flex flex-wrap items-center gap-2 border-t border-pui-border bg-pui-muted/40 px-5 py-3")}>
          <p role="status" className={cn(blockReset, "mr-auto text-xs text-pui-muted-foreground")}>
            {active.length
              ? `${changedRows} of ${rows.length} ${noun} will change`
              : "Nothing selected to change"}
          </p>
          {onCancel ? (
            <button type="button" onClick={onCancel} className={cn(controlReset, focusRing, btn, "hover:bg-pui-muted")}>
              Cancel
            </button>
          ) : null}
          <button
            type="submit"
            disabled={!active.length}
            className={cn(controlReset, focusRing, btn, "bg-pui-primary text-pui-primary-foreground hover:opacity-90")}
          >
            {active.length ? `Apply ${active.length} ${active.length === 1 ? "change" : "changes"}` : "Apply"}
          </button>
        </div>
      </form>
    </div>
  );
});
