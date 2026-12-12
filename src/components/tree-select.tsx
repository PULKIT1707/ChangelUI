"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useClickOutside } from "../hooks/use-click-outside";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { fieldClasses } from "../lib/field-styles";
import { toIdPart } from "../lib/ids";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, MinusIcon, SearchIcon, XIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface TreeSelectNode {
  value: string;
  label: string;
  children?: TreeSelectNode[];
  disabled?: boolean;
}

export interface TreeSelectProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  nodes: TreeSelectNode[];
  /** Selected values. In multiple mode these are leaf values; parents are derived. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Checkboxes with parent/child cascading. Default false: pick one node. */
  multiple?: boolean;
  /** Default "Select…". */
  placeholder?: string;
  /** Default "Search…". */
  searchPlaceholder?: string;
  /** Default "No matches". */
  emptyText?: string;
  /** Chips shown before "+N". Default 2. */
  maxChips?: number;
  /** Values expanded when the panel first opens. */
  defaultExpanded?: string[];
  disabled?: boolean;
  /** Accessible name for the field. Default "Select". */
  label?: string;
}

interface Row {
  node: TreeSelectNode;
  depth: number;
  hasChildren: boolean;
  open: boolean;
  parent: string | null;
}

const EMPTY: string[] = [];

function leavesOf(node: TreeSelectNode, out: string[] = []): string[] {
  if (!node.children?.length) {
    if (!node.disabled) out.push(node.value);
  } else if (!node.disabled) {
    for (const child of node.children) leavesOf(child, out);
  }
  return out;
}

function findNode(nodes: TreeSelectNode[], value: string): TreeSelectNode | undefined {
  for (const node of nodes) {
    if (node.value === value) return node;
    const hit = node.children ? findNode(node.children, value) : undefined;
    if (hit) return hit;
  }
  return undefined;
}

