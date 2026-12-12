"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useClickOutside } from "../hooks/use-click-outside";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronDownIcon, PlusIcon, XIcon } from "../lib/icons";
import { toIdPart } from "../lib/ids";
import { easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface EditorTab {
  id: string;
  title: string;
  /** Small leading icon; pinned tabs show only this. */
  icon?: React.ReactNode;
  /** Unsaved changes: a dot that turns into the close button on hover or focus. */
  dirty?: boolean;
  /** Pinned tabs sit first, stay compact and can't be closed. */
  pinned?: boolean;
  /** Default true (false for pinned tabs). */
  closable?: boolean;
  /** Tooltip, e.g. the full path. */
  description?: string;
}

export interface EditorTabsProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "defaultValue" | "onChange" | "children"> {
  tabs: EditorTab[];
  /** Active tab id. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Called after the active tab has moved to a neighbor; remove the tab from `tabs` here. */
  onClose?: (id: string, tab: EditorTab) => void;
  /** Shows a "+" button. */
  onNew?: () => void;
  /** Content of the active tab, rendered in the tabpanel. */
  children?: React.ReactNode;
  /** Accessible name of the tab list. Default "Open documents". */
  label?: string;
  /** Override any label. */
  labels?: Partial<Record<"close" | "allTabs" | "new" | "unsaved", string>>;
}

const defaultLabels = { close: "Close {title}", allTabs: "All tabs", new: "New tab", unsaved: "unsaved changes" };

/**
 * Document tabs for apps with many open things (editors, query consoles, records): unsaved tabs
 * show a dot that becomes the close button on hover or focus, middle-click and Delete close,
 * pinned tabs stay compact at the start, the strip scrolls with edge fades and an all-tabs menu,
 * and closing the active tab hands focus to its neighbor.
 */
export const EditorTabs = React.forwardRef<HTMLDivElement, EditorTabsProps>(function EditorTabs(
  { tabs, value: valueProp, defaultValue, onValueChange, onClose, onNew, children, label = "Open documents", labels, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaultLabels, ...labels };
  const id = React.useId();
  const ordered = React.useMemo(() => [...tabs.filter((t) => t.pinned), ...tabs.filter((t) => !t.pinned)], [tabs]);
  const [valueState, setValue] = useControllableState<string>({
    value: valueProp,
    defaultValue: defaultValue ?? tabs[0]?.id ?? "",
    onChange: onValueChange,
  });
  const active = ordered.some((t) => t.id === valueState) ? valueState : (ordered[0]?.id ?? "");
  const stripRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const [edges, setEdges] = React.useState({ start: false, end: false });
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  const tabId = (key: string) => `${id}-tab-${toIdPart(key)}`;
  const panelId = `${id}-panel`;

  const measure = React.useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const start = Math.abs(el.scrollLeft) > 1;
    const end = max - Math.abs(el.scrollLeft) > 1;
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);
  React.useEffect(() => {
    const el = stripRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);
  // Keep the active tab in view without scrolling the page.
  React.useEffect(() => {
    const strip = stripRef.current;
    const tab = tabRefs.current.get(active)?.parentElement;
    if (!strip || !tab) return;
    const left = tab.offsetLeft;
    const right = left + tab.offsetWidth;
    if (left < strip.scrollLeft) strip.scrollTo({ left: left - 8, behavior: reduced ? "auto" : "smooth" });
    else if (right > strip.scrollLeft + strip.clientWidth)
      strip.scrollTo({ left: right - strip.clientWidth + 8, behavior: reduced ? "auto" : "smooth" });
    measure();
  }, [active, ordered.length, reduced, measure]);
  useClickOutside([menuRef, menuButtonRef], () => setMenuOpen(false), { enabled: menuOpen });

  const select = (key: string, focus = false) => {
    setValue(key);
    if (focus) tabRefs.current.get(key)?.focus();
  };
  const canClose = (t: EditorTab) => t.closable ?? !t.pinned;
  const close = (t: EditorTab) => {
    if (!canClose(t)) return;
    if (t.id === active) {
      const i = ordered.findIndex((o) => o.id === t.id);
      const next = ordered[i + 1] ?? ordered[i - 1];
      if (next) select(next.id, stripRef.current?.contains(document.activeElement) ?? false);
    }
    onClose?.(t.id, t);
  };
  const onTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, t: EditorTab) => {
    const i = ordered.findIndex((o) => o.id === t.id);
    const move = (to: number) => {
      const next = ordered[(to + ordered.length) % ordered.length];
      if (next) select(next.id, true);
    };
    if (e.key === "ArrowRight") move(i + 1);
    else if (e.key === "ArrowLeft") move(i - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(ordered.length - 1);
    else if (e.key === "Delete" || (e.key === "Backspace" && (e.metaKey || e.ctrlKey))) close(t);
    else return;
    e.preventDefault();
  };
  const onMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role=menuitemradio]") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
  };
  React.useEffect(() => {
    if (menuOpen) menuRef.current?.querySelector<HTMLButtonElement>("[aria-checked=true]")?.focus();
  }, [menuOpen]);

  const iconButton = cn(
    controlReset,
    focusRing,
    "grid size-7 shrink-0 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted hover:text-pui-foreground focus-visible:outline-offset-0",
  );

  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full min-w-0 flex-col", className)}>
      <div className={cn(blockReset, "relative flex items-stretch border-b border-pui-border bg-pui-muted/40")}>
        <div className={cn(blockReset, "relative flex min-w-0 flex-1")}>
        <div
          ref={stripRef}
          role="tablist"
          aria-label={label}
          aria-orientation="horizontal"
          onScroll={measure}
          className={cn(blockReset, "flex min-w-0 flex-1 items-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden")}
        >
          {ordered.map((t) => {
            const selected = t.id === active;
            const closable = canClose(t);
            return (
              <div
                key={t.id}
                role="presentation"
                data-state={selected ? "active" : "inactive"}
                data-dirty={t.dirty ? "" : undefined}
                data-pinned={t.pinned ? "" : undefined}
                onAuxClick={(e) => {
                  if (e.button === 1) {
                    e.preventDefault();
                    close(t);
                  }
                }}
                onMouseDown={(e) => {
                  if (e.button === 1) e.preventDefault();
                }}
                className={cn(
                  blockReset,
                  "group relative flex shrink-0 items-center border-e border-pui-border transition-colors duration-(--pui-duration-fast)",
                  selected ? "bg-pui-surface text-pui-surface-foreground" : "text-pui-muted-foreground hover:bg-pui-muted/60 hover:text-pui-foreground",
                )}
              >
                {selected ? (
                  <motion.span
                    aria-hidden="true"
                    layoutId={reduced ? undefined : `${id}-indicator`}
                    transition={springs.layout}
                    className={cn(blockReset, "absolute inset-x-0 top-0 h-0.5 bg-pui-primary")}
                  />
                ) : null}
                {selected ? <span aria-hidden="true" className={cn(blockReset, "absolute inset-x-0 -bottom-px h-px bg-pui-surface")} /> : null}
                <button
                  ref={(el) => {
                    if (el) tabRefs.current.set(t.id, el);
                    else tabRefs.current.delete(t.id);
                  }}
                  type="button"
                  role="tab"
                  id={tabId(t.id)}
                  aria-selected={selected}
                  aria-controls={selected && children !== undefined ? panelId : undefined}
                  aria-label={t.pinned || t.dirty ? `${t.title}${t.dirty ? `, ${text.unsaved}` : ""}` : undefined}
                  aria-keyshortcuts={closable ? "Delete" : undefined}
                  tabIndex={selected ? 0 : -1}
                  title={t.description ?? (t.pinned ? t.title : undefined)}
                  onClick={() => select(t.id)}
                  onKeyDown={(e) => onTabKeyDown(e, t)}
                  className={cn(
                    controlReset,
                    focusRing,
                    "flex h-9 cursor-pointer items-center gap-2 text-sm focus-visible:-outline-offset-2",
                    t.pinned ? "px-3" : "max-w-52 ps-3 pe-1",
                    selected && "font-medium",
                  )}
                >
                  {t.icon ? (
                    <span aria-hidden="true" className={cn(blockReset, "grid size-4 shrink-0 place-items-center [&>svg]:size-4")}>
                      {t.icon}
                    </span>
                  ) : t.pinned ? (
                    <span aria-hidden="true" className={cn(blockReset, "grid size-5 place-items-center rounded-pui-sm bg-pui-muted text-[0.65rem] font-semibold uppercase")}>
                      {t.title.slice(0, 1)}
                    </span>
                  ) : null}
                  {t.pinned ? null : <span className={cn(blockReset, "truncate")}>{t.title}</span>}
                </button>
                {closable ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={text.close.replace("{title}", t.title)}
                    onClick={() => close(t)}
                    className={cn(controlReset, "relative me-1.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-pui-sm hover:bg-pui-muted")}
                  >
                    {t.dirty ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          blockReset,
                          "size-2 rounded-pui-full bg-current transition-opacity duration-(--pui-duration-fast) group-focus-within:opacity-0 group-hover:opacity-0",
                        )}
                      />
                    ) : null}
                    <XIcon
                      aria-hidden="true"
                      className={cn(
                        "absolute size-3.5 transition-opacity duration-(--pui-duration-fast) group-focus-within:opacity-100 group-hover:opacity-100",
                        t.dirty || !selected ? "opacity-0" : "opacity-100",
                      )}
                    />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
        <span
          aria-hidden="true"
          className={cn(
            blockReset,
            "pointer-events-none absolute inset-y-0 start-0 w-6 bg-linear-to-r from-pui-background to-transparent transition-opacity duration-(--pui-duration-base) rtl:bg-linear-to-l",
            edges.start ? "opacity-100" : "opacity-0",
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            blockReset,
            "pointer-events-none absolute inset-y-0 end-0 w-8 bg-linear-to-l from-pui-background to-transparent transition-opacity duration-(--pui-duration-base) rtl:bg-linear-to-r",
            edges.end ? "opacity-100" : "opacity-0",
          )}
        />
        </div>
        <div className={cn(blockReset, "relative flex shrink-0 items-center gap-0.5 px-1.5")}>
          {onNew ? (
            <button type="button" aria-label={text.new} onClick={onNew} className={iconButton}>
              <PlusIcon aria-hidden="true" className="size-4" />
            </button>
          ) : null}
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={text.allTabs}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className={iconButton}
          >
            <ChevronDownIcon aria-hidden="true" className="size-4" />
          </button>
          <AnimatePresence>
            {menuOpen ? (
              <motion.div
                ref={menuRef}
                role="menu"
                aria-label={text.allTabs}
                onKeyDown={onMenuKeyDown}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.16, ease: easings.out }}
                className={cn(
                  blockReset,
                  "absolute end-1.5 top-[calc(100%+0.25rem)] z-30 max-h-72 w-60 origin-top-right overflow-auto rounded-pui-lg border border-pui-border bg-pui-surface p-1 shadow-pui-lg",
                )}
              >
                <ul className={cn(listReset)}>
                  {ordered.map((t) => (
                    <li key={t.id} role="none" className={cn(blockReset)}>
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={t.id === active}
                        onClick={() => {
                          setMenuOpen(false);
                          select(t.id, true);
                        }}
                        className={cn(
                          controlReset,
                          focusRing,
                          "flex w-full cursor-pointer items-center gap-2 rounded-pui-md px-2.5 py-1.5 text-start text-sm text-pui-surface-foreground hover:bg-pui-muted focus-visible:outline-offset-0",
                        )}
                      >
                        <span aria-hidden="true" className={cn(blockReset, "grid size-4 shrink-0 place-items-center")}>
                          {t.id === active ? <CheckIcon aria-hidden="true" className="size-4 text-pui-primary" /> : null}
                        </span>
                        <span className={cn(blockReset, "min-w-0 flex-1 truncate")}>{t.title}</span>
                        {t.dirty ? <span aria-hidden="true" className={cn(blockReset, "size-1.5 rounded-pui-full bg-pui-warning")} /> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
      {children !== undefined ? (
        <div
          role="tabpanel"
          id={panelId}
          aria-labelledby={active ? tabId(active) : undefined}
          tabIndex={0}
          className={cn(blockReset, focusRing, "min-h-0 flex-1 bg-pui-surface text-pui-surface-foreground focus-visible:-outline-offset-2")}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
});
