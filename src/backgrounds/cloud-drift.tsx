"use client";
import { motion, useAnimationFrame, useMotionValue, useTransform, type MotionValue } from "motion/react";
import * as React from "react";
import { backgroundBase } from "../lib/backgrounds";
import { cn } from "../lib/cn";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type CloudSky = "none" | "day" | "dusk" | "dawn";

export interface CloudDriftProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of clouds (1..24). Default 7. */
  count?: number;
  /** Seconds a nearby cloud takes to cross; far clouds are slower. 0 holds still. Default 60. */
  speed?: number;
  /** Sky gradient behind the clouds. Default "day". */
  sky?: CloudSky;
  /** Cloud color. Default the surface token. */
  color?: string;
  /** Softness of the cloud edges in px (0..24). Default 6. */
  softness?: number;
  /** Changes the layout; the same seed always gives the same sky. Default 5. */
  seed?: number;
}

export interface CloudSpec {
  /** Start position across the width, 0..1. */
  phase: number;
  /** Top, in % of the height. */
  top: number;
  /** Width in px. */
  width: number;
  /** 0 = far, 1 = near. */
  depth: number;
  /** Puffs as [left %, size %] along the base. */
  puffs: [number, number][];
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

const SKIES: Record<Exclude<CloudSky, "none">, string> = {
  day: "linear-gradient(to bottom, color-mix(in oklab, var(--pui-info) 45%, var(--pui-background)), color-mix(in oklab, var(--pui-info) 12%, var(--pui-background)))",
  dusk: "linear-gradient(to bottom, color-mix(in oklab, var(--pui-primary) 45%, var(--pui-background)), color-mix(in oklab, var(--pui-danger) 30%, var(--pui-background)) 60%, color-mix(in oklab, var(--pui-warning) 40%, var(--pui-background)))",
  dawn: "linear-gradient(to bottom, color-mix(in oklab, var(--pui-info) 25%, var(--pui-background)), color-mix(in oklab, var(--pui-warning) 30%, var(--pui-background)))",
};

/** Seeded clouds, far ones first so near ones draw on top. */
export function cloudSpecs(seed: number, count: number): CloudSpec[] {
  const rand = mulberry32(Math.round(seed) * 6151 + 3);
  const n = Math.round(clamp(count, 1, 24));
  const out: CloudSpec[] = [];
  for (let i = 0; i < n; i++) {
    const depth = rand();
    const puffCount = 3 + Math.floor(rand() * 3);
    const puffs: [number, number][] = [];
    for (let j = 0; j < puffCount; j++) {
      const at = (j + 0.5) / puffCount;
      const mid = 1 - Math.abs(at - 0.5) * 1.4;
      puffs.push([Math.round(at * 100), Math.round(38 + mid * 34 + rand() * 14)]);
    }
    out.push({ phase: (i + rand() * 0.8) / n, top: Math.round(4 + rand() * 62), width: Math.round(90 + depth * 150 + rand() * 40), depth, puffs });
  }
  return out.sort((a, b) => a.depth - b.depth);
}

function Cloud({ spec, t, color, blur }: { spec: CloudSpec; t: MotionValue<number>; color: string; blur: number }) {
  // Near clouds cross faster; every cloud wraps from just past the right edge back to the left.
  const rate = 0.45 + spec.depth * 0.55;
  const left = useTransform(t, (v) => `calc(${(((spec.phase + v * rate) % 1) + 1) % 1} * (100% + ${spec.width * 2}px) - ${spec.width}px)`);
  const h = spec.width * 0.42;
  return (
    <motion.div
      className={cn(blockReset, "absolute")}
      style={{ left, top: `${spec.top}%`, width: spec.width, height: h, opacity: 0.55 + spec.depth * 0.45, filter: blur ? `blur(${(blur * (1.3 - spec.depth)).toFixed(1)}px)` : undefined }}
    >
      <div className={cn(blockReset, "absolute inset-x-[6%] bottom-0 h-[42%] rounded-pui-full")} style={{ background: color }} />
      {spec.puffs.map(([at, size], i) => (
        <div
          key={i}
          className={cn(blockReset, "absolute bottom-0 aspect-square -translate-x-1/2 rounded-pui-full")}
          style={{ left: `${Math.min(84, Math.max(16, at))}%`, height: `${size + 30}%`, background: color }}
        />
      ))}
    </motion.div>
  );
}

/**
 * Drifting clouds: seeded, puffy clouds at three depths float across a soft sky, near ones faster
 * and sharper, far ones slower and hazier. Clouds wrap around forever. Pure CSS shapes, the same on
 * the server and the client.
 */
export const CloudDrift = React.forwardRef<HTMLDivElement, CloudDriftProps>(function CloudDrift(
  { count = 7, speed = 60, sky = "day", color = "var(--pui-surface)", softness = 6, seed = 5, className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const specs = React.useMemo(() => cloudSpecs(seed, count), [seed, count]);
  const t = useMotionValue(0);
  const moving = !reduced && speed > 0;
  const secs = Math.max(5, Number.isFinite(speed) ? speed : 60);
  useAnimationFrame((_, delta) => {
    if (moving) t.set(t.get() + Math.min(delta, 100) / 1000 / secs);
  });
  const bg = sky === "none" ? undefined : SKIES[sky];
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-state={moving ? "animated" : "static"}
      {...props}
      style={{ ...style, background: bg ?? style?.background }}
      className={cn(blockReset, backgroundBase, "overflow-hidden", className)}
    >
      {specs.map((s, i) => (
        <Cloud key={i} spec={s} t={t} color={color} blur={clamp(softness, 0, 24)} />
      ))}
    </div>
  );
});
