"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronDownIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ConflictField {
  key: string;
  label: string;
  /** Your local value. */
  mine: string;
  /** The value someone else saved. */
  theirs: string;
}

export type ConflictSide = "mine" | "theirs";

export interface ConflictResolverProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  fields: readonly ConflictField[];
  /** Called with the merged record (key -> chosen value) when Save merged is pressed. */
  onResolve?: (merged: Record<string, string>, choices: Record<string, ConflictSide>) => void;
  /** Label for the other side, e.g. a teammate's name. Default "Theirs". */
  theirsLabel?: string;
  /** Default "Yours". */
  mineLabel?: string;
  /** Default "Save merged". */
  submitLabel?: string;
}

/**
 * Resolves a sync conflict field by field: only the fields that differ are asked about, each one
 * is a choice between your value and theirs, Keep all mine / Keep all theirs settle it in one
 * click, and Save merged unlocks once every conflict has an answer.
 */
export const ConflictResolver = React.forwardRef<HTMLDivElement, ConflictResolverProps>(function ConflictResolver(
  { fields, onResolve, theirsLabel = "Theirs", mineLabel = "Yours", submitLabel = "Save merged", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const conflicts = fields.filter((f) => f.mine !== f.theirs);
  const matching = fields.filter((f) => f.mine === f.theirs);
  const [choices, setChoices] = React.useState<Record<string, ConflictSide>>({});
  const [showMatching, setShowMatching] = React.useState(false);
  const resolved = conflicts.filter((f) => choices[f.key]).length;
  const done = resolved === conflicts.length;
  const choose = (key: string, side: ConflictSide) => setChoices((c) => ({ ...c, [key]: side }));
  const chooseAll = (side: ConflictSide) => setChoices(Object.fromEntries(conflicts.map((f) => [f.key, side])));
  const submit = () => {
    const merged: Record<string, string> = {};
    for (const f of fields) merged[f.key] = f.mine === f.theirs ? f.mine : choices[f.key] === "theirs" ? f.theirs : f.mine;
    onResolve?.(merged, choices);
  };
  const onRadioKey = (key: string) => (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const side: ConflictSide = choices[key] === "mine" ? "theirs" : "mine";
    choose(key, side);
    e.currentTarget.parentElement?.querySelector<HTMLElement>(`[data-side="${side}"]`)?.focus();
  };
  const ghost =
    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-md border border-pui-border bg-pui-surface px-3 text-xs font-medium transition-colors hover:bg-pui-muted";
  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={`${id}-title`}
      {...props}
      data-state={done ? "resolved" : "pending"}
      className={cn(
        blockReset,
        "flex w-full max-w-2xl flex-col overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface text-sm text-pui-foreground shadow-pui-sm",
        className,
      )}
    >
      <div className={cn(blockReset, "flex flex-wrap items-center justify-between gap-2 border-b border-pui-border px-4 py-3")}>
        <div className={cn(blockReset, "flex min-w-0 flex-col")}>
          <span id={`${id}-title`} className={cn(blockReset, "font-semibold")}>
            {conflicts.length === 1 ? "1 conflicting change" : `${conflicts.length} conflicting changes`}
          </span>
          <span className={cn(blockReset, "text-xs text-pui-muted-foreground tabular-nums")} aria-live="polite">
            {resolved} of {conflicts.length} resolved
          </span>
        </div>
        <div className={cn(blockReset, "flex gap-2")}>
          <button type="button" onClick={() => chooseAll("mine")} className={cn(controlReset, focusRing, ghost)}>
            Keep all {mineLabel.toLowerCase()}
          </button>
          <button type="button" onClick={() => chooseAll("theirs")} className={cn(controlReset, focusRing, ghost)}>
            Keep all {theirsLabel.toLowerCase()}
          </button>
        </div>
      </div>
      <ul className={cn(listReset, "flex flex-col divide-y divide-pui-border")}>
        {conflicts.map((f) => {
          const choice = choices[f.key];
          return (
            <li key={f.key} data-field={f.key} className={cn(blockReset, "flex flex-col gap-2 px-4 py-3")}>
              <span id={`${id}-f-${f.key}`} className={cn(blockReset, "text-xs font-medium text-pui-muted-foreground")}>
                {f.label}
              </span>
              <div
                role="radiogroup"
                aria-labelledby={`${id}-f-${f.key}`}
                className={cn(blockReset, "grid grid-cols-1 gap-2 sm:grid-cols-2")}
              >
                {(["mine", "theirs"] as const).map((side) => {
                  const checked = choice === side;
                  const tabbable = choice ? checked : side === "mine";
                  return (
                    <button
                      key={side}
                      type="button"
                      role="radio"
                      aria-checked={checked}
                      tabIndex={tabbable ? 0 : -1}
                      data-side={side}
                      onKeyDown={onRadioKey(f.key)}
                      onClick={() => choose(f.key, side)}
                      className={cn(
                        controlReset,
                        focusRing,
                        "relative flex cursor-pointer flex-col items-start gap-1 rounded-pui-md border p-2.5 text-left transition-colors",
                        checked
                          ? "border-pui-primary bg-pui-primary/6"
                          : choice
                            ? "border-pui-border opacity-60 hover:opacity-100"
                            : "border-pui-border hover:border-pui-ring",
                      )}
                    >
                      <span className={cn(blockReset, "flex w-full items-center justify-between gap-2 text-[11px] font-medium tracking-wide text-pui-muted-foreground uppercase")}>
                        {side === "mine" ? mineLabel : theirsLabel}
                        <span
                          aria-hidden="true"
                          className={cn(
                            blockReset,
                            "grid size-4 place-items-center rounded-full border",
                            checked ? "border-pui-primary bg-pui-primary text-pui-primary-foreground" : "border-pui-border",
                          )}
                        >
                          <AnimatePresence initial={false}>
                            {checked ? (
                              <motion.span
                                key="tick"
                                initial={{ scale: reduced ? 1 : 0.4, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={reduced ? { duration: 0 } : springs.snappy}
                                className={cn(blockReset, "grid place-items-center")}
                              >
                                <CheckIcon className="size-3" />
                              </motion.span>
                            ) : null}
                          </AnimatePresence>
                        </span>
                      </span>
                      <span
                        className={cn(
                          blockReset,
                          "w-full break-words text-sm text-pui-foreground",
                          choice && !checked && "line-through decoration-pui-muted-foreground/60",
                        )}
                      >
                        {(side === "mine" ? f.mine : f.theirs) || <em className="text-pui-muted-foreground">Empty</em>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
      {matching.length ? (
        <div className={cn(blockReset, "border-t border-pui-border px-4 py-2")}>
          <button
            type="button"
            aria-expanded={showMatching}
            aria-controls={`${id}-matching`}
            onClick={() => setShowMatching((v) => !v)}
            className={cn(controlReset, focusRing, "inline-flex cursor-pointer items-center gap-1 rounded-pui-sm text-xs text-pui-muted-foreground hover:text-pui-foreground")}
          >
            <ChevronDownIcon aria-hidden="true" className={cn("size-3.5 transition-transform", showMatching && "rotate-180")} />
            {matching.length === 1 ? "1 field matches" : `${matching.length} fields match`}
          </button>
          <AnimatePresence initial={false}>
            {showMatching ? (
              <motion.dl
                key="matching"
                id={`${id}-matching`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out }}
                className={cn(blockReset, "grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 overflow-hidden pt-2 text-xs")}
              >
                {matching.map((f) => (
                  <React.Fragment key={f.key}>
                    <dt className={cn(blockReset, "text-pui-muted-foreground")}>{f.label}</dt>
                    <dd className={cn(blockReset, "break-words")}>{f.mine}</dd>
                  </React.Fragment>
                ))}
              </motion.dl>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}
      <div className={cn(blockReset, "flex items-center justify-end gap-2 border-t border-pui-border bg-pui-muted/40 px-4 py-3")}>
        <button
          type="button"
          disabled={!done}
          onClick={submit}
          className={cn(
            controlReset,
            focusRing,
            "inline-flex h-8 cursor-pointer items-center rounded-pui-md bg-pui-primary px-3 text-xs font-medium text-pui-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          {submitLabel}
        </button>
      </div>
    </div>
  );
});
