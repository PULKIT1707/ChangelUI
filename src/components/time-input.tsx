"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { fieldClasses, invalidClasses } from "../lib/field-styles";
import { ClockIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface TimeInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** "HH:mm" in 24-hour time, or null while incomplete. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** 12 shows an AM/PM segment. Default 12. */
  hourCycle?: 12 | 24;
  /** Minutes moved per arrow press. Default 5. Typed minutes are kept as typed. */
  minuteStep?: number;
  /** Accessible name of the field. Default "Time". */
  label?: string;
  /** Submits "HH:mm" through a hidden input. */
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
}

type Seg = "h" | "m" | "p";
interface Draft {
  h: number | null; // 0-23
  m: number | null;
  pm: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");

function parse(v: string | null | undefined): Draft | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v ?? "");
  if (!m) return null;
  const h = Number(m[1]);
  const mm = Number(m[2]);
  if (h > 23 || mm > 59) return null;
  return { h, m: mm, pm: h >= 12 };
}

const segClass =
  "inline-block min-w-[2ch] cursor-text rounded-[4px] px-0.5 text-center tabular-nums caret-transparent outline-hidden focus-visible:bg-pui-primary focus-visible:text-pui-primary-foreground";

/**
 * A segmented time field: hours, minutes and AM/PM are spinbuttons you type into or arrow
 * through. Typing "930" fills 9:30 and moves along, A or P sets the period, and the value is a
 * plain 24-hour "HH:mm" string, so it never depends on the browser's native time picker.
 */
