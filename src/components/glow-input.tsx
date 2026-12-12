"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings } from "../lib/motion";
import { blockReset, controlReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface GlowInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  /** Content before the field, e.g. a search icon. Decorative unless you label it. */
  leading?: React.ReactNode;
  /** Content after the field, e.g. a keyboard hint or a submit button. */
  trailing?: React.ReactNode;
  /** Called with the current value when Enter is pressed; the glow pulses once. */
  onSubmitValue?: (value: string) => void;
  /** Marks the field invalid: the ring turns to the danger color and aria-invalid is set. */
  invalid?: boolean;
  /** Seconds per glow rotation while focused. Default 4. */
  speed?: number;
  /** Default "md". */
  size?: "md" | "lg";
  /** Class for the outer wrapper (the input itself takes `className`). */
  wrapperClassName?: string;
}

const sizes = {
  md: "h-10 gap-2 px-3 text-sm",
  lg: "h-14 gap-3 px-4 text-base",
} as const;

/**
 * A large search or prompt field whose border turns into a slow conic glow while focused, so the
 * active field is easy to spot, and pulses once when Enter submits it. The glow is drawn from
 * theme tokens, and under reduced motion it becomes a still ring.
 */
export const GlowInput = React.forwardRef<HTMLInputElement, GlowInputProps>(function GlowInput(
  {
    leading,
    trailing,
    onSubmitValue,
    invalid = false,
    speed = 4,
    size = "md",
    wrapperClassName,
    className,
    onFocus,
    onBlur,
    onKeyDown,
    disabled,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLInputElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const reduced = usePrefersReducedMotion();
  const [focused, setFocused] = React.useState(false);
  const [pulse, setPulse] = React.useState(0);
  const tone = invalid ? "var(--pui-danger)" : "var(--pui-primary)";
  const accent = invalid ? "var(--pui-warning)" : "var(--pui-info)";

  return (
    <div
      data-state={focused ? "focused" : "idle"}
      data-invalid={invalid || undefined}
      className={cn(
        blockReset,
        "relative isolate rounded-pui-lg p-px",
        disabled ? "opacity-50" : null,
        wrapperClassName,
      )}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget || !(e.target as HTMLElement).closest("button,a,input")) {
          e.preventDefault();
          localRef.current?.focus();
        }
      }}
    >
      {/* Resting border. */}
      <span
        aria-hidden="true"
        className={cn(
          blockReset,
          "absolute inset-0 -z-10 rounded-[inherit]",
          invalid ? "bg-pui-danger/60" : "bg-pui-border",
        )}
      />
      {/* Glow ring: a rotating conic gradient clipped to the 1px border box. */}
      <span aria-hidden="true" className={cn(blockReset, "absolute inset-0 -z-10 overflow-hidden rounded-[inherit]")}>
        <motion.span
          className={cn(blockReset, "absolute left-1/2 top-1/2 block aspect-square w-[max(200%,24rem)]")}
          style={{
            x: "-50%",
            y: "-50%",
            background: `conic-gradient(from 0deg, transparent 0deg, ${tone} 70deg, ${accent} 140deg, transparent 210deg, ${tone} 290deg, transparent 360deg)`,
          }}
          initial={false}
          animate={{ opacity: focused ? 1 : 0, rotate: focused && !reduced ? 360 : 0 }}
          transition={{
            opacity: { duration: 0.3, ease: easings.out },
            rotate: focused && !reduced ? { duration: Math.max(1, speed), repeat: Infinity, ease: "linear" } : { duration: 0 },
          }}
        />
      </span>
      {/* Soft outer halo while focused. */}
      <motion.span
        aria-hidden="true"
        className={cn(blockReset, "pointer-events-none absolute -inset-1 -z-20 rounded-[inherit] blur-md")}
        style={{ background: `color-mix(in oklab, ${tone} 35%, transparent)` }}
        initial={false}
        animate={{ opacity: focused ? 0.7 : 0 }}
        transition={{ duration: 0.3, ease: easings.out }}
      />
      <AnimatePresence>
        {pulse > 0 && !reduced ? (
          <motion.span
            key={pulse}
            aria-hidden="true"
            className={cn(blockReset, "pointer-events-none absolute inset-0 rounded-[inherit] border-2")}
            style={{ borderColor: tone }}
            initial={{ opacity: 0.8, scale: 1 }}
            animate={{ opacity: 0, scale: 1.06 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: easings.out }}
            onAnimationComplete={() => setPulse((p) => (p === pulse ? 0 : p))}
          />
        ) : null}
      </AnimatePresence>
      <div
        className={cn(
          blockReset,
          "flex items-center rounded-[calc(var(--pui-radius-lg)-1px)] bg-pui-background text-pui-foreground",
          sizes[size],
        )}
      >
        {leading ? <span className={cn(blockReset, "flex shrink-0 items-center text-pui-muted-foreground")}>{leading}</span> : null}
        <input
          ref={mergedRef}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          {...props}
          onFocus={(e) => {
            onFocus?.(e);
            setFocused(true);
          }}
          onBlur={(e) => {
            onBlur?.(e);
            setFocused(false);
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.defaultPrevented || e.key !== "Enter" || e.nativeEvent.isComposing) return;
            if (onSubmitValue) {
              e.preventDefault();
              onSubmitValue(e.currentTarget.value);
            }
            setPulse((p) => p + 1);
          }}
          className={cn(
            controlReset,
            "h-full min-w-0 flex-1 text-pui-foreground outline-hidden placeholder:text-pui-muted-foreground disabled:cursor-not-allowed",
            className,
          )}
        />
        {trailing ? <span className={cn(blockReset, "flex shrink-0 items-center gap-1.5 text-pui-muted-foreground")}>{trailing}</span> : null}
      </div>
    </div>
  );
});
