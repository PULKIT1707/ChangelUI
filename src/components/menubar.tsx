"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { CheckIcon, ChevronRightIcon } from "../lib/icons";
import { durations } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface MenubarActionItem {
  type?: "item";
  label: string;
  /** Shown on the right, e.g. "⌘S". Display only: wire the key handler yourself. */
  shortcut?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Red text for destructive actions. */
  danger?: boolean;
  onSelect?: () => void;
}
export interface MenubarCheckboxItem {
  type: "checkbox";
  label: string;
  shortcut?: string;
  disabled?: boolean;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}
export interface MenubarRadioGroup {
  type: "radio-group";
  /** Accessible name of the group, also shown as a small heading. */
  label?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly { value: string; label: string; shortcut?: string; disabled?: boolean }[];
}
export interface MenubarSubmenu {
  type: "submenu";
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  items: readonly MenubarItem[];
}
export interface MenubarSeparator {
  type: "separator";
}
export interface MenubarLabel {
  type: "label";
  label: string;
}
export type MenubarItem = MenubarActionItem | MenubarCheckboxItem | MenubarRadioGroup | MenubarSubmenu | MenubarSeparator | MenubarLabel;

export interface MenubarMenu {
  label: string;
  items: readonly MenubarItem[];
  disabled?: boolean;
}

export interface MenubarProps extends React.HTMLAttributes<HTMLDivElement> {
  menus: readonly MenubarMenu[];
  /** Accessible name of the bar. Default "Menu bar". */
  label?: string;
}

type Focus = "first" | "last" | "content";

interface PanelProps {
  items: readonly MenubarItem[];
  id: string;
  labelledBy: string;
  level: number;
  initialFocus: Focus;
  /** Activation: close every level and return focus to the bar. */
  onDone: () => void;
  /** Escape or ArrowLeft in a submenu: close this level. */
  onBack: () => void;
  /** ArrowLeft / ArrowRight that leaves the menu for the neighbouring bar item. */
  onSibling: (direction: 1 | -1) => void;
  onTab: () => void;
}

const itemBase = cn(
  blockReset,
  "flex min-h-8 cursor-pointer items-center gap-2 rounded-pui-md px-2 py-1.5 text-sm text-pui-foreground outline-hidden select-none",
  "focus:bg-pui-muted aria-expanded:bg-pui-muted",
);

function Shortcut({ value }: { value?: string }) {
  return value ? <span className={cn(blockReset, "ms-auto ps-6 text-xs tracking-wide text-pui-muted-foreground")}>{value}</span> : null;
}

