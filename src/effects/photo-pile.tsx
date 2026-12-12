"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface PhotoPilePhoto {
  /** Stable key. Defaults to the src. */
  id?: string;
  src: string;
  alt: string;
  /** Handwritten-style line under the photo. */
  caption?: React.ReactNode;
}
export type PhotoPileLayout = "pile" | "grid";
export interface PhotoPileProps extends React.HTMLAttributes<HTMLDivElement> {
  photos: PhotoPilePhoto[];
  /** Controlled layout. */
  layout?: PhotoPileLayout;
  /** Starting layout when uncontrolled. Reduced motion starts as a grid. Default "pile". */
  defaultLayout?: PhotoPileLayout;
  /** Called when the Tidy / Scatter button switches the layout. */
  onLayoutChange?: (layout: PhotoPileLayout) => void;
  /** Photo width in px. Default 168. */
  cardWidth?: number;
  /** Height of the pile area as a CSS length. A grid grows past it when it needs to. Default "24rem". */
  height?: string;
  /** Show the Tidy / Scatter button. Default true. */
  showToggle?: boolean;
}
interface Spot {
  x: number;
  y: number;
  rotate: number;
}
const GAP = 16;
const STEP = 16;
/** Deterministic scatter in [-1, 1] per photo, so server and client agree. */
function scatter(i: number): { fx: number; fy: number; rotate: number } {
  const a = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  const b = Math.sin(i * 78.233 + 1.7) * 12345.6789;
  const fx = (a - Math.floor(a)) * 2 - 1;
  const fy = (b - Math.floor(b)) * 2 - 1;
  return { fx, fy, rotate: Math.round(fx * fy * 14 + (i % 2 ? 4 : -4)) };
}
/**
 * A scattered pile of polaroids for about pages, moodboards and event recaps. Drag a photo or move
 * it with the arrow keys, click or press Enter to bring it to the front, and Tidy deals the pile into
 * a neat grid. Reduced motion starts as a grid with instant moves.
 */
export const PhotoPile = React.forwardRef<HTMLDivElement, PhotoPileProps>(function PhotoPile(
  { photos, layout, defaultLayout = "pile", onLayoutChange, cardWidth = 168, height = "24rem", showToggle = true, className, style, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const areaRef = React.useRef<HTMLUListElement>(null);
  const hintId = React.useId();
  const [width, setWidth] = React.useState(640);
  const [chosen, setChosen] = React.useState<PhotoPileLayout | null>(null);
  const mode: PhotoPileLayout = layout ?? chosen ?? (reduced ? "grid" : defaultLayout);
  const [moved, setMoved] = React.useState<Record<number, Spot>>({});
  const [order, setOrder] = React.useState<number[]>(() => photos.map((_, i) => i));
  React.useEffect(() => {
    const el = areaRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const w = Math.max(80, cardWidth);
  const h = Math.round(w * 1.18);
  const cols = Math.max(1, Math.min(photos.length, Math.floor((width + GAP) / (w + GAP))));
  const rows = Math.ceil(photos.length / cols);
  const spot = (i: number): Spot => {
    if (mode === "grid") {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const inRow = r === rows - 1 ? photos.length - r * cols : cols;
      return { x: (c - (inRow - 1) / 2) * (w + GAP), y: (r - (rows - 1) / 2) * (h + GAP), rotate: 0 };
    }
    const own = moved[i];
    if (own) return own;
    const s = scatter(i);
    const spreadX = Math.max(0, width / 2 - w / 2 - 12);
    return { x: s.fx * spreadX * 0.85, y: s.fy * 48, rotate: s.rotate };
  };
  const toFront = (i: number) => setOrder((o) => [...o.filter((k) => k !== i), i]);
  const move = (i: number, dx: number, dy: number) => {
    const cur = spot(i);
    const limitX = Math.max(0, width / 2 - w / 2);
    setMoved((m) => ({ ...m, [i]: { ...cur, x: Math.max(-limitX, Math.min(limitX, cur.x + dx)), y: cur.y + dy } }));
  };
  const switchTo = (next: PhotoPileLayout) => {
    if (layout === undefined) setChosen(next);
    if (next === "pile") setMoved({});
    onLayoutChange?.(next);
  };
  const gridHeight = `${rows * (h + GAP) + GAP}px`;
  return (
    <div ref={ref} data-layout={mode} {...props} style={style} className={cn(blockReset, "flex w-full flex-col items-center gap-3", className)}>
      <p id={hintId} className="sr-only">
        Drag or use the arrow keys to move a photo. Enter brings it to the front.
      </p>
      <ul
        ref={areaRef}
        aria-label="Photos"
        className={cn(listReset, "relative w-full")}
        style={{ height: mode === "grid" ? `max(${height}, ${gridHeight})` : height }}
      >
        {photos.map((photo, i) => {
          const p = spot(i);
          const z = order.indexOf(i) + 1 || i + 1;
          return (
            <motion.li
              key={photo.id ?? photo.src}
              tabIndex={0}
              aria-describedby={hintId}
              aria-label={photo.alt}
              initial={false}
              animate={{ x: p.x, y: p.y, rotate: p.rotate }}
              transition={reduced ? { duration: 0 } : springs.smooth}
              whileHover={reduced ? undefined : { scale: 1.03 }}
              whileDrag={{ scale: 1.06, rotate: 0 }}
              drag={mode === "pile"}
              dragMomentum={false}
              dragConstraints={areaRef}
              dragElastic={0.12}
              onPointerDown={() => toFront(i)}
              onDragEnd={(_, info) => {
                setMoved((m) => ({ ...m, [i]: { x: p.x + info.offset.x, y: p.y + info.offset.y, rotate: p.rotate } }));
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toFront(i);
                  return;
                }
                const d = e.shiftKey ? STEP * 3 : STEP;
                const delta: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
                const v = delta[e.key];
                if (!v || mode !== "pile") return;
                e.preventDefault();
                toFront(i);
                move(i, v[0], v[1]);
              }}
              style={{ zIndex: z, width: w, marginLeft: -w / 2, marginTop: -h / 2, touchAction: mode === "pile" ? "none" : undefined }}
              className={cn(
                blockReset,
                focusRing,
                "absolute top-1/2 left-1/2 rounded-pui-sm bg-pui-surface p-2 pb-0 shadow-pui-lg ring-1 ring-pui-border select-none",
                mode === "pile" ? "cursor-grab active:cursor-grabbing" : "cursor-default",
              )}
            >
              <figure className={cn(blockReset, "flex flex-col")} style={{ height: h - 8 }}>
                <img src={photo.src} alt="" draggable={false} className="block aspect-square w-full rounded-[2px] object-cover" />
                <figcaption className="flex flex-1 items-center justify-center truncate px-1 text-center text-sm text-pui-surface-foreground italic">
                  {photo.caption ?? null}
                </figcaption>
              </figure>
            </motion.li>
          );
        })}
      </ul>
      {showToggle && photos.length > 1 ? (
        <button
          type="button"
          onClick={() => switchTo(mode === "pile" ? "grid" : "pile")}
          className={cn(
            controlReset,
            focusRing,
            "rounded-full border border-pui-border bg-pui-surface px-4 py-1.5 text-sm font-medium text-pui-surface-foreground shadow-pui-sm hover:bg-pui-muted",
          )}
        >
          {mode === "pile" ? "Tidy up" : "Scatter"}
        </button>
      ) : null}
    </div>
  );
});
