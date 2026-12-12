"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings } from "../lib/motion";
import { motionTagMap } from "../lib/motion-tags";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface TextMaskProps extends TextBaseProps {
  children: React.ReactNode;
  /** Image URL painted inside the letters. Wins over `fill`. */
  src?: string;
  /** CSS background painted inside the letters when there is no `src`. Default a theme gradient. */
  fill?: string;
  /** Slowly pan the image or gradient. Default true. */
  pan?: boolean;
  /** Seconds for one pan sweep. Default 14. */
  panDuration?: number;
  /** Seconds for the entrance fade. Default 0.5. */
  duration?: number;
}

const DEFAULT_FILL =
  "linear-gradient(110deg,var(--pui-chart-1),var(--pui-chart-2) 25%,var(--pui-chart-4) 50%,var(--pui-chart-5) 75%,var(--pui-chart-1))";
const hidden = { opacity: 0, y: 8 };

/**
 * Live, selectable text filled with an image or gradient through background-clip that slowly pans
 * behind the letters. Forced-colors mode falls back to plain text; reduced motion holds it still.
 */
export const TextMask = React.forwardRef<HTMLElement, TextMaskProps>(function TextMask(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    duration = 0.5,
    src,
    fill = DEFAULT_FILL,
    pan = true,
    panDuration = 14,
    className,
    style,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const shown = active || reduced;
  const moving = pan && !reduced;
  const MotionTag = motionTagMap[as];
  const image = src ? `url("${src.replace(/"/g, "%22")}")` : fill;
  return (
    <MotionTag
      ref={mergedRef}
      data-state={shown ? "visible" : "hidden"}
      data-pan={moving ? "" : undefined}
      initial={reduced ? false : { ...hidden, backgroundPosition: "0% 50%" }}
      animate={
        shown
          ? { opacity: 1, y: 0, backgroundPosition: moving ? ["0% 50%", "100% 50%"] : "50% 50%" }
          : hidden
      }
      transition={
        reduced
          ? { duration: 0 }
          : {
              duration,
              delay,
              ease: easings.out,
              backgroundPosition: moving
                ? { duration: Math.max(2, panDuration), repeat: Infinity, repeatType: "mirror", ease: "linear" }
                : { duration: 0 },
            }
      }
      {...props}
      style={{
        ...style,
        backgroundImage: image,
        backgroundSize: src ? (moving ? "140% auto" : "cover") : "220% 100%",
        backgroundRepeat: "no-repeat",
      }}
      className={cn(
        blockReset,
        "inline-block bg-clip-text [-webkit-background-clip:text] [-webkit-text-fill-color:transparent]",
        "forced-colors:bg-none forced-colors:[-webkit-text-fill-color:currentColor]",
        className,
      )}
    />
  );
});
