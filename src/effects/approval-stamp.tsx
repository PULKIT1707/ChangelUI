"use client";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { djb2, toIdPart } from "../lib/ids";
import { durations, easings } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Size, Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type ApprovalStampPlacement = "center" | "top-right" | "bottom-right" | "top-left" | "bottom-left";

export interface ApprovalStampProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Show the stamp. Turning it on plays the slam. Default true. */
  stamped?: boolean;
  /** Stamp text. Default "Approved". */
  label?: string;
  /** Small second line, e.g. a date or a name. */
  sublabel?: string;
  /** Ink color. Default "success". */
  tone?: Tone;
  /** Default "md". */
  size?: Size;
  /** Tilt in degrees. Default: a stable -12 to +4 tilt derived from the label. */
  rotate?: number;
  /** Where the stamp lands over `children`. Default "center". */
  placement?: ApprovalStampPlacement;
  /** Called after the stamp lands. */
  onStamped?: () => void;
  /** Text announced to screen readers when the stamp lands. Default `${label}` plus the sublabel. */
  announcement?: string;
}

const SIZE: Record<Size, string> = {
  sm: "px-2.5 py-1 text-sm border-[3px] gap-0",
  md: "px-4 py-1.5 text-2xl border-4 gap-0.5",
  lg: "px-6 py-2.5 text-4xl border-[6px] gap-1",
};
const PLACEMENT: Record<ApprovalStampPlacement, string> = {
  center: "inset-0 items-center justify-center",
  "top-right": "top-3 right-3 items-start justify-end",
  "bottom-right": "right-3 bottom-3 items-end justify-end",
  "top-left": "top-3 left-3 items-start justify-start",
  "bottom-left": "bottom-3 left-3 items-end justify-start",
};

/**
 * A rubber stamp that slams onto a document when its state changes (Approved, Paid, Void,
 * Shipped), so a status update has a physical, unmistakable moment without a modal. Ink is rough
 * at the edges (an SVG noise filter), the tilt is stable per label, the document gives a tiny
 * thud, and the new state is announced through a polite live region. Reduced motion fades the
 * stamp in place. Use it alone or wrap the document it lands on.
 */
export const ApprovalStamp = React.forwardRef<HTMLDivElement, ApprovalStampProps>(function ApprovalStamp(
  {
    stamped = true,
    label = "Approved",
    sublabel,
    tone = "success",
    size = "md",
    rotate,
    placement = "center",
    onStamped,
    announcement,
    className,
    children,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const uid = toIdPart(React.useId());
  const ink = `${uid}-ink`;
  const tilt = rotate ?? -12 + (djb2(label) % 17);
  const thud = useAnimationControls();
  const mounted = React.useRef(false);
  // Until mount the stamp renders already in place (SSR and first paint); later stamps slam.
  const [armed, setArmed] = React.useState(false);
  const [message, setMessage] = React.useState("");
  React.useEffect(() => setArmed(true), []);
  React.useEffect(() => {
    // The first render shows the current state silently; only later changes are announced.
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (stamped) setMessage(announcement ?? [label, sublabel].filter(Boolean).join(", "));
    else setMessage("");
  }, [stamped, label, sublabel, announcement]);
  const hasDoc = children != null;
  const stamp = (
    <AnimatePresence>
      {stamped ? (
        <motion.div
          key={label}
          aria-hidden="true"
          data-stamp=""
          initial={reduced || !armed ? { opacity: reduced ? 0 : 1, scale: 1, rotate: tilt } : { opacity: 0, scale: 2.4, rotate: tilt + 14, y: -18 }}
          animate={{ opacity: 0.92, scale: 1, rotate: tilt, y: 0 }}
          exit={{ opacity: 0, scale: reduced ? 1 : 0.96, transition: { duration: durations.base } }}
          transition={reduced ? { duration: durations.slow } : { type: "spring", stiffness: 520, damping: 26, mass: 0.9 }}
          onAnimationComplete={(def) => {
            if (typeof def === "object" && def !== null && "opacity" in def && (def as { opacity: number }).opacity > 0) {
              if (hasDoc && !reduced) void thud.start({ y: [0, 2.5, 0], transition: { duration: 0.22, ease: easings.out } });
              onStamped?.();
            }
          }}
          className={cn(
            toneClasses[tone],
            SIZE[size],
            "pointer-events-none relative flex flex-col items-center rounded-pui-md border-double border-(--pui-tone-text) font-black tracking-[0.12em] text-(--pui-tone-text) uppercase leading-none select-none mix-blend-multiply dark:mix-blend-screen",
          )}
          style={{ filter: `url(#${ink})` }}
        >
          <span className="whitespace-nowrap">{label}</span>
          {sublabel ? <span className="text-[0.42em] font-bold tracking-[0.18em] whitespace-nowrap">{sublabel}</span> : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
  return (
    <div ref={ref} data-state={stamped ? "stamped" : "unstamped"} {...props} className={cn(blockReset, hasDoc ? "relative" : "inline-flex", className)}>
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id={ink} x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="2" result="blotch" />
          <feColorMatrix in="blotch" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.9" result="mask" />
          <feComposite in="rough" in2="mask" operator="in" />
        </filter>
      </svg>
      {hasDoc ? (
        <>
          <motion.div animate={thud} className="relative">
            {children}
          </motion.div>
          <div className={cn("pointer-events-none absolute flex", PLACEMENT[placement])}>{stamp}</div>
        </>
      ) : (
        stamp
      )}
      <span role="status" className="sr-only">
        {message}
      </span>
    </div>
  );
});
