"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { useControllableState } from "../hooks/use-controllable-state";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ExplodedLayer {
  id: string;
  /** Name shown in the layer list, for example "Background". */
  label: string;
  /** What the layer draws. Layers stack bottom first, so later ones sit on top. */
  content: React.ReactNode;
}

export interface ExplodedLayersProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The layers, bottom first. */
  layers: readonly ExplodedLayer[];
  /** Controlled exploded state. */
  exploded?: boolean;
  /** Starting exploded state when uncontrolled. Default false. */
  defaultExploded?: boolean;
  onExplodedChange?: (exploded: boolean) => void;
  /** Also explode while the pointer is over the stack. Default true. */
  explodeOnHover?: boolean;
  /** Space between layers when exploded, in px. Default 56. */
  gap?: number;
  /** Width of the stack in px. Default 280. */
  width?: number;
  /** Height of the stack in px. Default 200. */
  height?: number;
  /** Show the layer list with the toggle. Default true. */
  showList?: boolean;
  /** Accessible name of the stack. Default "Layers". */
  label?: string;
}

/**
 * Exploded layer view, like a design tool's 3D inspector: a flat composition tilts into isometric
 * space and its layers separate so you can see how it is built. A toggle and a layer list make it
 * work by keyboard and touch; hovering or focusing a layer name lifts and outlines that layer.
 */
export const ExplodedLayers = React.forwardRef<HTMLDivElement, ExplodedLayersProps>(function ExplodedLayers(
  {
    layers,
    exploded: explodedProp,
    defaultExploded = false,
    onExplodedChange,
    explodeOnHover = true,
    gap = 56,
    width = 280,
    height = 200,
    showList = true,
    label = "Layers",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [exploded, setExploded] = useControllableState({ value: explodedProp, defaultValue: defaultExploded, onChange: onExplodedChange });
  const [hover, setHover] = React.useState(false);
  const [focus, setFocus] = React.useState<string | null>(null);
  const open = exploded || hover || focus !== null;
  const g = Math.max(8, Number.isFinite(gap) ? gap : 56);
  const n = layers.length;
  const spring = reduced ? { duration: 0 } : springs.smooth;
  const stageH = height + (n - 1) * g * 0.55;
  return (
    <div ref={ref} {...props} data-state={open ? "exploded" : "flat"} className={cn(blockReset, "inline-flex flex-wrap items-center gap-6", className)}>
      <div
        role="group"
        aria-label={label}
        onPointerEnter={(e) => explodeOnHover && e.pointerType !== "touch" && setHover(true)}
        onPointerLeave={() => setHover(false)}
        className={cn(blockReset, "relative grid place-items-center")}
        style={{ width: width + 80, height: stageH, perspective: 1400 }}
      >
        <motion.div
          className={cn(blockReset, "relative")}
          style={{ width, height, transformStyle: "preserve-3d" }}
          initial={false}
          animate={open ? { rotateX: 56, rotateZ: -36, scale: 0.86 } : { rotateX: 0, rotateZ: 0, scale: 1 }}
          transition={spring}
        >
          {layers.map((l, i) => {
            const lit = focus === l.id;
            return (
              <motion.div
                key={l.id}
                role="group"
                aria-label={l.label}
                className={cn(
                  blockReset,
                  "absolute inset-0 overflow-hidden rounded-pui-lg transition-[outline-color] duration-200",
                  open ? "outline outline-1 outline-offset-0" : "outline-none",
                  lit ? "outline-2 outline-pui-primary" : "outline-pui-border",
                )}
                style={{ zIndex: i, transformStyle: "preserve-3d", boxShadow: open ? "0 18px 30px -18px color-mix(in oklab, var(--pui-foreground) 45%, transparent)" : undefined }}
                initial={false}
                animate={{ z: open ? (i - (n - 1) / 2) * g + (lit ? 18 : 0) : 0, opacity: focus && !lit ? 0.55 : 1 }}
                transition={reduced ? { duration: 0 } : { ...springs.smooth, delay: open ? i * 0.04 : (n - 1 - i) * 0.03 }}
              >
                {l.content}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
      {showList ? (
        <div className={cn(blockReset, "flex min-w-40 flex-col gap-2")}>
          <button
            type="button"
            aria-pressed={exploded}
            onClick={() => setExploded(!exploded)}
            className={cn(
              controlReset,
              focusRing,
              "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-pui-md border border-pui-border bg-pui-surface px-3 text-sm font-medium text-pui-foreground shadow-sm transition-colors hover:bg-pui-muted",
            )}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className={cn(blockReset, "size-4")} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round">
              <path d="M8 2 14 5 8 8 2 5Z" />
              <path d="M2 8.5 8 11.5 14 8.5" opacity={exploded ? 1 : 0.6} />
              <path d="M2 11.5 8 14.5 14 11.5" opacity={exploded ? 1 : 0.35} />
            </svg>
            {exploded ? "Collapse layers" : "Explode layers"}
          </button>
          <ol aria-label={`${label}, top first`} className={cn(listReset, "flex flex-col gap-0.5")}>
            {[...layers].reverse().map((l) => (
              <li key={l.id} className={cn(blockReset)}>
                <button
                  type="button"
                  aria-pressed={focus === l.id}
                  onFocus={() => setFocus(l.id)}
                  onBlur={() => setFocus(null)}
                  onPointerEnter={() => setFocus(l.id)}
                  onPointerLeave={() => setFocus(null)}
                  className={cn(
                    controlReset,
                    focusRing,
                    "flex w-full cursor-pointer items-center gap-2 rounded-pui-sm px-2 py-1.5 text-left text-sm transition-colors",
                    focus === l.id ? "bg-pui-muted text-pui-foreground" : "text-pui-muted-foreground hover:text-pui-foreground",
                  )}
                >
                  <span aria-hidden="true" className={cn(blockReset, "size-2 rounded-pui-full", focus === l.id ? "bg-pui-primary" : "bg-pui-border")} />
                  {l.label}
                </button>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
});
