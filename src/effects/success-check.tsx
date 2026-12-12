"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { easings, springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type SuccessCheckStatus = "success" | "error" | "warning" | "info" | "loading";
export interface SuccessCheckProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "title"> {
  /** Which result to draw. Changing it replays the animation. Default "success". */
  status?: SuccessCheckStatus;
  /** Icon size in px. Default 64. */
  size?: number;
  /** Announced text. Default per status ("Success", "Error", ...). */
  label?: string;
  /** Short heading under the icon. */
  title?: React.ReactNode;
  /** Supporting line under the title. */
  description?: React.ReactNode;
  /** Small particle burst when the drawing finishes (success only). Default true. */
  burst?: boolean;
  /** Seconds before the drawing starts. Default 0. */
  delay?: number;
  /** Children render under the text, for example a follow-up button. */
  children?: React.ReactNode;
}
const LABELS: Record<SuccessCheckStatus, string> = {
  success: "Success",
  error: "Error",
  warning: "Warning",
  info: "Information",
  loading: "Loading",
};
const TONE: Record<SuccessCheckStatus, string> = {
  success: "var(--pui-success)",
  error: "var(--pui-danger)",
  warning: "var(--pui-warning)",
  info: "var(--pui-info)",
  loading: "var(--pui-primary)",
};
/** Glyph strokes in a 52 x 52 box (drawn after the ring). */
const GLYPHS: Record<Exclude<SuccessCheckStatus, "loading">, readonly string[]> = {
  success: ["M15 27 L23 34 L37 19"],
  error: ["M18 18 L34 34", "M34 18 L18 34"],
  warning: ["M26 15 L26 30", "M26 37 L26 37.5"],
  info: ["M26 24 L26 37", "M26 15.5 L26 16"],
};
const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
  return { x: Math.cos(a), y: Math.sin(a) };
});
/**
 * Result icon that draws itself: a ring, then a check, cross, exclamation or "i", with a small burst
 * on success and a spinning arc while loading. It announces its label through a polite status
 * region, so the animation and the message arrive together.
 */
export const SuccessCheck = React.forwardRef<HTMLDivElement, SuccessCheckProps>(function SuccessCheck(
  { status = "success", size = 64, label, title, description, burst = true, delay = 0, children, className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const px = Math.max(16, Number.isFinite(size) ? size : 64);
  const tone = TONE[status];
  const text = label ?? LABELS[status];
  const draw = (at: number, dur: number) =>
    reduced ? { duration: 0 } : { pathLength: { delay: delay + at, duration: dur, ease: easings.out }, opacity: { delay: delay + at, duration: 0.01 } };
  return (
    <div
      ref={ref}
      data-status={status}
      {...props}
      style={{ ...style, ["--pui-sc-tone" as string]: tone }}
      className={cn(blockReset, "flex flex-col items-center gap-3 text-center", className)}
    >
      <div role="status" aria-live="polite" className={cn(blockReset, "sr-only")}>
        {text}
      </div>
      <div key={status} aria-hidden="true" className={cn(blockReset, "relative grid place-items-center")} style={{ width: px, height: px }}>
        <motion.span
          className={cn(blockReset, "absolute inset-0 rounded-pui-full")}
          style={{ background: "color-mix(in oklab, var(--pui-sc-tone) 14%, transparent)" }}
          initial={reduced ? false : { scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={reduced ? { duration: 0 } : { ...springs.bouncy, delay }}
        />
        {status === "loading" ? (
          <motion.svg
            viewBox="0 0 52 52"
            className={cn(blockReset, "relative size-full")}
            animate={reduced ? undefined : { rotate: 360 }}
            transition={reduced ? undefined : { duration: 1, ease: "linear", repeat: Infinity }}
          >
            <circle cx="26" cy="26" r="20" fill="none" stroke="var(--pui-sc-tone)" strokeOpacity={0.2} strokeWidth={3.5} />
            <path d="M26 6 A20 20 0 0 1 46 26" fill="none" stroke="var(--pui-sc-tone)" strokeWidth={3.5} strokeLinecap="round" />
          </motion.svg>
        ) : (
          <svg viewBox="0 0 52 52" className={cn(blockReset, "relative size-full")} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <motion.circle
              cx="26"
              cy="26"
              r="20"
              stroke="var(--pui-sc-tone)"
              strokeWidth={3.5}
              transform="rotate(-90 26 26)"
              initial={reduced ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={draw(0.05, 0.5)}
            />
            {GLYPHS[status].map((d, i) => (
              <motion.path
                key={d}
                d={d}
                stroke="var(--pui-sc-tone)"
                strokeWidth={4}
                initial={reduced ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={draw(0.45 + i * 0.16, 0.3)}
              />
            ))}
          </svg>
        )}
        {status === "success" && burst && !reduced
          ? SPARKS.map((p, i) => (
              <motion.span
                key={i}
                className={cn(blockReset, "absolute left-1/2 top-1/2 block size-1.5 rounded-pui-full")}
                style={{ background: i % 2 ? "var(--pui-sc-tone)" : "var(--pui-primary)", marginLeft: -3, marginTop: -3 }}
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
                animate={{ x: p.x * px * 0.72, y: p.y * px * 0.72, opacity: [0, 1, 0], scale: [0.4, 1, 0.6] }}
                transition={{ delay: delay + 0.75, duration: 0.6, ease: easings.out }}
              />
            ))
          : null}
      </div>
      {title || description ? (
        <motion.div
          key={`t-${status}`}
          className={cn(blockReset, "flex flex-col gap-1")}
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduced ? { duration: 0 } : { delay: delay + 0.55, duration: 0.3, ease: easings.out }}
        >
          {title ? <p className={cn(blockReset, "text-base font-semibold text-pui-foreground")}>{title}</p> : null}
          {description ? <p className={cn(blockReset, "max-w-xs text-sm text-pui-muted-foreground")}>{description}</p> : null}
        </motion.div>
      ) : null}
      {children}
    </div>
  );
});
