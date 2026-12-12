"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Size, Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface EnvelopeRevealProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. Default false. */
  defaultOpen?: boolean;
  /** Called when the envelope is opened or closed. */
  onOpenChange?: (open: boolean) => void;
  /** Content of the wax seal, e.g. initials or an icon. Default a heart. */
  seal?: React.ReactNode;
  /** Seal color. Default "primary". */
  tone?: Tone;
  /** Default "md". */
  size?: Size;
  /** Accessible name of the open button. Default "Open envelope". */
  openLabel?: string;
  /** Accessible name of the close button. Default "Close envelope". */
  closeLabel?: string;
  /** The letter. Stays in the accessibility tree while the envelope is closed. */
  children?: React.ReactNode;
}

const WIDTH: Record<Size, string> = {
  sm: "w-64 text-xs",
  md: "w-80 text-sm",
  lg: "w-[26rem] text-base",
};
const SEAL: Record<Size, string> = {
  sm: "size-9 text-[0.65rem]",
  md: "size-11 text-xs",
  lg: "size-14 text-sm",
};

/**
 * A CSS-3D envelope for invitations, welcome notes and thank-yous: the flap swings open on click,
 * Enter or Space and the letter slides up out of the pocket. The letter stays readable by screen
 * readers while closed, and tabbing into it opens the envelope so focus never lands on hidden
 * content. Space for the risen letter is reserved up front, so opening never shifts the page.
 * Reduced motion swaps the flip and slide for a short fade.
 */
export const EnvelopeReveal = React.forwardRef<HTMLDivElement, EnvelopeRevealProps>(function EnvelopeReveal(
  {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    seal,
    tone = "primary",
    size = "md",
    openLabel = "Open envelope",
    closeLabel = "Close envelope",
    className,
    children,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: "open" });
  const letterId = `${React.useId()}-letter`;
  const flip = reduced ? { duration: durations.base } : { duration: 0.5, ease: easings.inOut };

  return (
    <div ref={ref} data-state={open ? "open" : "closed"} {...props} className={cn(blockReset, "relative pt-[39%]", WIDTH[size], className)}>
      <div className={cn(blockReset, "relative aspect-[8/5] w-full [perspective:1200px]")}>
        {/* Back of the envelope. */}
        <div aria-hidden="true" className={cn(blockReset, "absolute inset-0 rounded-pui-lg border border-pui-border bg-pui-muted shadow-pui-lg")} />
        {/* The letter. */}
        <motion.div
          id={letterId}
          initial={false}
          animate={{ y: open ? "-68%" : "0%", opacity: reduced && !open ? 0 : 1 }}
          transition={open ? { ...flip, delay: reduced ? 0 : 0.32, duration: reduced ? durations.base : 0.55, ease: easings.out } : { ...flip, duration: reduced ? durations.base : 0.4 }}
          onFocus={() => {
            if (!open) setOpen(true);
          }}
          className={cn(
            blockReset,
            "absolute top-[4%] right-[5%] left-[5%] z-10 h-[92%] overflow-hidden rounded-pui-md border border-pui-border bg-pui-surface p-[6%] text-pui-foreground shadow-pui-sm",
          )}
        >
          {children}
        </motion.div>
        {/* Front pocket: two side triangles and the bottom fold, clipped from one panel. */}
        <div aria-hidden="true" className={cn(blockReset, "pointer-events-none absolute inset-0 z-20 [filter:drop-shadow(0_-1px_0_var(--pui-border))]")}>
          <div
            className={cn(blockReset, "absolute inset-0 rounded-b-pui-lg bg-pui-surface [clip-path:polygon(0_0,50%_56%,100%_0,100%_100%,0_100%)]")}
          />
          <div
            className={cn(
              blockReset,
              "absolute inset-0 rounded-b-pui-lg bg-linear-to-t from-pui-muted/80 to-transparent [clip-path:polygon(0_100%,50%_48%,100%_100%)]",
            )}
          />
        </div>
        {/* Flap, hinged at the top edge. Drops behind the letter once it has swung past vertical. */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={reduced ? { opacity: open ? 0 : 1, zIndex: open ? 0 : 30 } : { rotateX: open ? 180 : 0, zIndex: open ? 0 : 30 }}
          transition={{
            ...flip,
            delay: open ? 0 : reduced ? 0 : 0.3,
            zIndex: { duration: 0, delay: open ? 0.25 : reduced ? 0 : 0.3 },
          }}
          style={{ transformOrigin: "top", transformStyle: "preserve-3d" }}
          className={cn(blockReset, "pointer-events-none absolute inset-x-0 top-0 h-[58%]")}
        >
          <div
            className={cn(
              blockReset,
              "absolute inset-0 rounded-t-pui-lg bg-linear-to-b from-pui-muted to-pui-surface [clip-path:polygon(0_0,100%_0,50%_100%)] [filter:drop-shadow(0_1px_0_var(--pui-border))]",
            )}
          />
          <span
            className={cn(
              blockReset,
              toneClasses[tone],
              SEAL[size],
              "absolute top-full left-1/2 flex -translate-x-1/2 -translate-y-[70%] items-center justify-center rounded-full bg-(--pui-tone) font-bold tracking-wide text-(--pui-tone-fg) shadow-[inset_0_-3px_0_color-mix(in_oklab,var(--pui-foreground)_18%,transparent),var(--pui-shadow-md)] [backface-visibility:hidden]",
            )}
          >
            {seal ?? (
              <svg viewBox="0 0 24 24" className={cn(blockReset, "size-1/2")} fill="currentColor" aria-hidden="true" focusable="false">
                <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z" />
              </svg>
            )}
          </span>
        </motion.div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={letterId}
          aria-label={open ? closeLabel : openLabel}
          onClick={() => setOpen(!open)}
          className={cn(
            controlReset,
            focusRing,
            "absolute inset-x-0 bottom-0 z-40 cursor-pointer rounded-pui-lg",
            open ? "h-[56%]" : "h-full",
          )}
        />
      </div>
    </div>
  );
});