function matches(node: TreeSelectNode, q: string): boolean {
  if (node.label.toLowerCase().includes(q)) return true;
  return node.children?.some((child) => matches(child, q)) ?? false;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const i = query ? text.toLowerCase().indexOf(query) : -1;
  if (i === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className={cn(blockReset, "rounded-pui-sm bg-pui-highlight px-0.5 text-inherit")}>{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

/**
 * Pick from a hierarchy (regions, folders, categories) in a dropdown. Typing filters the tree,
 * keeps the path to every match and highlights the hit. Multiple mode cascades checks to children,
 * shows a mixed state on partly checked parents and collapses a fully checked group into one chip.
 */
export const TreeSelect = React.forwardRef<HTMLDivElement, TreeSelectProps>(function TreeSelect(
  {
    nodes,
    value: valueProp,
    defaultValue = EMPTY,
    onValueChange,
    multiple = false,
    placeholder = "Select…",
    searchPlaceholder = "Search…",
    emptyText = "No matches",
    maxChips = 2,
    defaultExpanded = EMPTY,
    disabled = false,
    label = "Select",
    className,
    ...props
  },
  ref,
) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useControllableState<string[]>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
    name: "TreeSelect",
  });
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set(defaultExpanded));
  const [active, setActive] = React.useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const merged = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const selected = React.useMemo(() => new Set(value), [value]);
  const q = query.trim().toLowerCase();

  const close = React.useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  useClickOutside(rootRef, close, { enabled: open });

  const rows = React.useMemo(() => {
    const out: Row[] = [];
    const walk = (list: TreeSelectNode[], depth: number, parent: string | null) => {
      for (const node of list) {
        if (q && !matches(node, q)) continue;
        const hasChildren = Boolean(node.children?.length);
        const isOpen = hasChildren && (q ? true : expanded.has(node.value));
        out.push({ node, depth, hasChildren, open: isOpen, parent });
        if (isOpen && node.children) walk(node.children, depth + 1, node.value);
      }
    };
    walk(nodes, 0, null);
    return out;
  }, [nodes, expanded, q]);

  const stateOf = (node: TreeSelectNode): "on" | "off" | "mixed" => {
    if (!multiple) return selected.has(node.value) ? "on" : "off";
    const leaves = leavesOf(node);
    if (leaves.length === 0) return "off";
    const n = leaves.filter((v) => selected.has(v)).length;
    return n === 0 ? "off" : n === leaves.length ? "on" : "mixed";
  };

  const chips = React.useMemo(() => {
    const out: TreeSelectNode[] = [];
    if (!multiple) {
      const hit = value[0] ? findNode(nodes, value[0]) : undefined;
      return hit ? [hit] : out;
    }
    const walk = (list: TreeSelectNode[]) => {
      for (const node of list) {
        const leaves = leavesOf(node);
        const all = leaves.length > 0 && leaves.every((v) => selected.has(v));
        if (all) out.push(node);
        else if (node.children) walk(node.children);
      }
    };
    walk(nodes);
    return out;
  }, [multiple, nodes, selected, value]);

  const toggle = (node: TreeSelectNode) => {
    if (node.disabled) return;
    if (!multiple) {
      setValue([node.value]);
      close();
      triggerRef.current?.focus();
      return;
    }
    const leaves = leavesOf(node);
    const next = new Set(selected);
    if (stateOf(node) === "on") for (const v of leaves) next.delete(v);
    else for (const v of leaves) next.add(v);
    setValue([...next]);
  };

  const removeChip = (node: TreeSelectNode) => {
    if (!multiple) return setValue([]);
    const drop = new Set(leavesOf(node));
    setValue(value.filter((v) => !drop.has(v)));
  };

  const setBranch = (key: string, isOpen: boolean) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (isOpen) next.add(key);
      else next.delete(key);
      return next;
    });

  const openPanel = () => {
    if (disabled) return;
    setOpen(true);
    setActive(rows.find((r) => !r.node.disabled)?.node.value ?? null);
  };

  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // The highlighted row falls back to the first visible row when filtering hides it.
  const found = rows.findIndex((r) => r.node.value === active);
  // While filtering, prefer the first row whose own label matches over its ancestors.
  const firstHit = q ? rows.findIndex((r) => r.node.label.toLowerCase().includes(q)) : -1;
  const activeIndex = found !== -1 ? found : firstHit !== -1 ? firstHit : rows.length ? 0 : -1;
  const current = rows[activeIndex]?.node.value ?? null;
  React.useEffect(() => {
    if (!open || !current) return;
    document.getElementById(`${id}-opt-${toIdPart(current)}`)?.scrollIntoView?.({ block: "nearest" });
  }, [open, current, id]);

  const rowFor = (el: HTMLElement) => rows.find((r) => toIdPart(r.node.value) === el.dataset.key);
  const onItemClick = (event: React.MouseEvent<HTMLElement>) => {
    const row = rowFor(event.currentTarget);
    if (row) toggle(row.node);
  };
  const onItemKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    const row = rowFor(event.currentTarget);
    if (row) toggle(row.node);
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const row = rows[activeIndex];
    const move = (delta: number) => {
      if (!rows.length) return;
      const next = rows[(Math.max(activeIndex, 0) + delta + rows.length) % rows.length];
      setActive(next?.node.value ?? null);
    };
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        move(-1);
        break;
      case "ArrowRight":
        if (q || !row?.hasChildren) return;
        event.preventDefault();
        if (!row.open) setBranch(row.node.value, true);
        else move(1);
        break;
      case "ArrowLeft":
        if (q || !row) return;
        event.preventDefault();
        if (row.open) setBranch(row.node.value, false);
        else if (row.parent) setActive(row.parent);
        break;
      case "Enter":
        event.preventDefault();
        if (row) toggle(row.node);
        break;
      case "Escape":
        event.preventDefault();
        close();
        triggerRef.current?.focus();
        break;
      case "Tab":
        close();
        break;
    }
  };

  const shown = chips.slice(0, maxChips);
  const extra = chips.length - shown.length;
  const summary = chips.length === 0 ? placeholder : multiple ? chips.map((c) => c.label).join(", ") : (chips[0]?.label ?? "");

  return (
    <div
      ref={merged}
      data-state={open ? "open" : "closed"}
      {...props}
      className={cn(blockReset, "relative w-full min-w-0 text-sm", className)}
    >
      <div
        className={cn(
          blockReset,
          fieldClasses,
          "flex min-h-9 flex-wrap items-center gap-1 px-1.5 py-1",
          open && "border-pui-ring shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        {multiple
          ? shown.map((chip) => (
              <span
                key={chip.value}
                className={cn(blockReset, "inline-flex max-w-40 items-center gap-1 rounded-pui-sm bg-pui-muted py-0.5 pl-2 pr-0.5 text-xs font-medium")}
              >
                <span className={cn(blockReset, "truncate")}>{chip.label}</span>
                <button
                  type="button"
                  aria-label={`Remove ${chip.label}`}
                  disabled={disabled}
                  onClick={() => removeChip(chip)}
                  className={cn(
                    controlReset,
                    focusRing,
                    "inline-flex size-4 cursor-pointer items-center justify-center rounded-pui-sm text-pui-muted-foreground hover:bg-pui-foreground/10 hover:text-pui-foreground",
                  )}
                >
                  <XIcon className="size-3" aria-hidden="true" />
                </button>
              </span>
            ))
          : null}
        {multiple && extra > 0 ? (
          <span className={cn(blockReset, "rounded-pui-sm px-1.5 text-xs font-medium text-pui-muted-foreground")}>+{extra}</span>
        ) : null}
        <button
          ref={triggerRef}
          type="button"
          role="combobox"
          aria-haspopup="tree"
          aria-expanded={open}
          aria-controls={open ? `${id}-tree` : undefined}
          aria-label={`${label}: ${chips.length ? summary : "none selected"}`}
          disabled={disabled}
          onClick={() => {
            if (open) close();
            else openPanel();
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" && !open) {
              event.preventDefault();
              openPanel();
            }
          }}
          className={cn(
            controlReset,
            focusRing,
            "flex h-7 min-w-16 flex-1 cursor-pointer items-center justify-between gap-2 rounded-pui-sm px-1.5 text-left",
          )}
        >
          <span
            className={cn(
              blockReset,
              "truncate",
              chips.length && !multiple ? "text-pui-foreground" : "text-pui-muted-foreground",
              multiple && chips.length > 0 && "sr-only",
            )}
          >
            {multiple && chips.length ? `${chips.length} selected` : summary}
          </span>
          <ChevronDownIcon
            aria-hidden="true"
            className={cn("size-4 shrink-0 text-pui-muted-foreground transition-transform", open && "rotate-180")}
          />
        </button>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="panel"
            initial={reduced ? false : { opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: durations.base, ease: easings.out }}
            className={cn(
              blockReset,
              "absolute inset-x-0 top-full z-50 mt-1.5 origin-top overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-lg",
            )}
          >
            <div className={cn(blockReset, "flex items-center gap-2 border-b border-pui-border px-3")}>
              <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-pui-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-label={`Search ${label.toLowerCase()}`}
                aria-expanded="true"
                aria-controls={`${id}-tree`}
                aria-autocomplete="list"
                aria-activedescendant={current ? `${id}-opt-${toIdPart(current)}` : undefined}
                placeholder={searchPlaceholder}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(null);
                }}
                onKeyDown={onInputKeyDown}
                className={cn(controlReset, "h-10 w-full min-w-0 text-sm text-pui-foreground outline-hidden placeholder:text-pui-muted-foreground")}
              />
            </div>
            <ul
              id={`${id}-tree`}
              role="tree"
              aria-label={label}
              aria-multiselectable={multiple || undefined}
              className={cn(listReset, "max-h-64 overflow-y-auto p-1")}
            >
              {rows.length === 0 ? (
                <li role="none" className={cn(blockReset, "px-3 py-6 text-center text-sm text-pui-muted-foreground")}>
                  {emptyText}
                </li>
              ) : (
                rows.map((row) => {
                  const state = stateOf(row.node);
                  const isActive = row.node.value === current;
                  return (
                    <li
                      key={row.node.value}
                      id={`${id}-opt-${toIdPart(row.node.value)}`}
                      role="treeitem"
                      aria-level={row.depth + 1}
                      aria-expanded={row.hasChildren ? row.open : undefined}
                      aria-selected={multiple ? undefined : state === "on"}
                      aria-checked={multiple ? (state === "mixed" ? "mixed" : state === "on") : undefined}
                      aria-disabled={row.node.disabled || undefined}
                      data-active={isActive ? "" : undefined}
                      onMouseMove={() => !isActive && setActive(row.node.value)}
                      onMouseDown={(event) => event.preventDefault()}
                      data-key={toIdPart(row.node.value)}
                      onClick={onItemClick}
                      onKeyDown={onItemKeyDown}
                      style={{ paddingLeft: `${row.depth * 16 + 4}px` }}
                      className={cn(
                        blockReset,
                        "flex h-8 cursor-pointer select-none items-center gap-1.5 rounded-pui-md pr-2 text-sm",
                        isActive && "bg-pui-muted",
                        row.node.disabled && "cursor-not-allowed opacity-45",
                        !multiple && state === "on" && "font-medium text-pui-primary-text",
                      )}
                    >
                      {row.hasChildren ? (
                        <span
                          aria-hidden="true"
                          onClick={(event) => {
                            event.stopPropagation();
                            if (!q) setBranch(row.node.value, !row.open);
                          }}
                          className={cn(
                            blockReset,
                            "inline-flex size-5 shrink-0 items-center justify-center rounded-pui-sm text-pui-muted-foreground hover:bg-pui-foreground/10",
                          )}
                        >
                          <ChevronRightIcon className={cn("size-3.5 transition-transform", row.open && "rotate-90")} />
                        </span>
                      ) : (
                        <span aria-hidden="true" className={cn(blockReset, "size-5 shrink-0")} />
                      )}
                      {multiple ? (
                        <span
                          aria-hidden="true"
                          className={cn(
                            blockReset,
                            "inline-flex size-4 shrink-0 items-center justify-center rounded-pui-sm border transition-colors",
                            state === "off"
                              ? "border-pui-input"
                              : "border-pui-primary bg-pui-primary text-pui-primary-foreground",
                          )}
                        >
                          {state === "on" ? <CheckIcon className="size-3" /> : state === "mixed" ? <MinusIcon className="size-3" /> : null}
                        </span>
                      ) : null}
                      <span className={cn(blockReset, "min-w-0 flex-1 truncate")}>
                        <Highlight text={row.node.label} query={q} />
                      </span>
                      {row.hasChildren && multiple ? (
                        <span className={cn(blockReset, "text-xs tabular-nums text-pui-muted-foreground")}>
                          {leavesOf(row.node).filter((v) => selected.has(v)).length || ""}
                        </span>
                      ) : null}
                      {!multiple && state === "on" ? <CheckIcon aria-hidden="true" className="size-4 shrink-0" /> : null}
                    </li>
                  );
                })
              )}
            </ul>
            {multiple ? (
              <div className={cn(blockReset, "flex items-center justify-between border-t border-pui-border px-3 py-2 text-xs text-pui-muted-foreground")}>
                <span aria-live="polite" className={cn(blockReset)}>
                  {value.length} selected
                </span>
                <button
                  type="button"
                  disabled={value.length === 0}
                  onClick={() => setValue([])}
                  className={cn(controlReset, focusRing, "cursor-pointer rounded-pui-sm font-medium text-pui-primary-text hover:underline disabled:opacity-40")}
                >
                  Clear
                </button>
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
