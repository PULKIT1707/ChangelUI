"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { fieldClasses } from "../lib/field-styles";
import { EllipsisIcon, PlusIcon, RotateCcwIcon, StarIcon } from "../lib/icons";
import { durations, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useControllableState } from "../hooks/use-controllable-state";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";

export interface SavedView {
  id: string;
  name: string;
  /** Row count shown in the tab. */
  count?: number;
  /** Built-in views can't be renamed or deleted. */
  locked?: boolean;
}

export interface SavedViewsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  views: readonly SavedView[];
  /** Controlled active view id. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** The table's filters, sort or columns differ from the active view's saved state. */
  dirty?: boolean;
  /** Overwrite the active view with the current state. */
  onSave?: (id: string) => void;
  /** Save the current state as a new view. Return the new id to switch to it. */
  onSaveAs?: (name: string) => string | void;
  /** Throw away unsaved changes. */
  onReset?: () => void;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
  /** The view that opens by default, marked with a star. */
  defaultViewId?: string;
  onDefaultViewChange?: (id: string) => void;
  /** Accessible name of the tab list. Default "Saved views". */
  label?: string;
}

type Editing = { mode: "rename"; id: string } | { mode: "new" } | null;

function NameField({ initial, onDone, label }: { initial: string; onDone: (name: string | null) => void; label: string }) {
  const [name, setName] = React.useState(initial);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const done = React.useRef(false);
  React.useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);
  const finish = (value: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(value);
  };
  return (
    <input
      ref={inputRef}
      aria-label={label}
      value={name}
      maxLength={48}
      onChange={(event) => setName(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          finish(name.trim() || null);
        } else if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          finish(null);
        }
      }}
      onBlur={() => finish(name.trim() || null)}
      className={cn(fieldClasses, "h-7 w-36 px-2 text-sm")}
    />
  );
}

/**
 * Saved views for a data table as tabs: each view has a count, the active one shows a dot when
 * the table drifts from what was saved, with Reset, Save and Save as new; views can be renamed
 * inline (double-click or F2), starred as the default and deleted.
 */
