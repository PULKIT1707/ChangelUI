"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { fieldClasses, invalidClasses } from "../lib/field-styles";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface UnitDefinition {
  /** Stable id, e.g. "cm". */
  id: string;
  /** Shown on the unit switch, e.g. "cm" or "°F". */
  label: string;
  /** Spoken name, e.g. "centimeters". Default: label. */
  name?: string;
  /** Converts a value in this unit to the base unit (the first unit in the list). */
  toBase: (value: number) => number;
  /** Converts a base-unit value to this unit. */
  fromBase: (value: number) => number;
}

const linear = (id: string, label: string, name: string, factor: number): UnitDefinition => ({
  id,
  label,
  name,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

/** Ready-made unit lists. The first unit of each list is the base unit for `value`. */
export const unitPresets = {
  length: [linear("cm", "cm", "centimeters", 1), linear("in", "in", "inches", 2.54), linear("ft", "ft", "feet", 30.48)],
  weight: [linear("kg", "kg", "kilograms", 1), linear("lb", "lb", "pounds", 0.45359237)],
  temperature: [
    { id: "c", label: "°C", name: "degrees Celsius", toBase: (v: number) => v, fromBase: (v: number) => v },
    {
      id: "f",
      label: "°F",
      name: "degrees Fahrenheit",
      toBase: (v: number) => ((v - 32) * 5) / 9,
      fromBase: (v: number) => (v * 9) / 5 + 32,
    },
  ],
  distance: [linear("km", "km", "kilometers", 1), linear("mi", "mi", "miles", 1.609344)],
} satisfies Record<string, UnitDefinition[]>;

export interface UnitInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "value" | "defaultValue" | "onChange" | "type"> {
  /** The units to switch between. The first is the base unit. Default unitPresets.length. */
  units?: readonly UnitDefinition[];
  /** Value in the base unit; null when empty. */
  value?: number | null;
  defaultValue?: number | null;
  /** Called with the value in the base unit (null when empty or not a number). */
  onValueChange?: (value: number | null) => void;
  /** Id of the unit being typed in. Default: the first unit. */
  unit?: string;
  defaultUnit?: string;
  onUnitChange?: (unit: string) => void;
  /** Decimal places kept when converting. Default 2. */
  precision?: number;
  /** Shows the value in the next unit under the field ("= 70.87 in"). Default true. */
  showConversion?: boolean;
  invalid?: boolean;
  /** Default "md". */
  size?: "sm" | "md" | "lg";
  /** Classes for the outer wrapper. `className` goes to the native input. */
  wrapperClassName?: string;
}

const heights = { sm: "h-8 text-xs", md: "h-9 text-sm", lg: "h-11 text-base" } as const;
const segment = { sm: "h-6 px-2 text-[11px]", md: "h-7 px-2.5 text-xs", lg: "h-8 px-3 text-sm" } as const;

function round(value: number, precision: number) {
  const f = 10 ** precision;
  return Math.round(value * f) / f;
}

function format(base: number | null, unit: UnitDefinition, precision: number) {
  if (base === null || !Number.isFinite(base)) return "";
  return String(round(unit.fromBase(base), precision));
}

function parse(text: string): number | null {
  const cleaned = text.trim().replace(",", ".");
  if (cleaned === "" || cleaned === "-" || cleaned === ".") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/**
 * A number field with a unit switch (cm / in / ft, kg / lb, °C / °F). Switching the unit converts
 * what is typed instead of clearing it, the value you get back is always in one base unit, and a
 * hint shows the same amount in the other unit so people can check it at a glance.
 */
export const UnitInput = React.forwardRef<HTMLInputElement, UnitInputProps>(function UnitInput(
  {
    units = unitPresets.length,
    value,
    defaultValue = null,
    onValueChange,
    unit,
    defaultUnit,
    onUnitChange,
    precision = 2,
    showConversion = true,
    invalid = false,
    size = "md",
    wrapperClassName,
    className,
    disabled,
    id,
    "aria-label": ariaLabel,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const autoId = React.useId();
  const inputId = id ?? `${autoId}-input`;
  const hintId = `${autoId}-hint`;
  const [base, setBase] = useControllableState<number | null>({
    value,
    defaultValue,
    onChange: onValueChange,
    name: "UnitInput",
  });
  const [unitId, setUnitId] = useControllableState<string>({
    value: unit,
    defaultValue: defaultUnit ?? units[0]?.id ?? "",
    onChange: onUnitChange,
    name: "UnitInput unit",
  });
  const current = units.find((u) => u.id === unitId) ?? units[0];
  const [draft, setDraft] = React.useState(() => (current ? format(base, current, precision) : ""));
  const [synced, setSynced] = React.useState({ base, unitId });

  // Re-format the draft when the value or unit changes from outside the text field.
  if (current && (synced.base !== base || synced.unitId !== unitId)) {
    const typed = parse(draft);
    const typedBase = typed === null ? null : current.toBase(typed);
    const sameValue = typedBase === base || (typedBase !== null && base !== null && Math.abs(typedBase - base) < 1e-9);
    if (synced.unitId !== unitId || !sameValue) setDraft(format(base, current, precision));
    setSynced({ base, unitId });
  }

  if (!current) return null;
  const other = units.length > 1 ? units[(units.indexOf(current) + 1) % units.length] : undefined;
  const conversion =
    showConversion && other && base !== null ? `= ${format(base, other, precision)} ${other.label}` : null;

  return (
    <div className={cn(blockReset, "flex w-full flex-col gap-1", wrapperClassName)}>
      <div
        className={cn(
          blockReset,
          fieldClasses,
          "flex items-center gap-1 pe-1 focus-within:border-pui-ring focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]",
          heights[size],
          invalid && invalidClasses,
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <input
          ref={ref}
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          disabled={disabled}
          value={draft}
          aria-label={ariaLabel ? `${ariaLabel}, ${current.name ?? current.label}` : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={cn(props["aria-describedby"], conversion ? hintId : null) || undefined}
          onChange={(event) => {
            const text = event.currentTarget.value;
            setDraft(text);
            const n = parse(text);
            const nextBase = n === null ? null : current.toBase(n);
            setSynced({ base: nextBase, unitId });
            setBase(nextBase);
          }}
          {...props}
          className={cn(
            controlReset,
            "h-full min-w-0 flex-1 bg-transparent ps-3 tabular-nums text-pui-foreground outline-hidden placeholder:text-pui-muted-foreground",
            className,
          )}
        />
        <div
          role="radiogroup"
          aria-label="Unit"
          className={cn(blockReset, "relative flex shrink-0 items-center rounded-pui-md bg-pui-muted p-0.5")}
        >
          {units.map((u) => {
            const on = u.id === current.id;
            return (
              <button
                key={u.id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={u.name ?? u.label}
                disabled={disabled}
                tabIndex={on ? 0 : -1}
                onClick={() => setUnitId(u.id)}
                onKeyDown={(event) => {
                  const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
                  if (!step) return;
                  event.preventDefault();
                  const next = units[(units.indexOf(u) + step + units.length) % units.length];
                  if (!next) return;
                  setUnitId(next.id);
                  const group = event.currentTarget.parentElement;
                  requestAnimationFrame(() =>
                    group?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus(),
                  );
                }}
                className={cn(
                  controlReset,
                  focusRing,
                  "relative cursor-pointer rounded-[calc(var(--pui-radius-md)-2px)] font-medium transition-colors",
                  segment[size],
                  on ? "text-pui-foreground" : "text-pui-muted-foreground hover:text-pui-foreground",
                )}
              >
                {on ? (
                  <motion.span
                    layoutId={reduced ? undefined : `${autoId}-thumb`}
                    transition={springs.snappy}
                    aria-hidden="true"
                    className={cn(
                      blockReset,
                      "absolute inset-0 rounded-[inherit] bg-pui-surface shadow-[var(--pui-shadow-xs)]",
                    )}
                  />
                ) : null}
                <span className={cn(blockReset, "relative")}>{u.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      {conversion ? (
        <p id={hintId} className={cn(blockReset, "px-1 text-xs tabular-nums text-pui-muted-foreground")}>
          {conversion}
        </p>
      ) : null}
    </div>
  );
});
