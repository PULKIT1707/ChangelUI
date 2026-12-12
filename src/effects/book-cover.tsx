"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface BookCoverProps extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "color"> {
  /** Book title; printed on the default cover and used as the link's name. */
  title?: string;
  /** Author line on the default cover. */
  author?: string;
  /** Cover image URL. Replaces the default typographic cover. */
  src?: string;
  /** Custom cover content (wins over `src` and the default cover). */
  children?: React.ReactNode;
  /** Cover and spine color, any CSS color. Default "var(--pui-primary)". */
  color?: string;
  /** Cover width in px. Height follows a 2:3 book ratio. Default 180. */
  width?: number;
  /** Spine thickness in px. Default 28. */
  thickness?: number;
  /** Resting turn in degrees; positive shows the spine. Default 26. */
  angle?: number;
  /** Turn on hover and focus. Default 6. */
  hoverAngle?: number;
  /** Render as a link to this URL. */
  href?: string;
}
/**
 * A 3D book built from CSS faces (cover, spine, page block and back) that turns toward you on
 * hover or keyboard focus. Use it for ebook, course and report downloads or a bookshelf; with
 * `href` the whole book is one accessible link.
 */
export const BookCover = React.forwardRef<HTMLElement, BookCoverProps>(function BookCover(
  { title, author, src, children, color = "var(--pui-primary)", width = 180, thickness = 28, angle = 26, hoverAngle = 6, href, className, style, onPointerEnter, onPointerLeave, onFocus, onBlur, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [lifted, setLifted] = React.useState(false);
  const w = Math.max(60, Number.isFinite(width) ? width : 180);
  const h = Math.round(w * 1.5);
  const t = Math.min(Math.max(Number.isFinite(thickness) ? thickness : 28, 4), w / 2);
  const turn = lifted && !reduced ? hoverAngle : angle;
  const face = "absolute top-0 [backface-visibility:hidden]";
  const cover =
    children ??
    (src ? (
      <img src={src} alt="" className={cn(blockReset, "size-full object-cover")} draggable={false} />
    ) : (
      <span className={cn(blockReset, "flex size-full flex-col justify-between p-[9%] text-left")} style={{ color: "white" }}>
        <span className={cn(blockReset, "block h-1 w-8 rounded-pui-full")} style={{ background: "rgb(255 255 255 / 0.7)"  /* pui-allow-color */ }} />
        <span className={cn(blockReset, "flex flex-col gap-1")}>
          {title ? <span className={cn(blockReset, "text-[1.05em] font-bold leading-tight tracking-tight [text-wrap:balance]")}>{title}</span> : null}
          {author ? <span className={cn(blockReset, "text-[0.7em] font-medium uppercase tracking-[0.14em] opacity-80")}>{author}</span> : null}
        </span>
      </span>
    ));
  const Root = (href ? "a" : "div") as "a";
  const name = title ? (author ? `${title} by ${author}` : title) : undefined;
  return (
    <Root
      ref={ref as React.Ref<HTMLAnchorElement>}
      href={href}
      aria-label={name}
      role={href || !name ? undefined : "img"}
      data-state={lifted ? "lifted" : "rest"}
      {...props}
      onPointerEnter={(e: React.PointerEvent<HTMLAnchorElement>) => {
        onPointerEnter?.(e);
        setLifted(true);
      }}
      onPointerLeave={(e: React.PointerEvent<HTMLAnchorElement>) => {
        onPointerLeave?.(e);
        setLifted(false);
      }}
      onFocus={(e: React.FocusEvent<HTMLAnchorElement>) => {
        onFocus?.(e);
        setLifted(true);
      }}
      onBlur={(e: React.FocusEvent<HTMLAnchorElement>) => {
        onBlur?.(e);
        setLifted(false);
      }}
      style={{ width: w + t, height: h + 16, perspective: w * 7, fontSize: Math.max(10, w / 9), ...style }}
      className={cn(blockReset, "relative inline-grid shrink-0 place-items-center rounded-pui-md no-underline", href && focusRing, className)}
    >
      <motion.span
        aria-hidden={name ? true : undefined}
        className={cn(blockReset, "relative block [transform-style:preserve-3d]")}
        style={{ width: w, height: h }}
        initial={false}
        animate={{ rotateY: turn, y: lifted && !reduced ? -6 : 0 }}
        transition={reduced ? { duration: 0 } : springs.smooth}
      >
        {/* Back cover */}
        <span className={cn(blockReset, face, "left-0 block rounded-[3px_6px_6px_3px]")} style={{ width: w, height: h, background: `color-mix(in oklab, ${color} 80%, black)`, transform: `translateZ(${-t / 2}px) rotateY(180deg)` }} />
        {/* Page block */}
        <span
          className={cn(blockReset, face, "block")}
          style={{
            left: w - t,
            width: t,
            height: h - 6,
            top: 3,
            background: "repeating-linear-gradient(90deg, oklch(0.97 0.005 90) 0 2px, oklch(0.88 0.01 90) 2px 3px)", // pui-allow-color
            transform: `translateX(${t / 2 - 3}px) rotateY(90deg)`,
          }}
        />
        {/* Spine */}
        <span
          className={cn(blockReset, face, "left-0 block")}
          style={{
            width: t,
            height: h,
            background: `linear-gradient(90deg, color-mix(in oklab, ${color} 70%, black), color-mix(in oklab, ${color} 88%, black) 50%, color-mix(in oklab, ${color} 70%, black))`,
            transform: `translateX(${-t / 2}px) rotateY(-90deg)`,
          }}
        />
        {/* Front cover */}
        <span
          className={cn(blockReset, face, "left-0 block overflow-hidden rounded-[2px_6px_6px_2px] shadow-pui-lg")}
          style={{ width: w, height: h, background: `linear-gradient(150deg, color-mix(in oklab, ${color} 85%, white), ${color} 55%, color-mix(in oklab, ${color} 75%, black))`, transform: `translateZ(${t / 2}px)` }}
        >
          {cover}
          <span
            className={cn(blockReset, "pointer-events-none absolute inset-y-0 left-0 block w-[7%]")}
            style={{ background: "linear-gradient(90deg, rgb(0 0 0 / 0.28), rgb(255 255 255 / 0.18) 40%, rgb(0 0 0 / 0.12) 80%, transparent)"  /* pui-allow-color */ }}
          />
          <motion.span
            className={cn(blockReset, "pointer-events-none absolute inset-0 block")}
            style={{ background: "linear-gradient(115deg, transparent 30%, rgb(255 255 255 / 0.28) 48%, transparent 62%)"  /* pui-allow-color */ }}
            initial={false}
            animate={{ x: lifted && !reduced ? "40%" : "-40%", opacity: lifted ? 1 : 0.5 }}
            transition={reduced ? { duration: 0 } : { duration: 0.6 }}
          />
        </span>
      </motion.span>
      <span
        aria-hidden="true"
        className={cn(blockReset, "pointer-events-none absolute -bottom-1 left-[10%] block h-3 w-[80%] rounded-pui-full blur-md transition-opacity duration-300")}
        style={{ opacity: lifted ? 0.6 : 1, background: "rgb(0 0 0 / 0.25)"  /* pui-allow-color */ }}
      />
    </Root>
  );
});
