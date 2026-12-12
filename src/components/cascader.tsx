"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useClickOutside } from "../hooks/use-click-outside";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, SearchIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CascaderOption {
  value: string;
  label: string;
  children?: readonly CascaderOption[];
  disabled?: boolean;
}

export interface CascaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  options: readonly CascaderOption[];
  /** The selected path of values, root first. */
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (path: string[]) => void;
  /** Names each column for screen readers, e.g. ["Region", "Country", "City"]. */
  levelLabels?: readonly string[];
  /** Accessible name of the trigger. Default "Choose an option". */
  label?: string;
  placeholder?: string;
  /** Show the search field that matches every leaf path. Default true. */
  searchable?: boolean;
  /** Joins labels in the trigger and search results. Default " / ". */
  separator?: string;
  disabled?: boolean;
}

interface LeafPath {
  values: string[];
  labels: string[];
}

function collectLeaves(options: readonly CascaderOption[], prefix: LeafPath = { values: [], labels: [] }, out: LeafPath[] = []) {
  for (const o of options) {
    if (o.disabled) continue;
    const next = { values: [...prefix.values, o.value], labels: [...prefix.labels, o.label] };
    if (o.children?.length) collectLeaves(o.children, next, out);
    else out.push(next);
  }
  return out;
}

function resolvePath(options: readonly CascaderOption[], path: readonly string[]): CascaderOption[] {
  const out: CascaderOption[] = [];
  let level: readonly CascaderOption[] | undefined = options;
  for (const v of path) {
    const hit: CascaderOption | undefined = level?.find((o) => o.value === v);
    if (!hit) break;
    out.push(hit);
    level = hit.children;
  }
  return out;
}

const EMPTY: readonly string[] = [];

/**
 * A select for deep hierarchies (region / country / city, category / subcategory): the panel
 * shows one column per level, the arrow keys walk across and down them, and typing searches
 * every full path at once, so nobody scrolls one giant flat list.
 */
