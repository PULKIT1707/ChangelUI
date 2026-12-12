"use client";
import * as React from "react";
import { useCanvasLoop } from "../lib/canvas-loop";
import { useCanvasPalette } from "../lib/canvas-palette";
import { useCanvasPointer } from "../lib/canvas-pointer";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type AsciiImageSource = "orb" | "waves" | "rings";

export interface AsciiImageProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "children"> {
  /** Image URL to render as glyphs (same-origin or CORS-enabled). Without it a built-in `pattern` is drawn. */
  src?: string;
  /** Accessible description of the picture. Required: the canvas itself is hidden from assistive tech. */
  alt: string;
  /** Built-in luminance pattern used when there is no `src`. Default "orb". */
  pattern?: AsciiImageSource;
  /** Cell width in px; smaller is finer and busier. Default 9. */
  density?: number;
  /** Glyphs from darkest to brightest. Default " .:-=+*#%@". */
  charset?: string;
  /** Gentle shimmer over time. Default true (off under reduced motion). */
  animated?: boolean;
  /** Ripple that follows a mouse or pen. Default true (off under reduced motion). */
  interactive?: boolean;
  /** Swap dark and bright (for light images on light pages). Default false. */
  invert?: boolean;
  /** CSS color for the brightest glyphs. Default the primary token. */
  accent?: string;
  /** Frame cap. Default 30. */
  fps?: number;
}

const DEFAULT_CHARSET = " .:-=+*#%@";

function patternLuma(pattern: AsciiImageSource, u: number, v: number, aspect: number): number {
  const x = (u - 0.5) * aspect;
  const y = v - 0.5;
  const r = Math.hypot(x, y);
  if (pattern === "waves") return 0.5 + 0.5 * Math.sin(u * 9 + Math.sin(v * 6) * 1.6) * Math.cos(v * 5 - u * 2);
  if (pattern === "rings") return 0.5 + 0.5 * Math.cos(r * 34) * Math.max(0, 1 - r * 1.4);
  // Lit sphere: bright upper-left highlight falling off to the rim.
  const rr = r / 0.42;
  if (rr > 1) return 0.04 + Math.max(0, 0.12 - (rr - 1) * 0.3);
  const z = Math.sqrt(1 - rr * rr);
  const nx = x / 0.42;
  const ny = y / 0.42;
  return Math.max(0.08, Math.min(1, (-nx * 0.5 - ny * 0.6 + z * 0.65) * 0.9 + 0.12));
}

/**
 * Turns an image (or a built-in pattern) into live ASCII art on a canvas: theme-colored glyphs, a
 * soft shimmer and a ripple that follows the pointer. It gives a hero or a 404 page a crafted,
 * retro picture from a single light asset instead of a heavy video. The root is role="img" with
 * your `alt`; the canvas pauses off screen and in hidden tabs, and reduced motion draws one still
 * frame. SSR renders the sized box only, so there is no layout shift.
 */
