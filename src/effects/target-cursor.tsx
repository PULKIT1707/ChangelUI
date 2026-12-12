"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { composeEventHandlers } from "../lib/compose";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface TargetBox {
  left: number;
  top: number;
  width: number;
  height: number;
}
export interface TargetCursorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Elements the brackets snap to. Default "a[href], button:not(:disabled), [role=button], [data-cursor-target]". */
  selector?: string;
  /** Slowly spin the brackets while they float free. Default true. */
  spin?: boolean;
  /** Bracket color; any CSS color or token. Default var(--pui-foreground). */
  color?: string;
  /** Size of the free-floating brackets in px. Default 28. */
  size?: number;
  /** Space between a snapped target and the brackets in px. Default 6. */
  gap?: number;
  /** Hide the native cursor inside the area (fine pointers only). Default true. */
  hideCursor?: boolean;
}
const DEFAULT_SELECTOR = "a[href], button:not(:disabled), [role=button], [data-cursor-target]";
/** The bracket box around a target rect, both relative to the area. Exported for tests. */
export function targetCursorBox(target: TargetBox, gap: number): TargetBox {
  return { left: target.left - gap, top: target.top - gap, width: target.width + gap * 2, height: target.height + gap * 2 };
}
const corners = [
  "left-0 top-0 border-l-2 border-t-2 rounded-tl-[3px]",
  "right-0 top-0 border-r-2 border-t-2 rounded-tr-[3px]",
  "bottom-0 right-0 border-b-2 border-r-2 rounded-br-[3px]",
  "bottom-0 left-0 border-b-2 border-l-2 rounded-bl-[3px]",
];
/**
 * Corner brackets that follow the pointer and snap around the clickable thing under it, so people
 * see at a glance what will respond to a click. Wrap any area: links, buttons, [role=button] and
 * [data-cursor-target] elements are targets (or pass your own selector). The brackets spin slowly
 * while they float free. The overlay is aria-hidden and ignores pointer events. Touch pointers and
 * reduced motion keep the native cursor; reduced motion also drops the spin and the glide.
 */
export const TargetCursor = React.forwardRef<HTMLDivElement, TargetCursorProps>(function TargetCursor(
  {
    selector = DEFAULT_SELECTOR,
    spin = true,
    color = "var(--pui-foreground)",
    size = 28,
    gap = 6,
    hideCursor = true,
    onPointerMove,
    onPointerLeave,
    className,
    style,
    children,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const boxRef = React.useRef<HTMLSpanElement>(null);
  const frame = React.useRef(0);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const place = (box: TargetBox, snapped: boolean) => {
    frame.current = 0;
    const el = boxRef.current;
    if (!el) return;
    el.dataset.visible = "true";
    el.dataset.snapped = snapped ? "true" : "false";
    el.style.transform = `translate(${box.left}px, ${box.top}px)`;
    el.style.width = `${box.width}px`;
    el.style.height = `${box.height}px`;
  };
  return (
    <div
      ref={ref}
      {...props}
      onPointerMove={composeEventHandlers(onPointerMove, (event) => {
        if (event.pointerType === "touch") return;
        const area = event.currentTarget;
        const rect = area.getBoundingClientRect();
        const hit = event.target instanceof Element ? event.target.closest(selector) : null;
        let box: TargetBox;
        const snapped = !!hit && hit !== area && area.contains(hit);
        if (snapped) {
          const t = hit.getBoundingClientRect();
          box = targetCursorBox({ left: t.left - rect.left, top: t.top - rect.top, width: t.width, height: t.height }, gap);
        } else {
          box = { left: event.clientX - rect.left - size / 2, top: event.clientY - rect.top - size / 2, width: size, height: size };
        }
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => place(box, snapped));
      })}
      onPointerLeave={composeEventHandlers(onPointerLeave, () => {
        cancelAnimationFrame(frame.current);
        if (boxRef.current) boxRef.current.dataset.visible = "false";
      })}
      style={{ "--pui-target-cursor": color, ...style } as React.CSSProperties}
      className={cn(
        blockReset,
        "relative",
        hideCursor && !reduced && "[@media(pointer:fine)]:cursor-none [@media(pointer:fine)]:[&_*]:cursor-none",
        className,
      )}
    >
      {children}
      <span
        ref={boxRef}
        aria-hidden="true"
        data-pui-target-cursor=""
        data-visible="false"
        data-snapped="false"
        className={cn(
          blockReset,
          "group/tc pointer-events-none absolute left-0 top-0 z-20 opacity-0 data-[visible=true]:opacity-100",
          !reduced && "transition-[transform,width,height,opacity] duration-150 ease-pui-out",
        )}
        style={{ width: size, height: size }}
      >
        <span
          className={cn(
            blockReset,
            "absolute inset-0",
            spin && !reduced && "animate-[spin_4s_linear_infinite] group-data-[snapped=true]/tc:animate-none",
          )}
        >
          {corners.map((c) => (
            <span key={c} className={cn(blockReset, "absolute size-2.5 border-(--pui-target-cursor)", c)} />
          ))}
        </span>
        <span
          className={cn(
            blockReset,
            "absolute left-1/2 top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-pui-full bg-(--pui-target-cursor) group-data-[snapped=true]/tc:opacity-0",
          )}
        />
      </span>
    </div>
  );
});
