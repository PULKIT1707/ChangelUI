"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { djb2, toIdPart } from "../lib/ids";
import { springs } from "../lib/motion";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type GradientAvatarVariant = "mesh" | "ring" | "sunset";

export interface GradientAvatarProps extends Omit<MotionSafeHTMLProps<HTMLSpanElement>, "children"> {
  /** Name or stable id the colors are derived from. The same value always gives the same avatar. */
  name: string;
  /** Size in px. Default 40. */
  size?: number;
  /** "mesh" (default) soft blobs, "ring" a gradient ring around a solid core, "sunset" banded horizon. */
  variant?: GradientAvatarVariant;
  /** true (default) shows initials from `name`; a string shows that text; false shows none. */
  initials?: boolean | string;
  /** "circle" (default) or "square" (rounded). */
  shape?: "circle" | "square";
  /** Accessible name. Default `name`. Pass "" to mark the avatar decorative. */
  label?: string;
  /** Use a different value for the colors than for the initials (for example a user id). */
  seed?: string;
}

const PALETTE = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `var(--pui-chart-${n})`);

function initialsOf(name: string): string {
  const words = name
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "";
  const first = words[0] ?? "";
  if (words.length === 1) return first.slice(0, 2).toUpperCase();
  return `${first[0] ?? ""}${words[words.length - 1]?.[0] ?? ""}`.toUpperCase();
}

/** Deterministic palette and blob layout for a seed. Exported for tests and custom renderers. */
export function gradientAvatarColors(seed: string): { colors: string[]; blobs: { cx: number; cy: number; r: number }[]; angle: number } {
  const rand = mulberry32(djb2(seed));
  const start = Math.floor(rand() * PALETTE.length);
  const step = 1 + Math.floor(rand() * 3);
  const colors = [0, 1, 2, 3].map((i) => PALETTE[(start + i * step) % PALETTE.length] ?? PALETTE[0] ?? "");
  const blobs = [0, 1, 2].map(() => ({ cx: 10 + rand() * 80, cy: 10 + rand() * 80, r: 34 + rand() * 26 }));
  return { colors, blobs, angle: Math.round(rand() * 360) };
}

/**
 * An avatar for people without a photo: a soft gradient derived from their name or id, so every
 * user gets a stable, recognizable color instead of the same gray circle. Optional initials, three
 * styles, circle or square, and a gentle drift on hover (still under reduced motion). SSR-safe: the
 * colors come from a seeded hash, not from random values at render.
 */
export const GradientAvatar = React.forwardRef<HTMLSpanElement, GradientAvatarProps>(function GradientAvatar(
  { name, size = 40, variant = "mesh", initials = true, shape = "circle", label, seed, className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const uid = toIdPart(React.useId());
  const { colors, blobs, angle } = gradientAvatarColors(seed ?? name);
  const text = typeof initials === "string" ? initials.slice(0, 3) : initials ? initialsOf(name) : "";
  const accessible = label ?? name;
  const radius = shape === "circle" ? 50 : 22;
  const [c0, c1, c2, c3] = colors;
  const blur = `${uid}-blur`;
  const clip = `${uid}-clip`;
  const lin = `${uid}-lin`;
  return (
    <span
      ref={ref}
      role={accessible ? "img" : undefined}
      aria-label={accessible || undefined}
      aria-hidden={accessible ? undefined : true}
      data-variant={variant}
      {...props}
      style={{ width: size, height: size, ...style }}
      className={cn(blockReset, "group/avatar relative inline-flex shrink-0 select-none align-middle", className)}
    >
      <svg aria-hidden="true" viewBox="0 0 100 100" width={size} height={size} className="block overflow-visible">
        <defs>
          <clipPath id={clip}>
            <rect width="100" height="100" rx={radius} />
          </clipPath>
          <filter id={blur} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <linearGradient id={lin} gradientTransform={`rotate(${angle} 0.5 0.5)`}>
            <stop offset="0" stopColor={c0} />
            <stop offset="0.5" stopColor={c1} />
            <stop offset="1" stopColor={c2} />
          </linearGradient>
        </defs>
        <g clipPath={`url(#${clip})`}>
          {variant === "mesh" ? (
            <>
              <rect width="100" height="100" fill={c3} />
              <motion.g
                filter={`url(#${blur})`}
                initial={false}
                whileHover={reduced ? undefined : { rotate: 40, scale: 1.08 }}
                transition={springs.gentle}
                style={{ transformOrigin: "50px 50px" }}
              >
                {blobs.map((b, i) => (
                  <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill={colors[i] ?? c0} />
                ))}
              </motion.g>
            </>
          ) : null}
          {variant === "ring" ? (
            <>
              <rect width="100" height="100" fill={`url(#${lin})`} />
              <rect x="12" y="12" width="76" height="76" rx={shape === "circle" ? 38 : 16} fill={c3} />
              <rect x="12" y="12" width="76" height="76" rx={shape === "circle" ? 38 : 16} fill={`url(#${lin})`} opacity="0.35" />
            </>
          ) : null}
          {variant === "sunset" ? (
            <>
              <rect width="100" height="100" fill={`url(#${lin})`} />
              <circle cx={30 + (angle % 40)} cy="62" r="26" fill={c3} opacity="0.9" />
              <rect y="66" width="100" height="34" fill={c0} opacity="0.55" />
              <rect y="80" width="100" height="20" fill={c1} opacity="0.45" />
            </>
          ) : null}
          <rect width="100" height="100" className="fill-black/0 transition-[fill] duration-200 group-hover/avatar:fill-white/5" />
        </g>
        <rect x="0.5" y="0.5" width="99" height="99" rx={radius} fill="none" stroke="currentColor" strokeOpacity="0.12" className="text-pui-foreground" />
      </svg>
      {text ? (
        <span
          aria-hidden="true"
          style={{ fontSize: Math.max(9, size * (text.length > 2 ? 0.32 : 0.38)) }}
          className="absolute inset-0 flex items-center justify-center font-semibold tracking-wide text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.35)]"
        >
          {text}
        </span>
      ) : null}
    </span>
  );
});