export const AsciiImage = React.forwardRef<HTMLDivElement, AsciiImageProps>(function AsciiImage(
  {
    src,
    alt,
    pattern = "orb",
    density = 9,
    charset = DEFAULT_CHARSET,
    animated = true,
    interactive = true,
    invert = false,
    accent,
    fps = 30,
    className,
    ...props
  },
  ref,
) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const reduced = usePrefersReducedMotion();
  const running = !reduced && (animated || interactive);
  const pointer = useCanvasPointer(rootRef, interactive && !reduced);
  const readColors = useCanvasPalette(rootRef, [accent ?? "var(--pui-primary)"]);
  const [image, setImage] = React.useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = React.useState(false);
  const grid = React.useRef<{ key: string; cols: number; rows: number; luma: Float32Array }>({ key: "", cols: 0, rows: 0, luma: new Float32Array() });
  const ripple = React.useRef({ x: 0, y: 0, energy: 0 });

  React.useEffect(() => {
    setImage(null);
    setFailed(false);
    if (!src) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => setImage(img);
    img.onerror = () => setFailed(true);
    img.src = src;
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [src]);

  const cell = Math.max(4, density);
  const chars = charset.length > 0 ? charset : DEFAULT_CHARSET;

  const sample = (cols: number, rows: number, width: number, height: number) => {
    const key = `${cols}x${rows}|${image ? src : pattern}|${invert}`;
    if (grid.current.key === key) return grid.current;
    const luma = new Float32Array(cols * rows);
    let ok = false;
    if (image && typeof document !== "undefined") {
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (octx) {
        // Cover-fit the image into the glyph grid (cells are taller than wide, so correct the ratio).
        const boxRatio = width / height;
        const imgRatio = image.naturalWidth / Math.max(1, image.naturalHeight);
        let sw = image.naturalWidth;
        let sh = image.naturalHeight;
        if (imgRatio > boxRatio) sw = sh * boxRatio;
        else sh = sw / boxRatio;
        try {
          octx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, cols, rows);
          const data = octx.getImageData(0, 0, cols, rows).data;
          for (let i = 0; i < cols * rows; i++) {
            const a = (data[i * 4 + 3] ?? 0) / 255;
            const l = ((data[i * 4] ?? 0) * 0.2126 + (data[i * 4 + 1] ?? 0) * 0.7152 + (data[i * 4 + 2] ?? 0) * 0.0722) / 255;
            luma[i] = (invert ? 1 - l : l) * a;
          }
          ok = true;
        } catch {
          // A cross-origin image without CORS taints the canvas: fall back to the pattern.
        }
      }
    }
    if (!ok) {
      const aspect = width / Math.max(1, height);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const l = patternLuma(pattern, (c + 0.5) / cols, (r + 0.5) / rows, aspect);
          luma[r * cols + c] = invert ? 1 - l : l;
        }
      }
    }
    grid.current = { key, cols, rows, luma };
    return grid.current;
  };

  useCanvasLoop(
    canvasRef,
    ({ ctx, width, height, time, delta, color }) => {
      ctx.clearRect(0, 0, width, height);
      const cw = cell;
      const ch = cell * 1.7;
      const cols = Math.max(1, Math.floor(width / cw));
      const rows = Math.max(1, Math.floor(height / ch));
      const { luma } = sample(cols, rows, width, height);
      const [accentColor = color] = readColors(color);
      const p = pointer.current;
      const rp = ripple.current;
      if (p.inside) {
        rp.x = p.x;
        rp.y = p.y;
        rp.energy = Math.min(1, rp.energy + delta * 4);
      } else rp.energy = Math.max(0, rp.energy - delta * 1.5);
      const radius = Math.min(width, height) * 0.32;
      ctx.font = `600 ${Math.round(cell * 1.55)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textBaseline = "top";
      const ox = (width - cols * cw) / 2;
      const oy = (height - rows * ch) / 2;
      const last = chars.length - 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let l = luma[r * cols + c] ?? 0;
          const x = ox + c * cw;
          const y = oy + r * ch;
          if (running && animated) l += Math.sin(c * 0.35 + r * 0.22 + time * 1.6) * 0.06;
          if (rp.energy > 0) {
            const d = Math.hypot(x - rp.x, y - rp.y);
            if (d < radius) {
              const fall = 1 - d / radius;
              l += rp.energy * fall * (0.35 + 0.25 * Math.sin(d * 0.12 - time * 7));
            }
          }
          const v = Math.min(1, Math.max(0, l));
          const idx = Math.round(v * last);
          if (idx <= 0) continue;
          const glyph = chars[idx] ?? "";
          ctx.globalAlpha = 0.35 + v * 0.65;
          ctx.fillStyle = v > 0.82 ? accentColor : color;
          ctx.fillText(glyph, x, y);
        }
      }
      ctx.globalAlpha = 1;
    },
    { fps, running, redrawKey: `${cell}|${chars}|${pattern}|${invert}|${image ? src : ""}|${accent ?? ""}|${failed}` },
  );

  return (
    <div
      ref={mergedRef}
      role="img"
      aria-label={alt}
      data-state={reduced ? "static" : running ? "running" : "still"}
      data-source={image ? "image" : "pattern"}
      {...props}
      className={cn(blockReset, "relative aspect-video w-full overflow-hidden text-pui-foreground", className)}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 block" />
    </div>
  );
});
