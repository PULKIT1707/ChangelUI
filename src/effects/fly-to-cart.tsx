"use client";
import { animate, AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { devWarn } from "../lib/dev";
import { easings, springs } from "../lib/motion";
import { Portal } from "../lib/portal";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface FlyToCartOptions {
  /** Name of the FlyTarget to land on. Default "cart". */
  target?: string;
  /** Fly this image instead of a copy of the source element. */
  image?: string;
  /** Largest side of the flying copy at launch, in px. Default 120. */
  maxSize?: number;
}

/** Launches a copy of `source` toward a FlyTarget; resolves when it lands (at once under reduced motion). */
export type FlyToCartFn = (source: Element | null | undefined, options?: FlyToCartOptions) => Promise<void>;

export interface FlyToCartProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Flight time in seconds. Default 0.8. */
  duration?: number;
  /** Height of the arc as a share of the distance. Default 0.35. */
  arc?: number;
  /** Corners of the flying copy. Default "rounded". */
  shape?: "rounded" | "circle";
}

export interface FlyTargetProps extends MotionSafeHTMLProps<HTMLSpanElement> {
  /** Name that flights aim for. Default "cart". */
  name?: string;
  /** Items in the target, shown in a badge and announced when it changes. */
  count?: number;
  /** What the target holds, for the announcement. Default "Cart". */
  label?: string;
  /** Spoken when count changes. Default `${label}: ${count} items`. */
  announce?: (count: number) => string;
  /** Show the count badge. Default true. */
  badge?: boolean;
}

interface TargetRecord {
  el: HTMLElement;
  land: () => void;
}

interface FlyContextValue {
  register: (name: string, record: TargetRecord) => () => void;
  fly: FlyToCartFn;
}

const FlyContext = React.createContext<FlyContextValue | null>(null);
const STEPS = 28;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Copy of `source` for the flight: ids stripped (no duplicates), inert to pointer and AT. */
function cloneForFlight(source: Element, width: number, height: number): HTMLElement {
  const clone = source.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  for (const el of clone.querySelectorAll("[id]")) el.removeAttribute("id");
  clone.setAttribute("aria-hidden", "true");
  Object.assign(clone.style, { width: `${width}px`, height: `${height}px`, margin: "0", boxSizing: "border-box" });
  return clone;
}

/**
 * Add-to-cart feedback that people cannot miss: a copy of the product (or any element) flies on an
 * arc to the cart, favorites or any named FlyTarget, shrinking as it goes, and the target bumps
 * and updates its badge as it lands. The flight is purely visual and resolves a promise on landing,
 * so the app updates the count then; the target announces the new count politely. Under reduced
 * motion nothing flies and the promise resolves at once.
 */
