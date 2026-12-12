"use client";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type AnimationPlaybackControls } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface InstantPhotoProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Image URL. Leave it out to draw the photo with `children`. */
  src?: string;
  /** What the photo shows. Required: it names the image for screen readers. */
  alt: string;
  /** Custom photo content (any element), used when there is no `src`. */
  children?: React.ReactNode;
  /** Handwritten caption on the frame. */
  caption?: React.ReactNode;
  /** Seconds the photo takes to develop on its own. Default 6. */
  developTime?: number;
  /** When developing starts. Default "inView". */
  trigger?: "mount" | "inView";
  /** Tilt of the frame in degrees. Default -3. */
  tilt?: number;
  /** Width of the frame in px. Default 240. */
  width?: number;
  /** Fires once the photo is fully developed. */
  onDeveloped?: () => void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * An instant photo that develops: the frame slides out blank, then the picture fades up from a
 * dark, warm haze over a few seconds. Shake it (click, tap or Enter) to develop it faster. The
 * image keeps its alt text throughout, the frame reports progress, and it announces when done.
 */
export const InstantPhoto = React.forwardRef<HTMLDivElement, InstantPhotoProps>(function InstantPhoto(
  { src, alt, children, caption, developTime = 6, trigger = "inView", tilt = -3, width = 240, onDeveloped, className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const localRef = React.useRef<HTMLDivElement>(null);
  const setRefs = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once: true });
  const p = useMotionValue(0);
  const [pct, setPct] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const [shakes, setShakes] = React.useState(0);
  const run = React.useRef<AnimationPlaybackControls | null>(null);
  const total = Math.max(0.5, Number.isFinite(developTime) ? developTime : 6);
  const onDevelopedRef = useLatestRef(onDeveloped);

  const doneRef = React.useRef(false);
  const finish = React.useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    onDevelopedRef.current?.();
  }, [onDevelopedRef]);

  const develop = React.useCallback(
    (seconds: number) => {
      run.current?.stop();
      run.current = animate(p, 1, { duration: seconds, ease: "linear", onComplete: finish });
    },
    [p, finish],
  );

  React.useEffect(() => {
    if (reduced) {
      run.current?.stop();
      p.set(1);
      finish();
      return;
    }
    if (active && p.get() < 1) develop(total * (1 - p.get()));
    return () => run.current?.stop();
  }, [active, reduced, total, develop, finish, p]);

  useMotionValueEvent(p, "change", (v) => {
    const next = Math.round(clamp01(v) * 10) * 10;
    setPct((prev) => (prev === next ? prev : next));
  });

  const shake = () => {
    setShakes((s) => s + 1);
    if (done) return;
    const left = 1 - p.get();
    p.set(Math.min(1, p.get() + 0.18));
    develop(Math.max(0.3, total * left * 0.6));
  };

  const filter = useTransform(p, (v) => `brightness(${0.25 + v * 0.75}) saturate(${v}) sepia(${(1 - v) * 0.6}) blur(${(1 - v) * 6}px) contrast(${0.8 + v * 0.2})`);
  const haze = useTransform(p, (v) => clamp01(1 - v * 1.15));
  const w = Math.max(120, Number.isFinite(width) ? width : 240);

  return (
    <div ref={setRefs} {...props} data-state={done ? "developed" : "developing"} className={cn(blockReset, "inline-block", className)} style={{ ...style, width: w }}>
      <motion.button
        type="button"
        onClick={shake}
        aria-label={done ? `Photo: ${alt}` : `Photo: ${alt}, developing ${pct}%. Shake to develop faster.`}
        className={cn(
          controlReset,
          focusRing,
          "block w-full cursor-pointer rounded-pui-sm bg-pui-surface p-[6%] pb-0 text-left shadow-[0_14px_30px_-12px_color-mix(in_oklab,var(--pui-foreground)_45%,transparent)] ring-1 ring-pui-border",
        )}
        initial={reduced ? false : { y: -24, opacity: 0, rotate: tilt * 0.3 }}
        animate={reduced ? { rotate: tilt } : { y: 0, opacity: 1, rotate: shakes % 2 ? tilt + 4 : tilt }}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        transition={reduced ? { duration: 0 } : springs.wobbly}
      >
        <span className={cn(blockReset, "relative block aspect-square w-full overflow-hidden rounded-[2px] bg-pui-foreground")}>
          <motion.span className={cn(blockReset, "absolute inset-0 block")} style={{ filter: reduced ? undefined : filter }}>
            {src ? (
              <img src={src} alt={alt} draggable={false} className={cn(blockReset, "block size-full object-cover")} />
            ) : (
              <span role="img" aria-label={alt} className={cn(blockReset, "block size-full")}>
                {children}
              </span>
            )}
          </motion.span>
          {reduced ? null : (
            <motion.span
              aria-hidden="true"
              className={cn(blockReset, "absolute inset-0 block bg-[radial-gradient(circle_at_40%_35%,color-mix(in_oklab,var(--pui-warning)_35%,var(--pui-foreground)),var(--pui-foreground))]")}
              style={{ opacity: haze }}
            />
          )}
        </span>
        <span className={cn(blockReset, "block h-14 truncate pt-3 text-center font-serif text-base italic leading-8 text-pui-foreground")}>{caption}</span>
      </motion.button>
      <span role="status" aria-live="polite" className={cn(blockReset, "sr-only")}>
        {done && !reduced ? "Photo developed" : ""}
      </span>
    </div>
  );
});
