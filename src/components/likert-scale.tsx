"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface LikertStatement {
  id: string;
  label: React.ReactNode;
}

export interface LikertScaleProps
  extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "defaultValue" | "onChange"> {
  /** The question shown as the legend. */
  legend: React.ReactNode;
  /** One row per statement. */
  statements: LikertStatement[];
  /** Answer labels, from the most negative to the most positive. Default a 5-point agree scale. */
  options?: string[];
  /** Answers by statement id, as the option index. */
  value?: Record<string, number>;
  defaultValue?: Record<string, number>;
  onValueChange?: (value: Record<string, number>) => void;
  /** Shows "3 of 5 answered" with a bar. Default true. */
  showProgress?: boolean;
  /** Marks every row as required. */
  required?: boolean;
  /** Form field name prefix; each row submits `${name}.${id}`. Default: an auto id. */
  name?: string;
}

const defaultOptions = ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"];

/**
 * The survey grid of statements against an agree/disagree scale. Each row is a native radio group
 * (arrow keys move within it), the scale labels head the columns on wide layouts and move under each
 * choice on narrow ones, answered rows get a check, and a progress line shows what is left.
 */
export const LikertScale = React.forwardRef<HTMLFieldSetElement, LikertScaleProps>(function LikertScale(
  {
    legend,
    statements,
    options = defaultOptions,
    value,
    defaultValue = {},
    onValueChange,
    showProgress = true,
    required = false,
    name,
    disabled,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const autoId = React.useId();
  const groupName = name ?? autoId;
  const [answers, setAnswers] = useControllableState<Record<string, number>>({
    value,
    defaultValue,
    onChange: onValueChange,
    name: "LikertScale",
  });
  const answered = statements.filter((s) => answers[s.id] !== undefined).length;
  const columns = `minmax(12rem, 1.6fr) repeat(${options.length}, minmax(0, 1fr))`;

  return (
    <fieldset
      ref={ref}
      disabled={disabled}
      {...props}
      className={cn(
        blockReset,
        "@container min-w-0 rounded-pui-xl border border-pui-border bg-pui-surface p-0 text-pui-foreground",
        className,
      )}
    >
      <legend className={cn(blockReset, "sr-only")}>{legend}</legend>
      <div
        aria-hidden="true"
        className={cn(blockReset, "flex flex-wrap items-center justify-between gap-2 border-b border-pui-border px-4 py-3")}
      >
        <p className={cn(blockReset, "text-sm font-semibold")}>{legend}</p>
        {showProgress ? (
          <div className={cn(blockReset, "flex items-center gap-2 text-xs text-pui-muted-foreground")}>
            <span className={cn(blockReset, "tabular-nums")}>
              {answered} of {statements.length} answered
            </span>
            <span className={cn(blockReset, "h-1.5 w-20 overflow-hidden rounded-pui-full bg-pui-muted")}>
              <motion.span
                className={cn(blockReset, "block h-full rounded-pui-full bg-pui-primary")}
                initial={false}
                animate={{ width: `${statements.length ? (answered / statements.length) * 100 : 0}%` }}
                transition={reduced ? { duration: 0 } : springs.smooth}
              />
            </span>
          </div>
        ) : null}
      </div>
      {showProgress ? (
        <p aria-live="polite" className={cn(blockReset, "sr-only")}>
          {answered} of {statements.length} answered
        </p>
      ) : null}
      <div
        aria-hidden="true"
        style={{ gridTemplateColumns: columns }}
        className={cn(blockReset, "hidden gap-2 px-4 pt-3 @xl:grid")}
      >
        <span className={blockReset} />
        {options.map((option) => (
          <span key={option} className={cn(blockReset, "text-center text-[11px] leading-tight text-pui-muted-foreground")}>
            {option}
          </span>
        ))}
      </div>
      <div className={cn(blockReset, "flex flex-col p-2")}>
        {statements.map((statement, row) => {
          const labelId = `${autoId}-s${row}`;
          const current = answers[statement.id];
          const done = current !== undefined;
          return (
            <div
              key={statement.id}
              role="radiogroup"
              aria-labelledby={labelId}
              aria-required={required || undefined}
              style={{ ["--likert-cols" as string]: columns }}
              className={cn(
                blockReset,
                "grid items-center gap-x-2 gap-y-2 rounded-pui-lg px-2 py-2.5 transition-colors @xl:[grid-template-columns:var(--likert-cols)]",
                row % 2 === 1 && "bg-pui-muted/40",
              )}
            >
              <div id={labelId} className={cn(blockReset, "flex items-start gap-2 text-sm")}>
                <span
                  aria-hidden="true"
                  className={cn(
                    blockReset,
                    "mt-0.5 grid size-4 shrink-0 place-items-center rounded-pui-full border",
                    done ? "border-pui-success bg-pui-success text-pui-success-foreground" : "border-pui-border",
                  )}
                >
                  <AnimatePresence initial={false}>
                    {done ? (
                      <motion.span
                        key="check"
                        initial={reduced ? false : { scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={springs.bouncy}
                        className={cn(blockReset, "grid place-items-center")}
                      >
                        <CheckIcon className="size-2.5" strokeWidth={3} />
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </span>
                <span className={blockReset}>{statement.label}</span>
              </div>
              <div
                style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
                className={cn(blockReset, "grid gap-1 @xl:contents")}
              >
                {options.map((option, index) => {
                  const checked = current === index;
                  return (
                    <label
                      key={option}
                      className={cn(
                        blockReset,
                        "group/opt flex cursor-pointer flex-col items-center gap-1 rounded-pui-md py-1 has-disabled:cursor-not-allowed",
                      )}
                    >
                      <input
                        type="radio"
                        name={`${groupName}.${statement.id}`}
                        value={index}
                        checked={checked}
                        required={required}
                        onChange={() => setAnswers({ ...answers, [statement.id]: index })}
                        className={cn(
                          controlReset,
                          "peer size-5 cursor-pointer appearance-none rounded-pui-full border-2 border-pui-input bg-pui-surface transition-[border-color,box-shadow,background-color] duration-(--pui-duration-fast)",
                          "checked:border-pui-primary checked:bg-pui-primary checked:shadow-[inset_0_0_0_3px_var(--pui-surface)]",
                          "hover:border-pui-primary/70 outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-pui-ring disabled:cursor-not-allowed disabled:opacity-50",
                          "shrink-0",
                        )}
                      />
                      <span
                        className={cn(
                          blockReset,
                          "text-center text-[10px] leading-tight text-pui-muted-foreground peer-checked:font-medium peer-checked:text-pui-foreground @xl:sr-only",
                        )}
                      >
                        {option}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
});
