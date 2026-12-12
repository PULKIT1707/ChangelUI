"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useClickOutside } from "../hooks/use-click-outside";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronsUpDownIcon, ClockIcon, SearchIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ScopeOption {
  id: string;
  name: string;
  /** Short secondary text, e.g. a plan or region. */
  description?: string;
  /** Small tag shown on the right, e.g. "Prod". */
  badge?: string;
}

export interface ScopeLevel {
  /** Name of the level, e.g. "Team". Used in labels. */
  label: string;
  /** The choices, or a function of the ids picked at the levels above. */
  options: readonly ScopeOption[] | ((parents: string[]) => readonly ScopeOption[]);
}

export interface ScopeSwitcherProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange" | "defaultValue"> {
  levels: readonly ScopeLevel[];
  /** Picked id per level, top first. */
  value?: string[];
  defaultValue?: string[];
  /** Called with the new path and the index of the level that changed. */
  onValueChange?: (path: string[], level: number) => void;
  /** How many recent picks to keep per level. Default 3. */
  recentLimit?: number;
  "aria-label"?: string;
}

const optionsFor = (level: ScopeLevel, parents: string[]) => (typeof level.options === "function" ? level.options(parents) : level.options);

/** Fills in each level from the top, keeping picks that still exist and defaulting to the first option. */
function resolvePath(levels: readonly ScopeLevel[], wanted: readonly string[]): string[] {
  const path: string[] = [];
  levels.forEach((level, i) => {
    const opts = optionsFor(level, path);
    const keep = opts.find((o) => o.id === wanted[i]);
    path.push(keep?.id ?? opts[0]?.id ?? "");
  });
  return path;
}

const initial = (name: string) => name.trim().charAt(0).toUpperCase() || "?";

/**
 * A breadcrumb of scopes (team / project / environment) where every segment opens a searchable
 * list with your recent picks first. Switching a parent keeps the child when it still exists.
 */