export const FlyToCart = React.forwardRef<HTMLDivElement, FlyToCartProps>(function FlyToCart(
  { duration = 0.8, arc = 0.35, shape = "rounded", className, children, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const targets = React.useRef(new Map<string, TargetRecord>());
  const layerRef = React.useRef<HTMLDivElement>(null);
  const settings = useLatestRef({ duration, arc, shape, reduced });

  const value = React.useMemo<FlyContextValue>(() => {
    const register = (name: string, record: TargetRecord) => {
      targets.current.set(name, record);
      return () => {
        if (targets.current.get(name) === record) targets.current.delete(name);
      };
    };
    const fly: FlyToCartFn = (source, options = {}) => {
      const { target = "cart", image, maxSize = 120 } = options;
      const record = targets.current.get(target);
      const layer = layerRef.current;
      const { duration: seconds, arc: lift, shape: corners, reduced: still } = settings.current;
      if (!record) {
        devWarn(`fly-to-cart:${target}`, `FlyToCart: no FlyTarget named "${target}".`);
        return Promise.resolve();
      }
      const s = source?.getBoundingClientRect();
      const t = record.el.getBoundingClientRect();
      if (still || !source || !layer || !s || s.width === 0 || t.width === 0) {
        record.land();
        return Promise.resolve();
      }
      const fit = Math.min(1, maxSize / Math.max(s.width, s.height));
      const w = s.width * fit;
      const h = s.height * fit;
      const node = document.createElement("div");
      node.setAttribute("aria-hidden", "true");
      node.setAttribute("data-pui-fly", "");
      Object.assign(node.style, {
        position: "fixed",
        left: `${s.left + (s.width - w) / 2}px`,
        top: `${s.top + (s.height - h) / 2}px`,
        width: `${w}px`,
        height: `${h}px`,
        overflow: "hidden",
        pointerEvents: "none",
        borderRadius: corners === "circle" ? "9999px" : "var(--pui-radius-lg)",
        boxShadow: "var(--pui-shadow-lg)",
        background: "var(--pui-surface)",
        willChange: "transform, opacity",
      });
      if (image) {
        const img = document.createElement("img");
        img.src = image;
        img.alt = "";
        Object.assign(img.style, { width: "100%", height: "100%", objectFit: "cover", display: "block" });
        node.append(img);
      } else {
        const clone = cloneForFlight(source, s.width, s.height);
        Object.assign(clone.style, { transform: `scale(${fit})`, transformOrigin: "0 0" });
        node.append(clone);
      }
      layer.append(node);
      // A quadratic arc from the source center over the higher of the two points to the target.
      const sx = s.left + s.width / 2;
      const sy = s.top + s.height / 2;
      const tx = t.left + t.width / 2;
      const ty = t.top + t.height / 2;
      const dist = Math.hypot(tx - sx, ty - sy);
      const cx = (sx + tx) / 2;
      const cy = Math.min(sy, ty) - Math.max(48, dist * lift);
      const endScale = Math.max(0.14, Math.min(1, Math.min(t.width, t.height) / Math.max(w, h)));
      const xs: number[] = [];
      const ys: number[] = [];
      const scales: number[] = [];
      const fades: number[] = [];
      const turns: number[] = [];
      for (let i = 0; i <= STEPS; i++) {
        const u = i / STEPS;
        const e = easeInOutCubic(u);
        const a = (1 - e) * (1 - e);
        const b = 2 * (1 - e) * e;
        const c = e * e;
        xs.push(a * sx + b * cx + c * tx - sx);
        ys.push(a * sy + b * cy + c * ty - sy);
        // A small lift-off pop, then shrink toward the target's size.
        scales.push(u < 0.12 ? 1 + 0.08 * Math.sin((u / 0.12) * Math.PI) : 1 + (endScale - 1) * ((e - easeInOutCubic(0.12)) / (1 - easeInOutCubic(0.12))));
        fades.push(u < 0.88 ? 1 : 1 - ((u - 0.88) / 0.12) * 0.7);
        turns.push(Math.sin(u * Math.PI) * (tx >= sx ? 10 : -10));
      }
      return new Promise<void>((resolve) => {
        const controls = animate(node, { x: xs, y: ys, scale: scales, opacity: fades, rotate: turns }, { duration: seconds, ease: "linear" });
        controls.then(
          () => {
            node.remove();
            record.land();
            resolve();
          },
          () => {
            node.remove();
            resolve();
          },
        );
      });
    };
    return { register, fly };
  }, [settings]);

  return (
    <FlyContext.Provider value={value}>
      <div ref={ref} data-pui-fly-to-cart="" {...props} className={cn(blockReset, "contents", className)}>
        {children}
      </div>
      <Portal>
        <div ref={layerRef} aria-hidden="true" className={cn(blockReset, "pointer-events-none fixed inset-0 z-(--pui-z-toast) overflow-hidden")} />
      </Portal>
    </FlyContext.Provider>
  );
});

const noFly: FlyToCartFn = () => Promise.resolve();

/** The fly function of the nearest FlyToCart (a no-op that resolves at once outside one). */
export function useFlyToCart(): FlyToCartFn {
  const ctx = React.useContext(FlyContext);
  if (!ctx) devWarn("fly-to-cart:no-provider", "useFlyToCart() is used outside <FlyToCart>; nothing will fly.");
  return ctx?.fly ?? noFly;
}

/**
 * Where flights land: wrap the cart (or favorites) button. It bumps with a ring as a flight lands,
 * shows `count` in a badge that pops when it changes and announces the new count.
 */
export const FlyTarget = React.forwardRef<HTMLSpanElement, FlyTargetProps>(function FlyTarget(
  { name = "cart", count, label = "Cart", announce, badge = true, className, children, ...props },
  ref,
) {
  const ctx = React.useContext(FlyContext);
  const reduced = usePrefersReducedMotion();
  const elRef = React.useRef<HTMLSpanElement>(null);
  const ringRef = React.useRef<HTMLSpanElement>(null);
  const merged = React.useMemo(() => mergeRefs(elRef, ref), [ref]);
  const reducedRef = useLatestRef(reduced);

  React.useEffect(() => {
    const el = elRef.current;
    if (!ctx || !el) return;
    return ctx.register(name, {
      el,
      land: () => {
        const ring = ringRef.current;
        if (ring) animate(ring, { opacity: [0.55, 0], scale: reducedRef.current ? [1, 1] : [0.7, 1.9] }, { duration: 0.55, ease: easings.out });
        if (!reducedRef.current) animate(el, { scale: [1, 1.2, 0.94, 1] }, { duration: 0.45, ease: easings.out });
      },
    });
  }, [ctx, name, reducedRef]);

  // Polite count updates after the first render.
  const [seen, setSeen] = React.useState(count);
  const [message, setMessage] = React.useState("");
  if (seen !== count) {
    setSeen(count);
    if (count !== undefined) setMessage(announce ? announce(count) : `${label}: ${count} ${count === 1 ? "item" : "items"}`);
  }

  const showBadge = badge && count !== undefined && count > 0;
  return (
    <span ref={merged} data-pui-fly-target={name} {...props} className={cn(blockReset, "relative inline-flex", className)}>
      {children}
      <span
        ref={ringRef}
        aria-hidden="true"
        className={cn(blockReset, "pointer-events-none absolute inset-0 rounded-pui-full border-2 border-pui-primary opacity-0")}
      />
      <AnimatePresence initial={false}>
        {showBadge ? (
          <motion.span
            key={reduced ? "badge" : count}
            aria-hidden="true"
            data-pui-fly-badge=""
            className={cn(
              blockReset,
              "pointer-events-none absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-pui-full bg-pui-primary px-1 text-[11px] leading-none font-semibold text-pui-primary-foreground tabular-nums shadow-pui-sm ring-2 ring-pui-background",
            )}
            initial={reduced ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={reduced ? { duration: 0.12 } : springs.bouncy}
          >
            {(count ?? 0) > 99 ? "99+" : count}
          </motion.span>
        ) : null}
      </AnimatePresence>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {message}
      </span>
    </span>
  );
});
