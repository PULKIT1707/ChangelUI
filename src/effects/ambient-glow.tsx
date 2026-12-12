"use client";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { durations, easings } from "../lib/motion";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface AmbientGlowProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** The media: an <img>, a <video>, or any content (then pass `src` or `colors`). */
  children: React.ReactNode;
  /** Image the glow is made from. Default: the src of the first <img> child. A <video> child is sampled live instead. */
  src?: string;
  /** Glow colors for content without media (live UI, code, cards). Default primary, info and success. */
  colors?: readonly string[];
  /** Glow opacity, 0 to 1. Default 0.7. */
  intensity?: number;
  /** Blur radius in px. Default 40. */
  blur?: number;
  /** How far the glow reaches past the edges, as a fraction of the size. Default 0.06. */
  spread?: number;
  /** Saturation boost of the glow. Default 1.4. */
  saturate?: number;
  /** "always" glows at rest; "hover" only while hovered or focused, for grids. Default "always". */
  trigger?: "always" | "hover";
  /** The glow leans toward the pointer. Default true. */
  follow?: boolean;
  /** Video frames sampled per second. Default 12. */
  fps?: number;
}
const DEFAULT_COLORS: readonly string[] = ["var(--pui-primary)", "var(--pui-info)", "var(--pui-success)"];
/** First <img> src in a React tree (a few levels deep), so the glow renders on the server too. */
function findImageSrc(node: React.ReactNode, depth = 0): string | undefined {
  if (depth > 4) return undefined;
  let found: string | undefined;
  React.Children.forEach(node, (child) => {
    if (found !== undefined || !React.isValidElement(child)) return;
    const props = child.props as { src?: unknown; children?: React.ReactNode };
    if (child.type === "img" && typeof props.src === "string") found = props.src;
    else if (child.type !== "video") found = findImageSrc(props.children, depth + 1);
  });
  return found;
}
function hasVideo(node: React.ReactNode, depth = 0): boolean {
  if (depth > 4) return false;
  let found = false;
  React.Children.forEach(node, (child) => {
    if (found || !React.isValidElement(child)) return;
    if (child.type === "video") found = true;
    else found = hasVideo((child.props as { children?: React.ReactNode }).children, depth + 1);
  });
  return found;
}
/**
 * Media that lights its surroundings with its own colors, like a TV's ambient mode: a blurred,
 * saturated copy sits behind images, a video's playing frame is sampled a few times a second onto a
 * tiny canvas, and other content can glow in given colors. The glow leans toward the pointer, can be
 * hover-only for grids, pauses off screen, and holds a still frame under reduced motion.
 */
export const AmbientGlow = React.forwardRef<HTMLDivElement, AmbientGlowProps>(function AmbientGlow(
  {
    children,
    src: srcProp,
    colors = DEFAULT_COLORS,
    intensity = 0.7,
    blur = 40,
    spread = 0.06,
    saturate = 1.4,
    trigger = "always",
    follow = true,
    fps = 12,
    className,
    style,
    onPointerMove,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const refs = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const video = hasVideo(children);
  const src = srcProp ?? (video ? undefined : findImageSrc(children));
  const mode: "video" | "image" | "colors" = video ? "video" : src ? "image" : "colors";
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const lit = trigger === "always" || hovered || focused;
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 20 });
  const sy = useSpring(py, { stiffness: 120, damping: 20 });
  const x = useTransform(sx, (v) => `${v * 6}%`);
  const y = useTransform(sy, (v) => `${v * 6}%`);
  // Sample the playing video onto a tiny canvas; CSS scales and blurs it.
  React.useEffect(() => {
    if (mode !== "video") return;
    const content = contentRef.current;
    const canvas = canvasRef.current;
    const media = content?.querySelector("video");
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!media || !canvas || !ctx) return;
    let raf = 0;
    let last = 0;
    let onScreen = true;
    const draw = () => {
      if (media.readyState < 2) return;
      const ratio = media.videoWidth > 0 && media.videoHeight > 0 ? media.videoWidth / media.videoHeight : 16 / 9;
      const w = 48;
      const h = Math.max(8, Math.round(w / ratio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      try {
        ctx.drawImage(media, 0, 0, w, h);
      } catch {
        // A frame that is not decodable yet: keep the previous one.
      }
    };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!onScreen || document.hidden || media.paused) return;
      if (t - last < 1000 / Math.max(1, fps)) return;
      last = t;
      draw();
    };
    const still = () => draw();
    media.addEventListener("loadeddata", still);
    media.addEventListener("seeked", still);
    media.addEventListener("pause", still);
    media.addEventListener("play", still);
    draw();
    if (!reduced) raf = requestAnimationFrame(loop);
    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => {
        onScreen = entry?.isIntersecting ?? true;
      });
      observer.observe(content as Element);
    }
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      media.removeEventListener("loadeddata", still);
      media.removeEventListener("seeked", still);
      media.removeEventListener("pause", still);
      media.removeEventListener("play", still);
    };
  }, [mode, fps, reduced]);
  const moving = follow && !reduced;
  const glowStyle: React.CSSProperties = {
    filter: `blur(${blur}px) saturate(${saturate})`,
    transform: `scale(${1 + spread * 2})`,
  };
  const background =
    mode === "colors"
      ? colors
          .map((c, i) => {
            const angle = (i / Math.max(1, colors.length)) * Math.PI * 2;
            const cx = 50 + Math.cos(angle) * 30;
            const cy = 50 + Math.sin(angle) * 30;
            return `radial-gradient(circle at ${cx.toFixed(0)}% ${cy.toFixed(0)}%, ${c} 0%, transparent 62%)`;
          })
          .join(", ")
      : undefined;
  return (
    <div
      ref={refs}
      data-mode={mode}
      data-state={lit ? "lit" : "idle"}
      {...props}
      style={style}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (!moving || event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        px.set((event.clientX - rect.left) / rect.width - 0.5);
        py.set((event.clientY - rect.top) / rect.height - 0.5);
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        setHovered(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHovered(false);
        px.set(0);
        py.set(0);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        setFocused(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className={cn(blockReset, "relative isolate", className)}
    >
      <motion.div
        aria-hidden="true"
        className={cn(blockReset, "pointer-events-none absolute inset-0 -z-10 rounded-[inherit]")}
        style={moving ? { x, y } : undefined}
        initial={false}
        animate={{ opacity: lit ? intensity : 0 }}
        transition={reduced ? { duration: 0 } : { duration: durations.page, ease: easings.out }}
      >
        <div className={cn(blockReset, "absolute inset-0 overflow-visible rounded-[inherit]")} style={glowStyle}>
          {mode === "image" ? (
            <img src={src} alt="" draggable={false} className={cn(blockReset, "block size-full rounded-[inherit] object-cover")} />
          ) : mode === "video" ? (
            <canvas ref={canvasRef} width={48} height={27} className={cn(blockReset, "block size-full rounded-[inherit]")} />
          ) : (
            <motion.div
              className={cn(blockReset, "absolute inset-0 rounded-[inherit]")}
              style={{ backgroundImage: background }}
              animate={reduced ? { rotate: 0 } : { rotate: 360 }}
              transition={reduced ? { duration: 0 } : { duration: 18, ease: "linear", repeat: Infinity }}
            />
          )}
        </div>
      </motion.div>
      <div ref={contentRef} className={cn(blockReset, "relative rounded-[inherit]")}>
        {children}
      </div>
    </div>
  );
});