export const ScopeSwitcher = React.forwardRef<HTMLElement, ScopeSwitcherProps>(function ScopeSwitcher(
  { levels, value: valueProp, defaultValue = [], onValueChange, recentLimit = 3, "aria-label": ariaLabel = "Current scope", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState(() => resolvePath(levels, defaultValue));
  const path = resolvePath(levels, valueProp ?? inner);
  const [open, setOpen] = React.useState<number | null>(null);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [recent, setRecent] = React.useState<Record<number, string[]>>({});
  const rootRef = React.useRef<HTMLElement>(null);
  const triggers = React.useRef<(HTMLButtonElement | null)[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => rootRef.current as HTMLElement);

  const close = (focus = true) => {
    const was = open;
    setOpen(null);
    if (focus && was !== null) triggers.current[was]?.focus();
  };
  useClickOutside(rootRef, () => close(false), { enabled: open !== null });
  React.useEffect(() => {
    if (open !== null) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  const show = (i: number) => {
    setQuery("");
    setActive(0);
    setOpen(i);
  };

  const pick = (level: number, optionId: string) => {
    const wanted = [...path];
    wanted[level] = optionId;
    const next = resolvePath(levels, wanted);
    if (valueProp === undefined) setInner(next);
    if (next.some((v, i) => v !== path[i])) onValueChange?.(next, level);
    setRecent((r) => ({ ...r, [level]: [optionId, ...(r[level] ?? []).filter((x) => x !== optionId)].slice(0, recentLimit + 1) }));
    close();
  };

  // Rows for the open level: recent picks (minus the current one) first when not searching, then all matches.
  const openOpts = open === null ? [] : optionsFor(levels[open] as ScopeLevel, path.slice(0, open));
  const q = query.trim().toLowerCase();
  const matches = q ? openOpts.filter((o) => o.name.toLowerCase().includes(q) || o.description?.toLowerCase().includes(q)) : openOpts;
  const recentRows =
    open === null || q
      ? []
      : (recent[open] ?? [])
          .filter((rid) => rid !== path[open])
          .map((rid) => openOpts.find((o) => o.id === rid))
          .filter((o): o is ScopeOption => Boolean(o))
          .slice(0, recentLimit);
  const rows = [...recentRows.map((o) => ({ o, group: "recent" as const })), ...matches.map((o) => ({ o, group: "all" as const }))];
  const activeIndex = Math.min(active, Math.max(rows.length - 1, 0));
  const listId = `${id}-list`;
  const optId = (i: number) => `${id}-opt-${i}`;

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (open === null) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!rows.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((activeIndex + step + rows.length) % rows.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const row = rows[activeIndex];
      if (row) pick(open, row.o.id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "Tab") {
      setOpen(null);
    }
  };

  const onTriggerKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? levels.length - 1 : null;
    if (to !== null && to >= 0 && to < levels.length) {
      e.preventDefault();
      triggers.current[to]?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      show(i);
    }
  };

  const ease = reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out };

  return (
    <nav ref={rootRef} {...props} aria-label={ariaLabel} className={cn(blockReset, "relative text-sm text-pui-foreground", className)}>
      <ol className={cn(listReset, "flex min-w-0 flex-wrap items-center gap-0.5")}>
        {levels.map((level, i) => {
          const opts = optionsFor(level, path.slice(0, i));
          const current = opts.find((o) => o.id === path[i]);
          const isOpen = open === i;
          return (
            <li key={level.label} className={cn(blockReset, "relative flex min-w-0 items-center gap-0.5")}>
              {i > 0 ? (
                <span aria-hidden="true" className={cn(blockReset, "px-0.5 text-lg leading-none font-light text-pui-border")}>
                  /
                </span>
              ) : null}
              <button
                ref={(el) => {
                  triggers.current[i] = el;
                }}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={isOpen ? listId : undefined}
                aria-label={`${level.label}: ${current?.name ?? "none"}. Switch ${level.label.toLowerCase()}`}
                aria-current={i === levels.length - 1 ? "page" : undefined}
                data-state={isOpen ? "open" : "closed"}
                onClick={() => (isOpen ? close() : show(i))}
                onKeyDown={(e) => onTriggerKey(e, i)}
                className={cn(
                  controlReset,
                  focusRing,
                  "group inline-flex h-8 max-w-56 min-w-0 cursor-pointer items-center gap-2 rounded-pui-md px-2 transition-colors hover:bg-pui-muted data-[state=open]:bg-pui-muted",
                )}
              >
                {i === 0 && current ? (
                  <span aria-hidden="true" className={cn(blockReset, "grid size-5 shrink-0 place-items-center rounded-pui-sm bg-pui-primary text-[11px] font-semibold text-pui-primary-foreground")}>
                    {initial(current.name)}
                  </span>
                ) : null}
                <span className={cn(blockReset, "truncate font-medium")}>{current?.name ?? `Pick ${level.label.toLowerCase()}`}</span>
                {current?.badge ? (
                  <span className={cn(blockReset, "shrink-0 rounded-pui-sm border border-pui-border px-1.5 text-[11px] leading-4 text-pui-muted-foreground")}>{current.badge}</span>
                ) : null}
                <ChevronsUpDownIcon aria-hidden="true" className="size-3.5 shrink-0 text-pui-muted-foreground group-hover:text-pui-foreground" />
              </button>
              <AnimatePresence>
                {isOpen ? (
                  <motion.div
                    key="panel"
                    initial={{ opacity: 0, y: reduced ? 0 : -4, scale: reduced ? 1 : 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: reduced ? 0 : -4, scale: reduced ? 1 : 0.98 }}
                    transition={ease}
                    className={cn(
                      blockReset,
                      "absolute top-full left-0 z-50 mt-1.5 w-[min(18rem,calc(100vw-2rem))] origin-top-left overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface shadow-pui-lg",
                    )}
                  >
                    <div className={cn(blockReset, "flex items-center gap-2 border-b border-pui-border px-3")}>
                      <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-pui-muted-foreground" />
                      <input
                        ref={inputRef}
                        role="combobox"
                        aria-expanded="true"
                        aria-controls={listId}
                        aria-autocomplete="list"
                        aria-activedescendant={rows.length ? optId(activeIndex) : undefined}
                        aria-label={`Find ${level.label.toLowerCase()}`}
                        placeholder={`Find ${level.label.toLowerCase()}…`}
                        value={query}
                        onChange={(e) => {
                          setQuery(e.target.value);
                          setActive(0);
                        }}
                        onKeyDown={onInputKey}
                        className={cn(controlReset, "h-10 min-w-0 flex-1 bg-transparent outline-hidden placeholder:text-pui-muted-foreground")}
                      />
                    </div>
                    <div id={listId} role="listbox" aria-label={level.label} className={cn(blockReset, "max-h-64 overflow-y-auto p-1")}>
                      {rows.length === 0 ? (
                        <p className={cn(blockReset, "px-3 py-6 text-center text-xs text-pui-muted-foreground")}>No {level.label.toLowerCase()} matches “{query.trim()}”</p>
                      ) : null}
                      {rows.map((row, r) => {
                        const header =
                          r === 0 && row.group === "recent" ? "Recent" : row.group === "all" && (r === 0 || rows[r - 1]?.group === "recent") ? `All ${level.label.toLowerCase()}s` : null;
                        const selected = row.o.id === path[i] && row.group === "all";
                        return (
                          <React.Fragment key={`${row.group}-${row.o.id}`}>
                            {header && (recentRows.length > 0 || row.group === "recent") ? (
                              <div role="presentation" className={cn(blockReset, "px-2 pt-2 pb-1 text-[11px] font-medium tracking-wide text-pui-muted-foreground uppercase")}>
                                {header}
                              </div>
                            ) : null}
                            <div
                              id={optId(r)}
                              role="option"
                              aria-selected={selected}
                              data-active={r === activeIndex ? "" : undefined}
                              onPointerMove={() => setActive(r)}
                              onPointerDown={(e) => e.preventDefault()}
                              onClick={() => pick(i, row.o.id)}
                              tabIndex={-1}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  pick(i, row.o.id);
                                }
                              }}
                              className={cn(
                                blockReset,
                                "flex cursor-pointer items-center gap-2.5 rounded-pui-md px-2 py-1.5 data-[active]:bg-pui-muted",
                              )}
                            >
                              {row.group === "recent" ? (
                                <ClockIcon aria-hidden="true" className="size-4 shrink-0 text-pui-muted-foreground" />
                              ) : (
                                <span aria-hidden="true" className={cn(blockReset, "grid size-5 shrink-0 place-items-center rounded-pui-sm bg-pui-muted text-[11px] font-semibold text-pui-muted-foreground")}>
                                  {initial(row.o.name)}
                                </span>
                              )}
                              <span className={cn(blockReset, "flex min-w-0 flex-1 flex-col")}>
                                <span className={cn(blockReset, "truncate")}>{row.o.name}</span>
                                {row.o.description ? <span className={cn(blockReset, "truncate text-xs text-pui-muted-foreground")}>{row.o.description}</span> : null}
                              </span>
                              {row.o.badge ? (
                                <span className={cn(blockReset, "shrink-0 rounded-pui-sm border border-pui-border px-1.5 text-[11px] leading-4 text-pui-muted-foreground")}>{row.o.badge}</span>
                              ) : null}
                              <CheckIcon aria-hidden="true" className={cn("size-4 shrink-0 text-pui-primary-text", selected ? "opacity-100" : "opacity-0")} />
                            </div>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
