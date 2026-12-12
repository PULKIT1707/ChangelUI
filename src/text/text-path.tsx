"use client";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings } from "../lib/motion";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useDocumentVisible } from "../lib/use-document-visible";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type TextPathShape = "wave" | "arc" | "circle" | "swoosh";

export interface TextPathProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "children"> {
  /** The text set along the path. */
  children: string;
  /** Preset path. Ignored when `path` is set. Default "wave". */
  shape?: TextPathShape;
  /** Custom SVG path data; pair it with `viewBox`. */
  path?: string;
  /** viewBox for a custom path. */
  viewBox?: string;
  /**
   * "none" (default) sets the text still, "flow" runs it along the path like a marquee and "scroll"
   * moves it along the path as the page scrolls.
   */
  animate?: "none" | "flow" | "scroll";
  /** Where still text sits on the path. Default "center". */
  align?: "start" | "center" | "end";
  /** Seconds for one phrase to flow past (flow). Default 10. */
  speed?: number;
  /** Text between repeats when flowing. Default " · ". */
  separator?: string;
  /** Font size in viewBox units. Default 28. */
  fontSize?: number;
  /** Draw the path as a dashed guide that draws itself in. Default false. */
  showPath?: boolean;
  /** Scroll box for animate="scroll". Defaults to the window. */
  container?: React.RefObject<HTMLElement | null>;
}

const SHAPES: Record<TextPathShape, { d: string; viewBox: string }> = {
  wave: { d: "M 10 120 C 110 20, 210 20, 300 100 S 490 180, 590 80", viewBox: "0 0 600 200" },
  arc: { d: "M 40 180 A 340 340 0 0 1 560 180", viewBox: "0 0 600 200" },
  circle: { d: "M 40 150 A 110 110 0 1 1 260 150 A 110 110 0 1 1 40 150", viewBox: "0 0 300 300" },
  swoosh: { d: "M 20 160 Q 160 170, 300 110 T 580 40", viewBox: "0 0 600 200" },
};

const OFFSET = { start: "0%", center: "50%", end: "100%" } as const;
const ANCHOR = { start: "start", center: "middle", end: "end" } as const;

/**
 * Text set along a curve: a wave, an arc, a circle or any SVG path. It can sit still, flow along
 * the path like a marquee or follow the scroll. The real text stays in the DOM once for screen
 * readers and search; the SVG copy is decorative.
 */
export const TextPath = React.forwardRef<HTMLDivElement, TextPathProps>(function TextPath(
  {
    children,
    shape = "wave",
    path,
    viewBox,
    animate = "none",
    align = "center",
    speed = 10,
    separator = " · ",
    fontSize = 28,
    showPath = false,
    container,
    className,
    ...props
  },
  ref,
) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const pathRef = React.useRef<SVGPathElement>(null);
  const textPathRef = React.useRef<SVGTextPathElement>(null);
  const measureRef = React.useRef<SVGTextElement>(null);
  const id = `pui-text-path-${React.useId().replace(/[^A-Za-z0-9_-]/g, "")}`;
  const reduced = usePrefersReducedMotion();
  const visible = useDocumentVisible();
  const inView = useInViewTrigger(rootRef, { once: false });
  const drawn = useInViewTrigger(rootRef, { once: true });
  const preset = SHAPES[shape];
  const d = path ?? preset.d;
  const box = path ? (viewBox ?? "0 0 600 200") : preset.viewBox;
  const mode = reduced ? "none" : animate;

  const [lengths, setLengths] = React.useState<{ path: number; phrase: number } | null>(null);
  React.useEffect(() => {
    if (mode === "none") return;
    const p = pathRef.current;
    const m = measureRef.current;
    if (!p || !m || typeof p.getTotalLength !== "function" || typeof m.getComputedTextLength !== "function") return;
    const pathLen = p.getTotalLength();
    const phrase = m.getComputedTextLength();
    if (pathLen > 0 && phrase > 0) setLengths({ path: pathLen, phrase });
  }, [mode, d, children, separator, fontSize]);

  const repeats = mode === "flow" && lengths ? Math.ceil(lengths.path / lengths.phrase) + 1 : 1;
  const content = mode === "flow" ? Array.from({ length: repeats }, () => children + separator).join("") : children;

  React.useEffect(() => {
    if (mode !== "flow" || !lengths || !visible || !inView) return;
    const node = textPathRef.current;
    if (!node) return;
    let frame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const t = (((now - startedAt) / 1000) % speed) / speed;
      node.setAttribute("startOffset", String(-t * lengths.phrase));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [mode, lengths, visible, inView, speed]);

  const { scrollYProgress } = useScroll({ target: rootRef, container, offset: ["start end", "end start"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (mode !== "scroll" || !lengths) return;
    textPathRef.current?.setAttribute("startOffset", String(v * Math.max(0, lengths.path - lengths.phrase)));
  });

  const scrollStart = mode === "scroll" && lengths ? String(scrollYProgress.get() * Math.max(0, lengths.path - lengths.phrase)) : undefined;
  const staticAlign = mode === "none";

  return (
    <div
      ref={mergedRef}
      data-state={mode}
      {...props}
      className={cn(blockReset, "relative w-full text-pui-foreground", className)}
    >
      <span className={cn(blockReset, "sr-only")}>{children}</span>
      <svg aria-hidden="true" viewBox={box} className={cn(blockReset, "block h-auto w-full overflow-visible")}>
        <defs>
          <path id={id} ref={pathRef} d={d} fill="none" />
        </defs>
        {showPath ? (
          <motion.path
            d={d}
            fill="none"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            className="stroke-pui-border"
            initial={reduced ? false : { pathLength: 0, opacity: 0 }}
            animate={drawn || reduced ? { pathLength: 1, opacity: 1 } : undefined}
            transition={{ duration: 1.2, ease: easings.out }}
          />
        ) : null}
        <text
          ref={measureRef}
          aria-hidden="true"
          fontSize={fontSize}
          className="invisible fill-current font-semibold"
          x="0"
          y="-1000"
        >
          {children + (mode === "flow" ? separator : "")}
        </text>
        <text fontSize={fontSize} className="fill-current font-semibold tracking-tight">
          <textPath
            ref={textPathRef}
            href={`#${id}`}
            startOffset={staticAlign ? OFFSET[align] : (scrollStart ?? "0")}
            textAnchor={staticAlign ? ANCHOR[align] : "start"}
          >
            {content}
          </textPath>
        </text>
      </svg>
    </div>
  );
});
