"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { blockReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps, TextTag } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface FallingTextProps extends MotionSafeHTMLProps<HTMLElement> {
  /** The text to drop. Words are split on whitespace. */
  children: string;
  /** Rendered tag. Default "div". */
  as?: TextTag;
  /** What starts the fall. "click" also answers Enter and Space. Default "click". */
  trigger?: "click" | "hover" | "inView" | "mount";
  /** Downward acceleration in px/s². Default 2400. */
  gravity?: number;
  /** Bounce kept on each landing, 0 to 1. Default 0.25. */
  bounce?: number;
  /** Height of the box the words fall into, as a CSS length. Default "14rem". */
  height?: string;
  /** Changing this value puts the words back in place, ready to fall again. */
  resetKey?: React.Key;
  /** Words to tint with the primary color (case-insensitive, without punctuation). */
  highlight?: string[];
  /** Called once every word has come to rest. */
  onSettle?: () => void;
}
interface Body {
  el: HTMLSpanElement;
  x: number;
  y: number;
  w: number;
  h: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  r: number;
  vr: number;
}
const bare = (word: string) => word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
/** Pushes overlapping boxes apart along the shallower axis, so words stack instead of sinking. */
function separate(a: Body, b: Body, bounce: number) {
  const dx = a.x + a.w / 2 - (b.x + b.w / 2);
  const dy = a.y + a.h / 2 - (b.y + b.h / 2);
  const px = (a.w + b.w) / 2 - Math.abs(dx);
  const py = (a.h + b.h) / 2 - Math.abs(dy);
  if (px <= 0 || py <= 0) return;
  if (py < px) {
    const [top, bottom] = dy < 0 ? [a, b] : [b, a];
    top.y -= py;
    if (top.vy > bottom.vy) {
      const v = (top.vy - bottom.vy) * bounce;
      top.vy = bottom.vy - v;
    }
    top.vx *= 0.92;
    top.vr *= 0.8;
    top.r *= 0.85;
  } else {
    const s = dx < 0 ? -1 : 1;
    a.x += (s * px) / 2;
    b.x -= (s * px) / 2;
    const v = (a.vx + b.vx) / 2;
    a.vx = v;
    b.vx = v;
  }
}
/**
 * Text whose words drop and pile up at the bottom of their box when clicked, hovered or scrolled
 * into view, then can be reset. Clicking a fallen word flicks it back up. A tiny box solver drives
 * the words with transforms: no physics library, and screen readers read the sentence as written.
 */