export const Cascader = React.forwardRef<HTMLDivElement, CascaderProps>(function Cascader(
  {
    options,
    value: valueProp,
    defaultValue = EMPTY,
    onValueChange,
    levelLabels,
    label = "Choose an option",
    placeholder = "Select…",
    searchable = true,
    separator = " / ",
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [value, setValue] = useControllableState<readonly string[]>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((v: readonly string[]) => void) | undefined,
    name: "value",
  });
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState<readonly string[]>(value);
  const [query, setQuery] = React.useState("");
  const [hit, setHit] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const pendingFocus = React.useRef<{ col: number; value: string } | null>(null);
  const setRefs = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const selected = resolvePath(options, value);
  const activeNodes = resolvePath(options, active);
  const columns: (readonly CascaderOption[])[] = [options];
  for (const n of activeNodes) if (n.children?.length) columns.push(n.children);
  const leaves = React.useMemo(() => collectLeaves(options), [options]);
  const q = query.trim().toLowerCase();
  const results = q ? leaves.filter((l) => l.labels.join(" ").toLowerCase().includes(q)).slice(0, 50) : [];

  const close = (refocus = true) => {
    setOpen(false);
    setQuery("");
    if (refocus) triggerRef.current?.focus();
  };
  useClickOutside(rootRef, () => close(false), { enabled: open });

  const show = () => {
    setActive(value);
    setHit(0);
    const last = value.length ? value[value.length - 1] : options.find((o) => !o.disabled)?.value;
    if (!searchable && last !== undefined) pendingFocus.current = { col: Math.max(value.length - 1, 0), value: last };
    setOpen(true);
  };

  React.useEffect(() => {
    if (open && searchable) searchRef.current?.focus();
  }, [open, searchable]);
  // Runs after every render: keyboard moves set pendingFocus, and the option exists only once rendered.
  React.useEffect(() => {
    const p = pendingFocus.current;
    if (!open || !p) return;
    pendingFocus.current = null;
    focusOption(p.col, p.value);
  });

  function focusOption(col: number, v: string) {
    const items = panelRef.current?.querySelectorAll<HTMLElement>(`[data-col="${col}"] [data-value]`) ?? [];
    for (const el of items) if (el.dataset.value === v) return el.focus();
  }

  const commit = (path: string[]) => {
    setValue(path);
    close();
  };

  const pick = (col: number, o: CascaderOption, viaKeyboard: boolean) => {
    if (o.disabled) return;
    const path = [...active.slice(0, col), o.value];
    if (o.children?.length) {
      setActive(path);
      const first = o.children.find((c) => !c.disabled);
      if (viaKeyboard && first) pendingFocus.current = { col: col + 1, value: first.value };
    } else commit(path);
  };

  const onOptionKey = (col: number, list: readonly CascaderOption[], o: CascaderOption) => (e: React.KeyboardEvent) => {
    const enabled = list.filter((x) => !x.disabled);
    const i = enabled.findIndex((x) => x.value === o.value);
    const move = (to: CascaderOption | undefined) => {
      if (!to) return;
      setActive([...active.slice(0, col), to.value]);
      pendingFocus.current = { col, value: to.value };
    };
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        move(enabled[(i + 1) % enabled.length]);
        break;
      case "ArrowUp":
        e.preventDefault();
        move(enabled[(i - 1 + enabled.length) % enabled.length]);
        break;
      case "Home":
        e.preventDefault();
        move(enabled[0]);
        break;
      case "End":
        e.preventDefault();
        move(enabled[enabled.length - 1]);
        break;
      case "ArrowRight":
        e.preventDefault();
        if (o.children?.length) pick(col, o, true);
        break;
      case "ArrowLeft": {
        e.preventDefault();
        const parent = active[col - 1];
        if (col > 0 && parent !== undefined) {
          setActive(active.slice(0, col));
          pendingFocus.current = { col: col - 1, value: parent };
        }
        break;
      }
      case "Enter":
      case " ":
        e.preventDefault();
        pick(col, o, true);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
    }
  };

  const onSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (query) setQuery("");
      else close();
    } else if (q && e.key === "ArrowDown") {
      e.preventDefault();
      setHit((h) => Math.min(h + 1, results.length - 1));
    } else if (q && e.key === "ArrowUp") {
      e.preventDefault();
      setHit((h) => Math.max(h - 1, 0));
    } else if (q && e.key === "Enter") {
      e.preventDefault();
      const r = results[hit];
      if (r) commit(r.values);
    } else if (!q && e.key === "ArrowDown") {
      e.preventDefault();
      const first = active[0] ?? options.find((o) => !o.disabled)?.value;
      if (first !== undefined) focusOption(0, first);
    }
  };

  const display = selected.length ? selected.map((n) => n.label).join(separator) : "";
  const optionClass = (on: boolean, isSelected: boolean, isDisabled?: boolean) =>
    cn(
      blockReset,
      focusRing,
      "flex h-8 cursor-pointer items-center gap-2 rounded-pui-sm px-2 text-sm outline-offset-[-2px] transition-colors",
      on ? "bg-pui-muted text-pui-foreground" : "text-pui-foreground hover:bg-pui-muted/70",
      isSelected && "font-medium",
      isDisabled && "cursor-not-allowed opacity-50",
    );

  return (
    <div
      ref={setRefs}
      {...props}
      data-state={open ? "open" : "closed"}
      className={cn(blockReset, "relative inline-flex w-full max-w-sm flex-col text-sm text-pui-foreground", className)}
    >
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={display ? `${label}: ${display}` : label}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            show();
          }
        }}
        className={cn(
          controlReset,
          focusRing,
          "flex h-9 w-full cursor-pointer items-center gap-2 rounded-pui-md border border-pui-input bg-pui-background px-3 text-left shadow-pui-sm transition-colors hover:bg-pui-muted/50 disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <span className={cn(blockReset, "min-w-0 flex-1 truncate", !display && "text-pui-muted-foreground")}>
          {selected.length ? (
            selected.map((n, i) => (
              <React.Fragment key={n.value}>
                {i > 0 ? <span className="text-pui-muted-foreground">{separator}</span> : null}
                <span className={i === selected.length - 1 ? "font-medium" : undefined}>{n.label}</span>
              </React.Fragment>
            ))
          ) : (
            placeholder
          )}
        </span>
        <ChevronDownIcon aria-hidden="true" className={cn("size-4 shrink-0 text-pui-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="panel"
            ref={panelRef}
            id={`${id}-panel`}
            role="dialog"
            aria-label={label}
            initial={{ opacity: 0, y: reduced ? 0 : -6, scale: reduced ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : -4, scale: reduced ? 1 : 0.98 }}
            transition={reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                close();
              }
            }}
            className={cn(
              blockReset,
              "absolute top-full left-0 z-50 mt-2 flex w-max max-w-[calc(100vw-2rem)] origin-top-left flex-col overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface shadow-pui-lg",
            )}
          >
            {searchable ? (
              <div className={cn(blockReset, "flex items-center gap-2 border-b border-pui-border px-3")}>
                <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-pui-muted-foreground" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setHit(0);
                  }}
                  onKeyDown={onSearchKey}
                  placeholder="Search all levels"
                  aria-label="Search all levels"
                  role="combobox"
                  aria-expanded={Boolean(q)}
                  aria-controls={q ? `${id}-results` : undefined}
                  aria-activedescendant={q && results[hit] ? `${id}-r-${hit}` : undefined}
                  aria-autocomplete="list"
                  className={cn(controlReset, "h-10 min-w-0 flex-1 outline-hidden placeholder:text-pui-muted-foreground")}
                />
              </div>
            ) : null}
            {q ? (
              <ul id={`${id}-results`} role="listbox" aria-label="Matches" className={cn(listReset, "flex max-h-72 w-[min(26rem,calc(100vw-2rem))] flex-col overflow-y-auto p-1")}>
                {results.length ? (
                  results.map((r, i) => (
                    // Keyboard selection runs through the search combobox (aria-activedescendant).
                    // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                    <li
                      key={r.values.join("\u0000")}
                      id={`${id}-r-${i}`}
                      role="option"
                      aria-selected={i === hit}
                      onPointerMove={() => setHit(i)}
                      onClick={() => commit(r.values)}
                      className={optionClass(i === hit, false)}
                    >
                      <span className={cn(blockReset, "truncate")}>
                        {r.labels.slice(0, -1).join(separator)}
                        {r.labels.length > 1 ? separator : ""}
                        <span className="font-medium">{r.labels[r.labels.length - 1]}</span>
                      </span>
                    </li>
                  ))
                ) : (
                  <li role="presentation" className={cn(blockReset, "px-2 py-6 text-center text-sm text-pui-muted-foreground")}>
                    No matches for “{query.trim()}”
                  </li>
                )}
              </ul>
            ) : (
              <div className={cn(blockReset, "flex max-h-72 divide-x divide-pui-border")}>
                {columns.map((list, col) => {
                  const activeValue = active[col];
                  const tabValue = activeValue ?? list.find((o) => !o.disabled)?.value;
                  return (
                    <ul
                      key={col}
                      role="listbox"
                      data-col={col}
                      aria-label={levelLabels?.[col] ?? `Level ${col + 1}`}
                      className={cn(listReset, "flex w-44 shrink-0 flex-col overflow-y-auto p-1")}
                    >
                      {list.map((o) => {
                        const on = activeValue === o.value;
                        const isSelected = value[col] === o.value && selected.length > col;
                        return (
                          <li
                            key={o.value}
                            role="option"
                            data-value={o.value}
                            aria-selected={on}
                            aria-disabled={o.disabled || undefined}
                            tabIndex={o.value === tabValue ? 0 : -1}
                            onClick={() => pick(col, o, false)}
                            onKeyDown={onOptionKey(col, list, o)}
                            className={optionClass(on, isSelected, o.disabled)}
                          >
                            <span className={cn(blockReset, "min-w-0 flex-1 truncate")}>{o.label}</span>
                            {o.children?.length ? (
                              <ChevronRightIcon aria-hidden="true" className="size-3.5 shrink-0 text-pui-muted-foreground" />
                            ) : isSelected && value.length === col + 1 ? (
                              <CheckIcon aria-hidden="true" className="size-3.5 shrink-0 text-pui-primary" />
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