export const SavedViews = React.forwardRef<HTMLDivElement, SavedViewsProps>(function SavedViews(
  {
    views,
    value: valueProp,
    defaultValue,
    onValueChange,
    dirty = false,
    onSave,
    onSaveAs,
    onReset,
    onRename,
    onDelete,
    defaultViewId,
    onDefaultViewChange,
    label = "Saved views",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue: defaultValue ?? defaultViewId ?? views[0]?.id ?? "", onChange: onValueChange });
  const [editing, setEditing] = React.useState<Editing>(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const menuRef = React.useRef<HTMLDivElement>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  const active = views.find((v) => v.id === value) ?? views[0];

  const focusTab = (viewId: string) => requestAnimationFrame(() => tabRefs.current.get(viewId)?.focus());

  React.useEffect(() => {
    if (!menuOpen) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
    const close = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node) && !menuButtonRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menuOpen]);

  const onTabKey = (event: React.KeyboardEvent, index: number) => {
    let next: SavedView | undefined;
    if (event.key === "ArrowRight") next = views[(index + 1) % views.length];
    else if (event.key === "ArrowLeft") next = views[(index - 1 + views.length) % views.length];
    else if (event.key === "Home") next = views[0];
    else if (event.key === "End") next = views[views.length - 1];
    else if (event.key === "F2" && onRename && !views[index]!.locked) {
      event.preventDefault();
      setEditing({ mode: "rename", id: views[index]!.id });
      return;
    } else return;
    event.preventDefault();
    if (next) {
      setValue(next.id);
      focusTab(next.id);
    }
  };

  const closeMenu = (refocus = true) => {
    setMenuOpen(false);
    if (refocus) menuButtonRef.current?.focus();
  };
  const onMenuKey = (event: React.KeyboardEvent) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "ArrowDown") items[(at + 1) % items.length]?.focus();
    else if (event.key === "ArrowUp") items[(at - 1 + items.length) % items.length]?.focus();
    else if (event.key === "Escape" || event.key === "Tab") closeMenu(event.key === "Escape");
    else return;
    if (event.key !== "Tab") event.preventDefault();
  };

  const canEdit = !!active && !active.locked;
  const menuItems: { key: "rename" | "default" | "delete"; label: string; disabled: boolean; danger?: boolean }[] = [];
  if (onRename) menuItems.push({ key: "rename", label: "Rename", disabled: !canEdit });
  if (onDefaultViewChange) menuItems.push({ key: "default", label: active?.id === defaultViewId ? "Default view" : "Set as default", disabled: active?.id === defaultViewId });
  if (onDelete) menuItems.push({ key: "delete", label: "Delete view", disabled: !canEdit, danger: true });

  const runItem = (key: "rename" | "default" | "delete") => {
    closeMenu(key === "default");
    if (!active) return;
    if (key === "rename") setEditing({ mode: "rename", id: active.id });
    else if (key === "default") onDefaultViewChange?.(active.id);
    else {
      const rest = views.filter((v) => v.id !== active.id);
      const fallback = rest.find((v) => v.id === defaultViewId) ?? rest[0];
      onDelete?.(active.id);
      if (fallback) {
        setValue(fallback.id);
        focusTab(fallback.id);
      }
    }
  };

  const transition = reduced ? { duration: 0 } : springs.snappy;

  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full flex-wrap items-center gap-x-3 gap-y-2 border-b border-pui-border text-sm", className)}>
      <div role="tablist" aria-label={label} className={cn(blockReset, "-mb-px flex min-w-0 items-center gap-0.5 overflow-x-auto")}>
        {views.map((view, index) => {
          const selected = view.id === active?.id;
          if (editing?.mode === "rename" && editing.id === view.id) {
            return (
              <span key={view.id} className={cn(blockReset, "px-1 py-1.5")}>
                <NameField
                  initial={view.name}
                  label={`Rename ${view.name}`}
                  onDone={(name) => {
                    setEditing(null);
                    if (name && name !== view.name) onRename?.(view.id, name);
                    focusTab(view.id);
                  }}
                />
              </span>
            );
          }
          return (
            <button
              key={view.id}
              ref={(el) => {
                if (el) tabRefs.current.set(view.id, el);
                else tabRefs.current.delete(view.id);
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setValue(view.id)}
              onDoubleClick={() => onRename && !view.locked && setEditing({ mode: "rename", id: view.id })}
              onKeyDown={(event) => onTabKey(event, index)}
              className={cn(
                controlReset,
                focusRing,
                "relative inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-t-pui-md px-3 whitespace-nowrap transition-colors",
                selected ? "font-medium text-pui-foreground" : "text-pui-muted-foreground hover:text-pui-foreground",
              )}
            >
              {view.id === defaultViewId ? <StarIcon className="size-3 fill-current text-pui-warning-text" aria-label="Default view" /> : null}
              {view.name}
              {view.count != null ? (
                <span className={cn(blockReset, "rounded-pui-full bg-pui-muted px-1.5 text-[11px] leading-[18px] text-pui-muted-foreground tabular-nums")}>{view.count.toLocaleString()}</span>
              ) : null}
              {selected && dirty ? (
                <motion.span
                  initial={reduced ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={transition}
                  className={cn(blockReset, "size-1.5 rounded-pui-full bg-pui-warning")}
                >
                  <span className="sr-only">, unsaved changes</span>
                </motion.span>
              ) : null}
              {selected ? (
                <motion.span layoutId={reduced ? undefined : `${id}-bar`} transition={transition} aria-hidden="true" className={cn(blockReset, "absolute inset-x-2 bottom-0 h-0.5 rounded-pui-full bg-pui-primary")} />
              ) : null}
            </button>
          );
        })}
        {onSaveAs ? (
          editing?.mode === "new" ? (
            <span className={cn(blockReset, "px-1 py-1.5")}>
              <NameField
                initial={active ? `${active.name} copy` : "New view"}
                label="New view name"
                onDone={(name) => {
                  setEditing(null);
                  if (!name) return;
                  const newId = onSaveAs(name);
                  if (newId) {
                    setValue(newId);
                    focusTab(newId);
                  }
                }}
              />
            </span>
          ) : (
            <button
              type="button"
              aria-label="Save as new view"
              onClick={() => setEditing({ mode: "new" })}
              className={cn(controlReset, focusRing, "ml-1 grid size-7 shrink-0 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
            >
              <PlusIcon className="size-4" aria-hidden="true" />
            </button>
          )
        ) : null}
      </div>

      <div className={cn(blockReset, "ml-auto flex items-center gap-1.5 pb-1.5")}>
        <AnimatePresence initial={false}>
          {dirty ? (
            <motion.div
              key="dirty"
              initial={reduced ? false : { opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: 8, transition: { duration: durations.fast } }}
              transition={transition}
              className={cn(blockReset, "flex items-center gap-1.5")}
              role="group"
              aria-label="Unsaved changes"
            >
              <span className={cn(blockReset, "hidden text-xs text-pui-muted-foreground sm:inline")}>Unsaved changes</span>
              {onReset ? (
                <Button size="sm" variant="ghost" tone="neutral" onClick={onReset} leadingIcon={<RotateCcwIcon className="size-3.5" aria-hidden="true" />}>
                  Reset
                </Button>
              ) : null}
              {onSaveAs ? (
                <Button size="sm" variant="outline" tone="neutral" onClick={() => setEditing({ mode: "new" })}>
                  Save as new
                </Button>
              ) : null}
              {onSave && canEdit ? (
                <Button size="sm" onClick={() => active && onSave(active.id)}>
                  Save
                </Button>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
        {menuItems.length ? (
          <span className={cn(blockReset, "relative")}>
            <button
              ref={menuButtonRef}
              type="button"
              aria-label={`${active?.name ?? "View"} options`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? `${id}-menu` : undefined}
              onClick={() => setMenuOpen((o) => !o)}
              className={cn(controlReset, focusRing, "grid size-8 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
            >
              <EllipsisIcon className="size-4" aria-hidden="true" />
            </button>
            {menuOpen ? (
              <motion.div
                ref={menuRef}
                id={`${id}-menu`}
                role="menu"
                aria-label={`${active?.name ?? "View"} options`}
                onKeyDown={onMenuKey}
                initial={reduced ? false : { opacity: 0, y: -4, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={reduced ? { duration: 0 } : { duration: durations.fast }}
                className={cn(blockReset, "absolute top-full right-0 z-20 mt-1 min-w-40 origin-top-right rounded-pui-lg border border-pui-border bg-pui-surface p-1 text-pui-surface-foreground shadow-pui-lg")}
              >
                {menuItems.map((item) => (
                  <div
                    key={item.key}
                    role="menuitem"
                    tabIndex={-1}
                    aria-disabled={item.disabled || undefined}
                    onClick={() => {
                      if (!item.disabled) runItem(item.key);
                    }}
                    onKeyDown={(event) => {
                      if ((event.key === "Enter" || event.key === " ") && !item.disabled) {
                        event.preventDefault();
                        runItem(item.key);
                      }
                    }}
                    className={cn(
                      blockReset,
                      "cursor-pointer rounded-pui-md px-2.5 py-1.5 text-sm outline-hidden focus:bg-pui-muted",
                      item.danger ? "text-pui-danger-text" : "text-pui-foreground",
                      item.disabled && "cursor-not-allowed opacity-50",
                    )}
                  >
                    {item.label}
                  </div>
                ))}
              </motion.div>
            ) : null}
          </span>
        ) : null}
      </div>
    </div>
  );
});
