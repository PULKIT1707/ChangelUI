"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { EllipsisIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useIsomorphicLayoutEffect, useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";

export interface OverflowToolbarAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Higher stays visible longer. Default 0; ties keep their order. */
  priority?: number;
  onSelect?: () => void;
  /** Makes the action a toggle button (aria-pressed) and a checkbox item in the menu. */
  pressed?: boolean;
  disabled?: boolean;
  /** Default "neutral". */
  tone?: "neutral" | "danger";
  /** Shortcut hint shown in the More menu, e.g. "⌘B". */
  shortcut?: string;
}

export interface OverflowToolbarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  actions: OverflowToolbarAction[];
  /** Toolbar name. Default "Toolbar". */
  label?: string;
  /** More button name. Default "More actions". */
  moreLabel?: string;
  /** Show text next to icons. Actions without an icon always show text. Default true. */
  showLabels?: boolean;
  /** Default "md". */
  size?: "sm" | "md";
  /** Fires with the ids that moved into the More menu. */
  onOverflowChange?: (hidden: string[]) => void;
}

const sizes = {
  sm: { btn: "h-8 gap-1.5 px-2 text-xs", icon: "size-8", svg: "[&_svg]:size-3.5" },
  md: { btn: "h-9 gap-2 px-2.5 text-sm", icon: "size-9", svg: "[&_svg]:size-4" },
} as const;

function sameIds(a: string[], b: string[]) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

/**
 * Priority-plus toolbar: it measures itself and, as space shrinks, moves the lowest-priority actions
 * into a More menu (with a count badge) instead of wrapping or clipping. Arrow keys move focus
 * between buttons (roving tabindex).
 */
