"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface RetroWindowProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  children?: React.ReactNode;
  /** Title bar text. Default "Untitled". */
  title?: React.ReactNode;
  /** Small icon before the title. */
  icon?: React.ReactNode;
  /** Look: "classic" beveled 90s chrome or "platinum" striped title bar. Default "classic". */
  variant?: "classic" | "platinum";
  /** Optional status bar content under the body. */
  status?: React.ReactNode;
  /** Drag the window by its title bar (and move it with arrow keys when the title bar is focused). Default false. */
  draggable?: boolean;
  /** Starting offset in px when draggable. Default { x: 0, y: 0 }. */
  defaultPosition?: { x: number; y: number };
  /** Show a minimize button that folds the body away. Default true. */
  minimizable?: boolean;
  /** Show a maximize button that fills the positioned parent. Default false. */
  maximizable?: boolean;
  /** Show a close button. Default true when onClose is set. */
  closable?: boolean;
  /** Called by the close button. Without it the window hides itself. */
  onClose?: () => void;
  /** Controlled minimized state. */
  minimized?: boolean;
  onMinimizedChange?: (minimized: boolean) => void;
}
const glyphs = {
  min: <path d="M3 9h6" />,
  max: <rect x="2.5" y="2.5" width="7" height="7" />,
  restore: <path d="M4 2.5h5.5V8M2.5 4.5h5v5h-5z" />,
  close: <path d="m3 3 6 6M9 3l-6 6" />,
} as const;
/**
 * A desktop-style window with retro chrome: beveled or striped title bar, minimize, maximize and
 * close, an optional status bar, and dragging by the title bar with pointer or arrow keys. The
 * title bar dims when focus leaves the window, like a real inactive window.
 */