export const FallingText = React.forwardRef<HTMLElement, FallingTextProps>(function FallingText(
  {
    children,
    as: Tag = "div",
    trigger = "click",
    gravity = 2400,
    bounce = 0.25,
    height = "14rem",
    resetKey,
    highlight,
    onSettle,
    className,
    style,
    onClick,
    onKeyDown,
    onPointerEnter,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const reduced = usePrefersReducedMotion();
  const inView = useInViewTrigger(localRef, { trigger: trigger === "mount" ? "mount" : "inView", once: true });
  const [fallen, setFallen] = React.useState(false);
  const bodies = React.useRef<Body[]>([]);
  const frame = React.useRef(0);
  const settleRef = useLatestRef(onSettle);
  const params = useLatestRef({ gravity: Number.isFinite(gravity) ? gravity : 2400, bounce: Math.min(1, Math.max(0, bounce)) });
  const words = React.useMemo(() => String(children).split(/\s+/).filter(Boolean), [children]);
  const marked = React.useMemo(() => new Set((highlight ?? []).map(bare)), [highlight]);
  const run = React.useCallback(() => {
    if (frame.current) return;
    let last = 0;
    let still = 0;
    const step = (now: number) => {
      const root = localRef.current;
      if (!root) return;
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      const W = root.clientWidth;
      const H = root.clientHeight;
      const { gravity: g, bounce: e } = params.current;
      const list = bodies.current;
      for (const b of list) {
        b.vy += g * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.r += b.vr * dt;
        b.vr *= 0.985;
      }
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) separate(list[i]!, list[j]!, e);
        for (const b of list) {
          if (b.y + b.h > H) {
            b.y = H - b.h;
            if (b.vy > 0) b.vy = -b.vy * e;
            b.vx *= 0.9;
            b.vr *= 0.7;
            b.r *= 0.85;
          }
          if (b.x < 0) {
            b.x = 0;
            b.vx = Math.abs(b.vx) * e;
          } else if (b.x + b.w > W) {
            b.x = W - b.w;
            b.vx = -Math.abs(b.vx) * e;
          }
        }
      }
      let moving = false;
      for (const b of list) {
        if (Math.abs(b.vx) > 6 || Math.abs(b.vy) > 30) moving = true;
        b.el.style.transform = `translate(${b.x - b.ox}px, ${b.y - b.oy}px) rotate(${b.r}deg)`;
      }
      still = moving ? 0 : still + 1;
      if (still > 20) {
        frame.current = 0;
        settleRef.current?.();
        return;
      }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [params, settleRef]);
  const drop = React.useCallback(() => {
    const root = localRef.current;
    if (!root || reduced || fallen) return;
    const base = root.getBoundingClientRect();
    bodies.current = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-word]"), (el) => {
      const r = el.getBoundingClientRect();
      const x = r.left - base.left;
      const y = r.top - base.top;
      return { el, x, y, w: r.width, h: r.height, ox: x, oy: y, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 120, r: 0, vr: (Math.random() - 0.5) * 160 };
    });
    setFallen(true);
    run();
  }, [fallen, reduced, run]);
  // Reset: stop the solver and put every word back in the flow.
  const firstReset = React.useRef(true);
  React.useEffect(() => {
    if (firstReset.current) {
      firstReset.current = false;
      return;
    }
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    for (const b of bodies.current) b.el.style.transform = "";
    bodies.current = [];
    setFallen(false);
  }, [resetKey]);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);
  React.useEffect(() => {
    if ((trigger === "inView" || trigger === "mount") && inView) drop();
  }, [trigger, inView, drop]);
  const flick = (event: React.MouseEvent<HTMLElement>) => {
    const word = (event.target as HTMLElement).closest<HTMLSpanElement>("[data-word]");
    const body = word && bodies.current.find((b) => b.el === word);
    if (!body) return false;
    body.vy = -900 - Math.random() * 400;
    body.vx = (Math.random() - 0.5) * 500;
    body.vr = (Math.random() - 0.5) * 600;
    run();
    return true;
  };
  const clickable = trigger === "click" && !reduced;
  const state = reduced ? "static" : fallen ? "fallen" : "idle";
  return (
    <Tag
      ref={mergedRef}
      data-state={state}
      tabIndex={clickable && !fallen ? 0 : undefined}
      {...props}
      onClick={(event: React.MouseEvent<HTMLElement>) => {
        onClick?.(event);
        if (fallen) flick(event);
        else if (trigger === "click") drop();
      }}
      onKeyDown={(event: React.KeyboardEvent<HTMLElement>) => {
        onKeyDown?.(event);
        if (clickable && !fallen && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          drop();
        }
      }}
      onPointerEnter={(event: React.PointerEvent<HTMLElement>) => {
        onPointerEnter?.(event);
        if (trigger === "hover") drop();
      }}
      style={{ height, ...style }}
      className={cn(blockReset, "relative block overflow-hidden", clickable && !fallen && "cursor-pointer", clickable && focusRing, className)}
    >
      <span className={cn(blockReset, "sr-only")}>{children}</span>
      <span aria-hidden="true" className={cn(blockReset, "flex flex-wrap content-start justify-center gap-x-[0.3em]")}>
        {words.map((word, i) => (
          <span
            key={`${i}-${word}`}
            data-word=""
            className={cn(
              blockReset,
              "inline-block whitespace-nowrap will-change-transform",
              marked.has(bare(word)) && "text-pui-primary",
              fallen && "cursor-grab",
            )}
          >
            {word}
          </span>
        ))}
      </span>
    </Tag>
  );
});