export const OverflowToolbar = React.forwardRef<HTMLDivElement, OverflowToolbarProps>(function OverflowToolbar(
  { actions, label = "Toolbar", moreLabel = "More actions", showLabels = true, size = "md", onOverflowChange, className, onKeyDown, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const s = sizes[size];
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const measureRef = React.useRef<HTMLDivElement | null>(null);
  const [hidden, setHidden] = React.useState<string[]>([]);
  const hiddenRef = React.useRef<string[]>([]);
  const [active, setActive] = React.useState(0);
  const onOverflowRef = useLatestRef(onOverflowChange);
  const actionsRef = useLatestRef(actions);

  const setRefs = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const signature = actions.map((a) => `${a.id}:${a.priority ?? 0}:${a.label}`).join("|");
  const recompute = React.useCallback(() => {
    const root = rootRef.current;
    const measure = measureRef.current;
    if (!root || !measure) return;
    const actions = actionsRef.current;
    const style = getComputedStyle(root);
    const avail = root.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const gap = parseFloat(getComputedStyle(measure).columnGap) || 0;
    const nodes = [...measure.querySelectorAll<HTMLElement>("[data-measure]")];
    const widths = new Map(nodes.map((n) => [n.dataset.measure ?? "", n.getBoundingClientRect().width]));
    const moreW = widths.get("__more") ?? 36;
    const all = actions.reduce((sum, a, i) => sum + (widths.get(a.id) ?? 0) + (i ? gap : 0), 0);
    let next: string[] = [];
    if (all > avail + 0.5) {
      const ranked = actions.map((a, i) => ({ a, i })).sort((x, y) => (y.a.priority ?? 0) - (x.a.priority ?? 0) || x.i - y.i);
      let used = moreW;
      const keep = new Set<string>();
      for (const { a } of ranked) {
        const w = (widths.get(a.id) ?? 0) + gap;
        if (used + w > avail + 0.5) break;
        used += w;
        keep.add(a.id);
      }
      next = actions.filter((a) => !keep.has(a.id)).map((a) => a.id);
    }
    if (sameIds(hiddenRef.current, next)) return;
    hiddenRef.current = next;
    setHidden(next);
    onOverflowRef.current?.(next);
  }, [actionsRef, onOverflowRef]);

  useIsomorphicLayoutEffect(() => {
    recompute();
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => recompute());
    ro.observe(root);
    return () => ro.disconnect();
  }, [signature, showLabels, size, recompute]);

  const hiddenSet = new Set(hidden);
  const visible = actions.filter((a) => !hiddenSet.has(a.id));
  const overflow = actions.filter((a) => hiddenSet.has(a.id));
  const focusCount = visible.length + (overflow.length ? 1 : 0);
  const current = Math.min(active, Math.max(0, focusCount - 1));

  const focusAt = (i: number) => {
    const items = rootRef.current?.querySelectorAll<HTMLElement>("[data-toolbar-item]");
    if (!items?.length) return;
    const idx = (i + items.length) % items.length;
    setActive(idx);
    items[idx]?.focus();
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const target = e.target as HTMLElement;
    if (!target.hasAttribute("data-toolbar-item")) return;
    const items = [...(rootRef.current?.querySelectorAll<HTMLElement>("[data-toolbar-item]") ?? [])];
    const idx = items.indexOf(target);
    if (e.key === "ArrowRight") focusAt(idx + 1);
    else if (e.key === "ArrowLeft") focusAt(idx - 1);
    else if (e.key === "Home") focusAt(0);
    else if (e.key === "End") focusAt(items.length - 1);
    else return;
    e.preventDefault();
  };

  const btnClass = (a: OverflowToolbarAction, iconOnly: boolean) =>
    cn(
      controlReset,
      focusRing,
      "inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap rounded-pui-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
      s.svg,
      iconOnly ? s.icon : s.btn,
      a.tone === "danger" ? "text-pui-danger hover:bg-pui-danger/10" : "text-pui-foreground hover:bg-pui-muted",
      a.pressed && "bg-pui-primary/12 text-pui-primary hover:bg-pui-primary/18",
    );
  const content = (a: OverflowToolbarAction) => {
    const iconOnly = Boolean(a.icon) && !showLabels;
    return (
      <>
        {a.icon ? <span aria-hidden="true" className="inline-flex shrink-0">{a.icon}</span> : null}
        {iconOnly ? null : <span>{a.label}</span>}
      </>
    );
  };

  return (
    <div
      ref={setRefs}
      role="toolbar"
      aria-label={label}
      aria-orientation="horizontal"
      onKeyDown={onKey}
      {...props}
      className={cn(
        blockReset,
        "relative flex w-full min-w-0 items-center gap-1 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface p-1 shadow-pui-sm",
        className,
      )}
    >
      {/* Offscreen measuring row: natural width of every action and of the More button. */}
      <div ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 flex gap-1 whitespace-nowrap">
        {actions.map((a) => (
          <span key={a.id} data-measure={a.id} className={btnClass(a, Boolean(a.icon) && !showLabels)}>
            {content(a)}
          </span>
        ))}
        <span data-measure="__more" className={cn(btnClass({ id: "", label: "" }, false), "gap-1 px-2")}>
          <EllipsisIcon />
          <span className="min-w-4 text-xs">9</span>
        </span>
      </div>
      <AnimatePresence initial={false} mode="popLayout">
        {visible.map((a, i) => {
          const iconOnly = Boolean(a.icon) && !showLabels;
          return (
            <motion.button
              key={a.id}
              type="button"
              data-toolbar-item=""
              layout={reduced ? false : "position"}
              initial={reduced ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.9 }}
              transition={springs.snappy}
              tabIndex={i === current ? 0 : -1}
              aria-label={iconOnly ? a.label : undefined}
              title={iconOnly ? a.label : undefined}
              aria-pressed={a.pressed === undefined ? undefined : a.pressed}
              disabled={a.disabled}
              onFocus={() => setActive(i)}
              onClick={() => a.onSelect?.()}
              className={btnClass(a, iconOnly)}
            >
              {content(a)}
            </motion.button>
          );
        })}
      </AnimatePresence>
      {overflow.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            data-toolbar-item=""
            tabIndex={current === visible.length ? 0 : -1}
            aria-label={`${moreLabel} (${overflow.length})`}
            title={moreLabel}
            onFocus={() => setActive(visible.length)}
            className={cn(btnClass({ id: "", label: "" }, false), "ml-auto gap-1 px-2 data-[state=open]:bg-pui-muted")}
          >
            <EllipsisIcon aria-hidden="true" />
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={overflow.length}
                aria-hidden="true"
                initial={reduced ? false : { y: -6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { y: 6, opacity: 0 }}
                transition={springs.snappy}
                className="inline-grid min-w-4 place-items-center rounded-full bg-pui-primary/12 px-1 text-[0.7rem] tabular-nums leading-4 text-pui-primary"
              >
                {overflow.length}
              </motion.span>
            </AnimatePresence>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            {overflow.map((a) =>
              a.pressed === undefined ? (
                <DropdownMenuItem
                  key={a.id}
                  icon={a.icon}
                  shortcut={a.shortcut}
                  disabled={a.disabled}
                  tone={a.tone}
                  onSelect={() => a.onSelect?.()}
                >
                  {a.label}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuCheckboxItem
                  key={a.id}
                  icon={a.icon}
                  shortcut={a.shortcut}
                  disabled={a.disabled}
                  checked={a.pressed}
                  onCheckedChange={() => a.onSelect?.()}
                >
                  {a.label}
                </DropdownMenuCheckboxItem>
              ),
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
});