export const RetroWindow = React.forwardRef<HTMLElement, RetroWindowProps>(function RetroWindow(
  {
    children,
    title = "Untitled",
    icon,
    variant = "classic",
    status,
    draggable = false,
    defaultPosition,
    minimizable = true,
    maximizable = false,
    closable,
    onClose,
    minimized: minimizedProp,
    onMinimizedChange,
    className,
    style,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const titleId = React.useId();
  const bodyId = React.useId();
  const [pos, setPos] = React.useState(() => defaultPosition ?? { x: 0, y: 0 });
  const [minInner, setMinInner] = React.useState(false);
  const [maximized, setMaximized] = React.useState(false);
  const [closed, setClosed] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const drag = React.useRef<{ id: number; sx: number; sy: number; ox: number; oy: number } | null>(null);
  const minimized = minimizedProp ?? minInner;
  const setMinimized = (v: boolean) => {
    if (minimizedProp === undefined) setMinInner(v);
    onMinimizedChange?.(v);
  };
  const canDrag = draggable && !maximized;
  const showClose = closable ?? true;
  if (closed) return null;
  const classic = variant === "classic";
  const bevelOut = "shadow-[inset_-1px_-1px_0_color-mix(in_oklab,var(--pui-foreground)_45%,transparent),inset_1px_1px_0_color-mix(in_oklab,var(--pui-background)_95%,white),inset_-2px_-2px_0_color-mix(in_oklab,var(--pui-foreground)_20%,transparent)]";
  const button = (label: string, glyph: React.ReactNode, onClick: () => void, extra?: Record<string, unknown>) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      onPointerDown={(e) => e.stopPropagation()}
      {...extra}
      className={cn(
        controlReset,
        focusRing,
        "grid size-5 cursor-pointer place-items-center text-pui-foreground",
        classic ? cn("rounded-none bg-pui-muted active:shadow-none", bevelOut) : "rounded-[3px] border border-pui-foreground/50 bg-pui-background hover:bg-pui-muted",
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className={cn(blockReset, "size-3")} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="square">
        {glyph}
      </svg>
    </button>
  );
  return (
    <motion.section
      ref={ref}
      aria-labelledby={titleId}
      data-variant={variant}
      data-state={minimized ? "minimized" : maximized ? "maximized" : "normal"}
      initial={reduced ? false : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1, x: maximized ? 0 : pos.x, y: maximized ? 0 : pos.y }}
      transition={reduced || dragging ? { duration: 0 } : springs.snappy}
      {...(props as Record<string, unknown>)}
      onFocus={(e: React.FocusEvent<HTMLElement>) => {
        onFocus?.(e);
        setFocused(true);
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      style={style}
      className={cn(
        blockReset,
        "flex min-w-56 flex-col text-sm text-pui-foreground",
        maximized && "absolute inset-0 z-20 w-auto",
        classic ? cn("rounded-none bg-pui-muted p-[3px]", bevelOut, "outline outline-1 outline-pui-foreground/60") : "overflow-hidden rounded-pui-md border border-pui-foreground/70 bg-pui-background shadow-[3px_3px_0_color-mix(in_oklab,var(--pui-foreground)_35%,transparent)]",
        className,
      )}
    >
      <div
        role={canDrag ? "application" : undefined}
        tabIndex={canDrag ? 0 : undefined}
        aria-roledescription={canDrag ? "draggable title bar" : undefined}
        aria-label={canDrag ? "Move window with arrow keys" : undefined}
        onDoubleClick={() => maximizable && setMaximized((m) => !m)}
        onPointerDown={(e) => {
          if (!canDrag || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
          setDragging(true);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          setPos({ x: d.ox + e.clientX - d.sx, y: d.oy + e.clientY - d.sy });
        }}
        onPointerUp={() => {
          drag.current = null;
          setDragging(false);
        }}
        onPointerCancel={() => {
          drag.current = null;
          setDragging(false);
        }}
        onKeyDown={(e) => {
          if (!canDrag) return;
          const step = e.shiftKey ? 20 : 4;
          const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
          if (!move) return;
          e.preventDefault();
          setPos((p) => ({ x: p.x + move[0]!, y: p.y + move[1]! }));
        }}
        className={cn(
          blockReset,
          focusRing,
          "flex h-8 select-none items-center gap-2 px-1.5",
          canDrag && "cursor-grab touch-none active:cursor-grabbing",
          classic
            ? focused
              ? "bg-[linear-gradient(90deg,var(--pui-primary),color-mix(in_oklab,var(--pui-primary)_55%,var(--pui-chart-2)))] text-pui-primary-foreground"
              : "bg-[linear-gradient(90deg,color-mix(in_oklab,var(--pui-muted-foreground)_70%,transparent),color-mix(in_oklab,var(--pui-muted-foreground)_40%,transparent))] text-pui-background"
            : cn(
                "border-b border-pui-foreground/70 bg-pui-background",
                focused &&
                  "bg-[repeating-linear-gradient(to_bottom,color-mix(in_oklab,var(--pui-foreground)_55%,transparent)_0_1px,transparent_1px_3px)] bg-[length:100%_60%] bg-center bg-no-repeat",
              ),
        )}
      >
        {!classic && showClose ? button("Close", glyphs.close, () => (onClose ? onClose() : setClosed(true))) : null}
        {icon ? <span aria-hidden="true" className={cn(blockReset, "grid size-4 shrink-0 place-items-center")}>{icon}</span> : null}
        <span
          id={titleId}
          className={cn(
            blockReset,
            "min-w-0 flex-1 truncate font-semibold tracking-tight",
            !classic && "mx-auto flex-none bg-pui-background px-2 text-center",
          )}
        >
          {title}
        </span>
        <span className={cn(blockReset, "flex shrink-0 items-center gap-0.5")}>
          {minimizable ? button(minimized ? "Restore" : "Minimize", minimized ? glyphs.restore : glyphs.min, () => setMinimized(!minimized), { "aria-expanded": !minimized, "aria-controls": bodyId }) : null}
          {maximizable ? button(maximized ? "Restore size" : "Maximize", maximized ? glyphs.restore : glyphs.max, () => setMaximized((m) => !m)) : null}
          {classic && showClose ? <span className={cn(blockReset, "ml-0.5")}>{button("Close", glyphs.close, () => (onClose ? onClose() : setClosed(true)))}</span> : null}
        </span>
      </div>
      <motion.div
        id={bodyId}
        hidden={minimized}
        initial={false}
        animate={minimized ? { opacity: 0 } : { opacity: 1 }}
        transition={reduced ? { duration: 0 } : { duration: 0.18 }}
        className={cn(
          blockReset,
          "min-h-0 flex-1 overflow-auto",
          classic ? "mt-[3px] bg-pui-background p-3 shadow-[inset_1px_1px_0_color-mix(in_oklab,var(--pui-foreground)_45%,transparent),inset_-1px_-1px_0_white]" : "p-3",
        )}
      >
        {children}
      </motion.div>
      {status && !minimized ? (
        <div
          className={cn(
            blockReset,
            "flex items-center gap-2 px-2 py-1 text-xs text-pui-muted-foreground",
            classic ? "mt-[3px] shadow-[inset_1px_1px_0_color-mix(in_oklab,var(--pui-foreground)_30%,transparent),inset_-1px_-1px_0_white]" : "border-t border-pui-foreground/30",
          )}
        >
          {status}
        </div>
      ) : null}
    </motion.section>
  );
});
