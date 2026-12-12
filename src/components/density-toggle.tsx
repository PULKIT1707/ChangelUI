"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type Density = "compact" | "default" | "comfortable";

export interface DensityToggleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: Density;
  /** Default "default". */
  defaultValue?: Density;
  onValueChange?: (value: Density) => void;
  /** Accessible name of the group. Default "Row density". */
  label?: string;
  /** Option labels. */
  labels?: Partial<Record<Density, string>>;
  /** Hide the text labels and show only the previews (each keeps its accessible name). Default false. */
  iconOnly?: boolean;
  disabled?: boolean;
}

const ORDER: Density[] = ["compact", "default", "comfortable"];
const DEFAULT_LABELS: Record<Density, string> = { compact: "Compact", default: "Default", comfortable: "Comfortable" };
/** Row gap and bar height of each mini preview, in px. */
const PREVIEW: Record<Density, { gap: number; rows: number }> = {
  compact: { gap: 1.5, rows: 4 },
  default: { gap: 3, rows: 3 },
  comfortable: { gap: 5, rows: 2 },
};

function MiniRows({ density, active }: { density: Density; active: boolean }) {
  const { gap, rows } = PREVIEW[density];
  return (
    <span
      aria-hidden="true"
      data-pui-density-preview=""
      className={cn(
        blockReset,
        "flex h-5 w-7 shrink-0 flex-col justify-center overflow-hidden rounded-[3px] border px-[3px] transition-colors",
        active ? "border-pui-primary/50 bg-pui-primary/10" : "border-pui-border bg-pui-background",
      )}
      style={{ gap }}
    >
      {Array.from({ length: rows }, (_, i) => (
        <span
          key={i}
          className={cn(blockReset, "block h-[2px] shrink-0 rounded-full", active ? "bg-pui-primary" : "bg-pui-muted-foreground/60")}
          style={{ width: i % 2 ? "70%" : "100%" }}
        />
      ))}
    </span>
  );
}

/**
 * Table density choice that shows what each option looks like: a radio group of compact, default
 * and comfortable, each with a mini row preview, and a sliding selection pill.
 */
export const DensityToggle = React.forwardRef<HTMLDivElement, DensityToggleProps>(function DensityToggle(
  { value: valueProp, defaultValue = "default", onValueChange, label = "Row density", labels, iconOnly = false, disabled = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const layoutId = `pui-density-${React.useId()}`;
  const [value, setValue] = useControllableState<Density>({ value: valueProp, defaultValue, onChange: onValueChange, name: "DensityToggle" });
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const names = { ...DEFAULT_LABELS, ...labels };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % ORDER.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + ORDER.length) % ORDER.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = ORDER.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const d = ORDER[next];
    if (!d) return;
    setValue(d);
    refs.current[next]?.focus();
  };

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      {...props}
      data-value={value}
      className={cn(
        blockReset,
        "inline-flex items-center gap-0.5 rounded-pui-md border border-pui-border bg-pui-muted/60 p-0.5 text-xs",
        disabled && "pointer-events-none opacity-50",
        className,
      )}
    >
      {ORDER.map((d, i) => {
        const active = d === value;
        return (
          <button
            key={d}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={iconOnly ? names[d] : undefined}
            title={iconOnly ? names[d] : undefined}
            tabIndex={active ? 0 : -1}
            disabled={disabled}
            data-state={active ? "on" : "off"}
            onClick={() => setValue(d)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              controlReset,
              focusRing,
              "relative inline-flex h-8 cursor-pointer items-center gap-2 rounded-[calc(var(--pui-radius-md)-2px)] font-medium transition-colors",
              iconOnly ? "px-2" : "pl-1.5 pr-2.5",
              active ? "text-pui-foreground" : "text-pui-muted-foreground hover:text-pui-foreground",
            )}
          >
            {active ? (
              <motion.span
                layoutId={reduced ? undefined : layoutId}
                aria-hidden="true"
                transition={springs.snappy}
                className={cn(blockReset, "absolute inset-0 rounded-[inherit] bg-pui-background shadow-sm ring-1 ring-pui-border")}
              />
            ) : null}
            <span className={cn(blockReset, "relative inline-flex items-center gap-2")}>
              <MiniRows density={d} active={active} />
              {iconOnly ? null : names[d]}
            </span>
          </button>
        );
      })}
    </div>
  );
});
