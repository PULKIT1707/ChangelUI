"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { toIdPart } from "../lib/ids";
import { blockReset } from "../lib/styles";

export interface WatermarkProps extends React.HTMLAttributes<HTMLDivElement> {
  /** One line, or several lines stacked in each tile (for example a name, then a date). */
  text: string | string[];
  /** Tile rotation in degrees. Default -22. */
  rotate?: number;
  /** Space between tiles, in px. Default [140, 96] (x, y). */
  gap?: [number, number];
  /** Font size in px. Default 14. */
  fontSize?: number;
  /** Ink opacity, 0 to 1. Default 0.1. */
  opacity?: number;
  /** "over" draws on top of the content (screenshots keep it); "under" sits behind it. Default "over". */
  layer?: "over" | "under";
  /** Screen-reader note, read once instead of the repeated tiles. Default: the text itself. */
  label?: string;
}

const DEFAULT_GAP: [number, number] = [140, 96];

/**
 * Repeating diagonal text over a preview, for confidential drafts, review copies or per-viewer
 * screenshots. It is plain SVG drawn in the foreground token, so it follows the theme, prints,
 * never blocks clicks or text selection, and screen readers hear one short note instead of
 * hundreds of repeats.
 */
export const Watermark = React.forwardRef<HTMLDivElement, WatermarkProps>(function Watermark(
  { text, rotate = -22, gap = DEFAULT_GAP, fontSize = 14, opacity = 0.1, layer = "over", label, className, children, ...props },
  ref,
) {
  const patternId = `pui-wm-${toIdPart(React.useId())}`;
  const lines = (Array.isArray(text) ? text : [text]).filter(Boolean);
  const lineHeight = fontSize * 1.35;
  const longest = Math.max(1, ...lines.map((l) => l.length));
  const tileW = Math.round(longest * fontSize * 0.6 + gap[0]);
  const tileH = Math.round(lines.length * lineHeight + gap[1]);
  const alpha = Math.min(1, Math.max(0, opacity));
  const note = label ?? lines.join(", ");

  return (
    <div ref={ref} data-layer={layer} {...props} className={cn(blockReset, "relative isolate", className)}>
      {note ? <span className={cn(blockReset, "sr-only")}>{note}</span> : null}
      <div className={cn(blockReset, "relative", layer === "under" ? "z-10" : "z-0")}>{children}</div>
      <svg
        aria-hidden="true"
        focusable="false"
        className={cn(
          blockReset,
          "pointer-events-none absolute inset-0 size-full select-none overflow-hidden text-pui-foreground print:block",
          layer === "under" ? "z-0" : "z-20",
        )}
      >
        <defs>
          <pattern
            id={patternId}
            width={tileW}
            height={tileH}
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(${rotate})`}
          >
            {/* Two offset copies per tile give a brick layout, so no straight gutter runs through the content. */}
            {[0, 1].map((copy) => (
              <text
                key={copy}
                x={copy === 0 ? 0 : tileW / 2}
                y={copy === 0 ? fontSize : fontSize + tileH / 2}
                fill="currentColor"
                fillOpacity={alpha}
                fontSize={fontSize}
                fontWeight={600}
                fontFamily="inherit"
              >
                {lines.map((line, i) => (
                  <tspan key={i} x={copy === 0 ? 0 : tileW / 2} dy={i === 0 ? 0 : lineHeight}>
                    {line}
                  </tspan>
                ))}
              </text>
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
});
