"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface FolderPreviewProps extends Omit<MotionSafeHTMLProps<HTMLButtonElement>, "children" | "color"> {
  /** Folder name; also the button's accessible name. */
  label: string;
  /** Secondary line, for example "12 files". */
  meta?: React.ReactNode;
  /** Up to 3 preview sheets that rise out of the folder. Decorative: put key details in label or meta. */
  items?: React.ReactNode[];
  /** Force the peek open (true) or closed (false). Default undefined: opens on hover and focus. */
  open?: boolean;
  /** Folder color. Default var(--pui-primary). */
  color?: string;
  /** Folder width in px. Default 200. */
  width?: number;
}
/**
 * A folder card that opens when you hover or focus it: the front flap tips forward in 3D and the
 * first files fan out, so people can see what is inside a project, collection or shared drive
 * before they open it. A real button; reduced motion shows the peek without movement.
 */
export const FolderPreview = React.forwardRef<HTMLButtonElement, FolderPreviewProps>(function FolderPreview(
  { label, meta, items = [], open, color = "var(--pui-primary)", width = 200, className, style, onPointerEnter, onPointerLeave, onFocus, onBlur, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [hover, setHover] = React.useState(false);
  const peek = open ?? hover;
  const sheets = items.slice(0, 3);
  const height = Math.round(width * 0.72);
  const t = reduced ? { duration: 0 } : springs.smooth;
  return (
    <button
      ref={ref}
      type="button"
      data-state={peek ? "open" : "closed"}
      {...props}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (e.pointerType !== "touch") setHover(true);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setHover(false);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        setHover(true);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        setHover(false);
      }}
      style={{ width, ...style }}
      className={cn(controlReset, focusRing, "group/folder inline-flex cursor-pointer flex-col items-center gap-3 rounded-pui-lg p-2 text-left", className)}
    >
      <span aria-hidden="true" className={cn(blockReset, "relative block [perspective:700px]")} style={{ width: "100%", height }}>
        <span
          className={cn(blockReset, "absolute inset-x-0 bottom-0 block rounded-pui-lg brightness-[0.82]")}
          style={{ top: "8%", backgroundColor: color }}
        />
        <span
          className={cn(blockReset, "absolute left-0 top-0 block h-[14%] w-[42%] rounded-t-pui-lg brightness-[0.82]")}
          style={{ backgroundColor: color }}
        />
        {sheets.map((node, i) => {
          const mid = (sheets.length - 1) / 2;
          const offset = i - mid;
          return (
            <motion.span
              key={i}
              initial={false}
              animate={
                peek
                  ? { y: -height * 0.36 - (mid - Math.abs(offset)) * 8, x: offset * width * 0.16, rotate: offset * (reduced ? 4 : 8) }
                  : { y: 0, x: 0, rotate: offset * 2 }
              }
              transition={reduced ? { duration: 0 } : { ...springs.bouncy, delay: peek ? i * 0.04 : 0 }}
              className={cn(
                blockReset,
                "absolute bottom-[10%] left-[14%] block h-[72%] w-[72%] overflow-hidden rounded-pui-md border border-pui-border bg-pui-surface p-2.5 text-[11px] leading-snug text-pui-muted-foreground shadow-pui-md",
              )}
            >
              {node}
            </motion.span>
          );
        })}
        <motion.span
          initial={false}
          animate={peek && !reduced ? { rotateX: -32, y: 2 } : { rotateX: 0, y: 0 }}
          transition={t}
          className={cn(blockReset, "absolute inset-x-0 bottom-0 block h-[66%] overflow-hidden rounded-pui-lg shadow-pui-lg")}
          style={{ backgroundColor: color, transformOrigin: "50% 100%" }}
        >
          <span className={cn(blockReset, "absolute inset-0 block bg-linear-to-b from-pui-background/25 to-transparent")} />
          <span className={cn(blockReset, "absolute inset-x-[12%] top-[18%] block h-px bg-pui-background/35")} />
        </motion.span>
      </span>
      <span className={cn(blockReset, "flex w-full flex-col items-start px-1")}>
        <span className={cn(blockReset, "truncate text-sm font-semibold text-pui-foreground")}>{label}</span>
        {meta ? <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{meta}</span> : null}
      </span>
    </button>
  );
});