function MenuPanel({ items, id, labelledBy, level, initialFocus, onDone, onBack, onSibling, onTab }: PanelProps) {
  const reduced = usePrefersReducedMotion();
  const panelRef = React.useRef<HTMLDivElement>(null);
  const [sub, setSub] = React.useState<{ index: number; focus: Focus } | null>(null);
  const itemRefs = React.useRef(new Map<number, HTMLDivElement>());

  const list = () => [...(panelRef.current?.querySelectorAll<HTMLElement>(`[data-menu-item="${id}"]:not([aria-disabled="true"])`) ?? [])];

  // Focus when the panel opens; callers key the panel by the requested focus so this runs once per request.
  React.useEffect(() => {
    const all = [...(panelRef.current?.querySelectorAll<HTMLElement>(`[data-menu-item="${id}"]:not([aria-disabled="true"])`) ?? [])];
    const target = initialFocus === "first" ? all[0] : initialFocus === "last" ? all[all.length - 1] : panelRef.current;
    target?.focus({ preventScroll: true });
  }, [id, initialFocus]);

  const closeSub = () => {
    const index = sub?.index;
    setSub(null);
    if (index != null) itemRefs.current.get(index)?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    // Nested panels handle their own keys first.
    if (event.defaultPrevented) return;
    const all = list();
    const active = document.activeElement as HTMLElement | null;
    const at = active ? all.indexOf(active) : -1;
    const focus = (el: HTMLElement | undefined) => el?.focus();
    switch (event.key) {
      case "ArrowDown":
        focus(all[(at + 1) % all.length]);
        break;
      case "ArrowUp":
        focus(all[at <= 0 ? all.length - 1 : at - 1]);
        break;
      case "Home":
        focus(all[0]);
        break;
      case "End":
        focus(all[all.length - 1]);
        break;
      case "ArrowRight": {
        const index = Number(active?.dataset.subIndex);
        if (active?.dataset.subIndex != null && !Number.isNaN(index)) setSub({ index, focus: "first" });
        else onSibling(1);
        break;
      }
      case "ArrowLeft":
        if (level > 0) onBack();
        else onSibling(-1);
        break;
      case "Escape":
        onBack();
        break;
      case "Tab":
        onTab();
        return;
      default:
        if (event.key.length === 1 && /\S/.test(event.key) && !event.metaKey && !event.ctrlKey && !event.altKey) {
          const char = event.key.toLowerCase();
          const ordered = [...all.slice(at + 1), ...all.slice(0, at + 1)];
          focus(ordered.find((el) => (el.dataset.label ?? "").toLowerCase().startsWith(char)));
          break;
        }
        return;
    }
    event.preventDefault();
  };

  const hover = (event: React.PointerEvent<HTMLElement>, subIndex: number | null) => {
    if (event.pointerType === "touch") return;
    const el = event.currentTarget;
    if (el.getAttribute("aria-disabled") !== "true" && document.activeElement !== el) el.focus({ preventScroll: true });
    if (subIndex == null) {
      if (sub) setSub(null);
    } else if (sub?.index !== subIndex) setSub({ index: subIndex, focus: "content" });
  };

  const activate = (event: React.KeyboardEvent, run: () => void) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      run();
    }
  };

  const nodes: React.ReactNode[] = [];
  items.forEach((item, index) => {
    const key = `${level}-${index}`;
    if (item.type === "separator") {
      nodes.push(<div key={key} role="separator" className={cn(blockReset, "-mx-1 my-1 h-px bg-pui-border")} />);
      return;
    }
    if (item.type === "label") {
      nodes.push(
        <div key={key} role="presentation" className={cn(blockReset, "px-2 pt-1.5 pb-1 text-xs font-medium text-pui-muted-foreground")}>
          {item.label}
        </div>,
      );
      return;
    }
    if (item.type === "radio-group") {
      nodes.push(
        <div key={key} role="group" aria-label={item.label} className={blockReset}>
          {item.label ? (
            <div aria-hidden="true" className={cn(blockReset, "px-2 pt-1.5 pb-1 text-xs font-medium text-pui-muted-foreground")}>
              {item.label}
            </div>
          ) : null}
          {item.options.map((option) => {
            const checked = option.value === item.value;
            const run = () => {
              if (option.disabled) return;
              item.onValueChange(option.value);
              onDone();
            };
            return (
              <div
                key={option.value}
                role="menuitemradio"
                aria-checked={checked}
                aria-disabled={option.disabled || undefined}
                tabIndex={-1}
                data-menu-item={id}
                data-label={option.label}
                onClick={run}
                onKeyDown={(event) => activate(event, run)}
                onPointerMove={(event) => hover(event, null)}
                className={cn(itemBase, option.disabled && "cursor-not-allowed opacity-50")}
              >
                <span aria-hidden="true" className={cn(blockReset, "grid size-4 shrink-0 place-items-center")}>
                  {checked ? <span className={cn(blockReset, "size-1.5 rounded-pui-full bg-pui-foreground")} /> : null}
                </span>
                {option.label}
                <Shortcut value={option.shortcut} />
              </div>
            );
          })}
        </div>,
      );
      return;
    }
    if (item.type === "checkbox") {
      const run = () => {
        if (item.disabled) return;
        item.onCheckedChange(!item.checked);
        onDone();
      };
      nodes.push(
        <div
          key={key}
          role="menuitemcheckbox"
          aria-checked={item.checked}
          aria-disabled={item.disabled || undefined}
          tabIndex={-1}
          data-menu-item={id}
          data-label={item.label}
          onClick={run}
          onKeyDown={(event) => activate(event, run)}
          onPointerMove={(event) => hover(event, null)}
          className={cn(itemBase, item.disabled && "cursor-not-allowed opacity-50")}
        >
          <span aria-hidden="true" className={cn(blockReset, "grid size-4 shrink-0 place-items-center")}>
            {item.checked ? <CheckIcon className="size-3.5" /> : null}
          </span>
          {item.label}
          <Shortcut value={item.shortcut} />
        </div>,
      );
      return;
    }
    if (item.type === "submenu") {
      const open = sub?.index === index;
      const subId = `${id}-s${index}`;
      nodes.push(
        <div key={key} className={cn(blockReset, "relative")}>
          <div
            ref={(el) => {
              if (el) itemRefs.current.set(index, el);
              else itemRefs.current.delete(index);
            }}
            id={`${subId}-trigger`}
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? subId : undefined}
            aria-disabled={item.disabled || undefined}
            tabIndex={-1}
            data-menu-item={id}
            data-label={item.label}
            data-sub-index={item.disabled ? undefined : index}
            onClick={() => !item.disabled && setSub({ index, focus: "first" })}
            onKeyDown={(event) => activate(event, () => !item.disabled && setSub({ index, focus: "first" }))}
            onPointerMove={(event) => !item.disabled && hover(event, index)}
            className={cn(itemBase, item.disabled && "cursor-not-allowed opacity-50")}
          >
            <span aria-hidden="true" className={cn(blockReset, "grid size-4 shrink-0 place-items-center text-pui-muted-foreground")}>
              {item.icon}
            </span>
            {item.label}
            <ChevronRightIcon aria-hidden="true" className="ms-auto size-3.5 text-pui-muted-foreground rtl:rotate-180" />
          </div>
          {open ? (
            <MenuPanel
              key={sub.focus}
              items={item.items}
              id={subId}
              labelledBy={`${subId}-trigger`}
              level={level + 1}
              initialFocus={sub.focus}
              onDone={onDone}
              onBack={closeSub}
              onSibling={onSibling}
              onTab={onTab}
            />
          ) : null}
        </div>,
      );
      return;
    }
    const run = () => {
      if (item.disabled) return;
      item.onSelect?.();
      onDone();
    };
    nodes.push(
      <div
        key={key}
        role="menuitem"
        aria-disabled={item.disabled || undefined}
        tabIndex={-1}
        data-menu-item={id}
        data-label={item.label}
        onClick={run}
        onKeyDown={(event) => activate(event, run)}
        onPointerMove={(event) => hover(event, null)}
        className={cn(itemBase, item.danger && "text-pui-danger-text", item.disabled && "cursor-not-allowed opacity-50")}
      >
        <span aria-hidden="true" className={cn(blockReset, "grid size-4 shrink-0 place-items-center text-pui-muted-foreground")}>
          {item.icon}
        </span>
        {item.label}
        <Shortcut value={item.shortcut} />
      </div>,
    );
  });

  return (
    <motion.div
      ref={panelRef}
      id={id}
      role="menu"
      aria-labelledby={labelledBy}
      tabIndex={-1}
      onKeyDown={(event) => {
        onKeyDown(event);
        // Stop here so a parent panel doesn't handle the same key again.
        if (event.defaultPrevented) event.stopPropagation();
      }}
      initial={reduced ? false : level > 0 ? { opacity: 0, x: -4 } : { opacity: 0, y: -4, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={reduced ? { duration: 0 } : { duration: durations.fast }}
      className={cn(
        blockReset,
        "absolute z-30 min-w-52 rounded-pui-lg border border-pui-border bg-pui-surface p-1 text-pui-surface-foreground shadow-pui-lg outline-hidden",
        level > 0 ? "start-full -top-1 ms-1 origin-top-left" : "start-0 top-full mt-1 origin-top-left",
      )}
    >
      {nodes}
    </motion.div>
  );
}

/**
 * Desktop-style menu bar (File, Edit, View) with the full WAI-ARIA menubar keyboard model:
 * roving focus across the bar, hover to switch once a menu is open, checkbox and radio items,
 * shortcuts, nested submenus and type-ahead.
 */
export const Menubar = React.forwardRef<HTMLDivElement, MenubarProps>(function Menubar({ menus, label = "Menu bar", className, ...props }, ref) {
  const id = React.useId();
  const [active, setActive] = React.useState(() => Math.max(0, menus.findIndex((m) => !m.disabled)));
  const [open, setOpen] = React.useState<{ index: number; focus: Focus } | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const triggers = React.useRef(new Map<number, HTMLButtonElement>());

  React.useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const enabled = menus.map((m, i) => (m.disabled ? -1 : i)).filter((i) => i >= 0);
  const step = (from: number, direction: 1 | -1) => {
    const at = enabled.indexOf(from);
    return enabled[(at + direction + enabled.length) % enabled.length] ?? from;
  };
  const focusTrigger = (index: number) => {
    setActive(index);
    triggers.current.get(index)?.focus();
  };
  const closeAll = (refocus = true) => {
    const index = open?.index ?? active;
    setOpen(null);
    if (refocus) focusTrigger(index);
  };

  const onTriggerKey = (event: React.KeyboardEvent, index: number) => {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = step(index, 1);
    else if (event.key === "ArrowLeft") next = step(index, -1);
    else if (event.key === "Home") next = enabled[0] ?? index;
    else if (event.key === "End") next = enabled[enabled.length - 1] ?? index;
    else if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setActive(index);
      setOpen({ index, focus: "first" });
      return;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(index);
      setOpen({ index, focus: "last" });
      return;
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      closeAll();
      return;
    } else return;
    event.preventDefault();
    if (open) {
      setActive(next);
      setOpen({ index: next, focus: "first" });
    } else focusTrigger(next);
  };

  return (
    <div
      ref={mergeRefs(rootRef, ref)}
      role="menubar"
      aria-label={label}
      aria-orientation="horizontal"
      {...props}
      className={cn(blockReset, "inline-flex items-center gap-0.5 rounded-pui-lg border border-pui-border bg-pui-surface p-1 shadow-pui-xs", className)}
    >
      {menus.map((menu, index) => {
        const isOpen = open?.index === index;
        const menuId = `${id}-m${index}`;
        return (
          <div key={menu.label} className={cn(blockReset, "relative")}>
            <button
              ref={(el) => {
                if (el) triggers.current.set(index, el);
                else triggers.current.delete(index);
              }}
              id={`${menuId}-trigger`}
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={isOpen}
              aria-controls={isOpen ? menuId : undefined}
              aria-disabled={menu.disabled || undefined}
              tabIndex={index === active ? 0 : -1}
              onClick={(event) => {
                // Keyboard activation is handled in onKeyDown (detail is 0 for key-generated clicks).
                if (menu.disabled || event.detail === 0) return;
                setActive(index);
                setOpen(isOpen ? null : { index, focus: "content" });
              }}
              onPointerEnter={(event) => {
                if (event.pointerType === "touch" || menu.disabled || !open || isOpen) return;
                setActive(index);
                setOpen({ index, focus: "content" });
              }}
              onKeyDown={(event) => !menu.disabled && onTriggerKey(event, index)}
              onFocus={() => setActive(index)}
              className={cn(
                controlReset,
                focusRing,
                "h-8 cursor-pointer rounded-pui-md px-3 text-sm font-medium text-pui-foreground transition-colors duration-(--pui-duration-fast) select-none hover:bg-pui-muted aria-expanded:bg-pui-muted",
                menu.disabled && "cursor-not-allowed opacity-50",
              )}
            >
              {menu.label}
            </button>
            {isOpen ? (
              <MenuPanel
                key={open.focus}
                items={menu.items}
                id={menuId}
                labelledBy={`${menuId}-trigger`}
                level={0}
                initialFocus={open.focus}
                onDone={() => closeAll()}
                onBack={() => closeAll()}
                onSibling={(direction) => {
                  const next = step(index, direction);
                  setActive(next);
                  setOpen({ index: next, focus: "first" });
                }}
                onTab={() => closeAll(false)}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
});