export const TimeInput = React.forwardRef<HTMLDivElement, TimeInputProps>(function TimeInput(
  {
    value,
    defaultValue = null,
    onValueChange,
    hourCycle = 12,
    minuteStep = 5,
    label = "Time",
    name,
    disabled = false,
    invalid = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [current, setCurrent] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
    name: "value",
  });
  const [draft, setDraft] = React.useState<Draft>(() => parse(current) ?? { h: null, m: null, pm: false });
  const [bump, setBump] = React.useState<{ seg: Seg; n: number }>({ seg: "h", n: 0 });
  React.useEffect(() => {
    const p = parse(current);
    if (p) setDraft(p);
    else if (current === null) setDraft((d) => (d.h !== null && d.m !== null ? { h: null, m: null, pm: d.pm } : d));
  }, [current]);
  const buffer = React.useRef("");
  const refs = { h: React.useRef<HTMLSpanElement>(null), m: React.useRef<HTMLSpanElement>(null), p: React.useRef<HTMLSpanElement>(null) };
  const order: Seg[] = hourCycle === 12 ? ["h", "m", "p"] : ["h", "m"];

  const apply = (next: Draft, seg: Seg) => {
    setDraft(next);
    setBump((b) => ({ seg, n: b.n + 1 }));
    setCurrent(next.h !== null && next.m !== null ? `${pad(next.h)}:${pad(next.m)}` : null);
  };
  const focusSeg = (s: Seg | undefined) => {
    buffer.current = "";
    if (s) refs[s].current?.focus();
  };
  const displayHour = (h: number) => (hourCycle === 12 ? (h % 12 === 0 ? 12 : h % 12) : h);
  const setHour12 = (h12: number, pm: boolean) => (h12 % 12) + (pm ? 12 : 0);

  const onKey = (seg: Seg) => (e: React.KeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return;
    const idx = order.indexOf(seg);
    const k = e.key;
    if (k === "ArrowLeft" || k === "ArrowRight") {
      e.preventDefault();
      focusSeg(order[idx + (k === "ArrowLeft" ? -1 : 1)]);
      return;
    }
    if (k === "Backspace" || k === "Delete") {
      e.preventDefault();
      buffer.current = "";
      if (seg !== "p") apply({ ...draft, [seg]: null }, seg);
      return;
    }
    if (k === "ArrowUp" || k === "ArrowDown") {
      e.preventDefault();
      buffer.current = "";
      const dir = k === "ArrowUp" ? 1 : -1;
      if (seg === "h") {
        const h = draft.h === null ? (dir > 0 ? 9 : 17) : (draft.h + dir + 24) % 24;
        apply({ ...draft, h, pm: h >= 12 }, "h");
      } else if (seg === "m") {
        const step = Math.max(1, minuteStep);
        const m = draft.m === null ? 0 : dir > 0 ? (Math.floor(draft.m / step) * step + step) % 60 : (Math.ceil(draft.m / step) * step - step + 60) % 60;
        apply({ ...draft, m }, "m");
      } else {
        togglePeriod(!draft.pm);
      }
      return;
    }
    if (seg === "p") {
      const c = k.toLowerCase();
      if (c === "a" || c === "p") {
        e.preventDefault();
        togglePeriod(c === "p");
      }
      return;
    }
    if (/^\d$/.test(k)) {
      e.preventDefault();
      const d = Number(k);
      const buf = buffer.current + k;
      if (seg === "h") {
        const max = hourCycle === 12 ? 12 : 23;
        let buf2 = buf;
        let n = Number(buf2);
        if (buf2.length === 2 && (n > max || (hourCycle === 12 && n === 0))) {
          buf2 = k;
          n = d;
        }
        if (hourCycle === 12 && n === 0) {
          buffer.current = "0";
          return;
        }
        const h24 = hourCycle === 12 ? setHour12(n, draft.pm) : n;
        const complete = buf2.length === 2 || n * 10 > max;
        apply({ ...draft, h: h24, pm: h24 >= 12 }, "h");
        if (complete) focusSeg("m");
        else buffer.current = buf2;
      } else {
        let n = Number(buf);
        if (n > 59) n = d;
        const complete = buf.length === 2 || n > 5;
        apply({ ...draft, m: n }, "m");
        buffer.current = complete ? "" : buf;
        if (complete && hourCycle === 12) focusSeg("p");
      }
    }
  };
  const togglePeriod = (pm: boolean) => {
    const h = draft.h === null ? null : setHour12(displayHour(draft.h), pm);
    apply({ ...draft, h, pm }, "p");
  };

  const hText = draft.h === null ? "--" : hourCycle === 12 ? String(displayHour(draft.h)) : pad(draft.h);
  const mText = draft.m === null ? "--" : pad(draft.m);
  const segProps = (seg: Seg, aria: string, now: number | undefined, min: number, max: number, text: string) => ({
    ref: refs[seg],
    role: "spinbutton" as const,
    tabIndex: disabled ? -1 : 0,
    "aria-label": aria,
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": now,
    "aria-valuetext": now === undefined ? "Empty" : text,
    "aria-disabled": disabled || undefined,
    onKeyDown: onKey(seg),
    onBlur: () => {
      buffer.current = "";
    },
    className: cn(blockReset, segClass, now === undefined && "text-pui-muted-foreground"),
  });
  const pop = (seg: Seg) =>
    reduced || bump.seg !== seg || bump.n === 0 ? {} : { initial: { y: -3, opacity: 0.4 }, animate: { y: 0, opacity: 1 }, transition: springs.snappy };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      {...props}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        blockReset,
        fieldClasses,
        "inline-flex h-9 w-auto items-center gap-2 px-3 text-sm focus-within:border-pui-ring focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]",
        invalid && invalidClasses,
        disabled && "pointer-events-none opacity-50",
        className,
      )}
    >
      <ClockIcon aria-hidden="true" className="size-4 text-pui-muted-foreground" />
      <span className={cn(blockReset, "inline-flex items-center font-medium")}>
        <span {...segProps("h", "Hours", draft.h === null ? undefined : hourCycle === 12 ? displayHour(draft.h) : draft.h, hourCycle === 12 ? 1 : 0, hourCycle === 12 ? 12 : 23, hText)}>
          <motion.span key={bump.seg === "h" ? bump.n : 0} {...pop("h")} className={cn(blockReset, "inline-block")}>
            {hText}
          </motion.span>
        </span>
        <span aria-hidden="true" className={cn(blockReset, "px-px text-pui-muted-foreground")}>
          :
        </span>
        <span {...segProps("m", "Minutes", draft.m ?? undefined, 0, 59, mText)}>
          <motion.span key={bump.seg === "m" ? bump.n : 0} {...pop("m")} className={cn(blockReset, "inline-block")}>
            {mText}
          </motion.span>
        </span>
        {hourCycle === 12 ? (
          <span
            {...segProps("p", "AM/PM", draft.pm ? 1 : 0, 0, 1, draft.pm ? "PM" : "AM")}
            className={cn(blockReset, segClass, "ml-1 min-w-[3ch] text-xs font-semibold")}
          >
            <motion.span key={bump.seg === "p" ? bump.n : 0} {...pop("p")} className={cn(blockReset, "inline-block")}>
              {draft.pm ? "PM" : "AM"}
            </motion.span>
          </span>
        ) : null}
      </span>
      {name ? <input type="hidden" name={name} value={current ?? ""} /> : null}
    </div>
  );
});
