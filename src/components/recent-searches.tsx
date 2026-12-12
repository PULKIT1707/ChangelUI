"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ClockIcon, SearchIcon, XIcon } from "../lib/icons";
import { easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface RecentSearchesProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Called with the query when a search runs (Enter or picking an option). */
  onSearch?: (query: string) => void;
  /** Recent searches to start with, newest first. */
  defaultRecent?: string[];
  /** Called whenever the recent list changes. */
  onRecentChange?: (recent: string[]) => void;
  /** Persists the recent list in localStorage under this key. */
  storageKey?: string;
  /** Suggestions shown while typing (filtered by the query). */
  suggestions?: string[];
  /** Default 6. */
  maxRecent?: number;
  /** Default "Search". */
  placeholder?: string;
  /** Accessible label for the field. Default "Search". */
  label?: string;
}

type Option = { kind: "recent" | "suggestion"; text: string };

function fold(s: string) {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function Highlight({ text, query }: { text: string; query: string }) {
  const at = query ? fold(text).indexOf(fold(query)) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="font-semibold text-pui-foreground">{text.slice(at, at + query.length)}</span>
      {text.slice(at + query.length)}
    </>
  );
}

function readStored(key: string): string[] | null {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : null;
  } catch {
    return null;
  }
}

/**
 * Search field that remembers what people looked for: recent searches appear on focus, each can be
 * removed (or all cleared), the list can persist in localStorage, and typing filters recents and
 * suggestions together with the matched part highlighted. Works as an ARIA combobox: arrow keys
 * move, Enter searches, Delete removes the highlighted recent and Escape closes.
 */
export const RecentSearches = React.forwardRef<HTMLDivElement, RecentSearchesProps>(function RecentSearches(
  {
    onSearch,
    defaultRecent,
    onRecentChange,
    storageKey,
    suggestions,
    maxRecent = 6,
    placeholder = "Search",
    label = "Search",
    className,
    onBlur,
    ...props
  },
  ref,
) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [query, setQuery] = React.useState("");
  const [recent, setRecentState] = React.useState<string[]>(() => (defaultRecent ?? []).slice(0, maxRecent));
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Persisted recents load on first open (an event, not render), so the server and first client render match.
  const loaded = React.useRef(false);
  const openList = () => {
    if (storageKey && !loaded.current) {
      loaded.current = true;
      const stored = readStored(storageKey);
      if (stored) setRecentState(stored.slice(0, maxRecent));
    }
    setOpen(true);
  };

  const setRecent = (next: string[]) => {
    setRecentState(next);
    onRecentChange?.(next);
    if (storageKey) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Storage full or blocked: keep the in-memory list.
      }
    }
  };

  const q = query.trim();
  const options: Option[] = React.useMemo(() => {
    const r = recent.filter((t) => !q || fold(t).includes(fold(q))).map((text) => ({ kind: "recent" as const, text }));
    if (!q) return r;
    const seen = new Set(recent.map(fold));
    const s = (suggestions ?? [])
      .filter((t) => fold(t).includes(fold(q)) && !seen.has(fold(t)))
      .slice(0, 6)
      .map((text) => ({ kind: "suggestion" as const, text }));
    return [...r, ...s];
  }, [recent, suggestions, q]);

  const run = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setRecent([t, ...recent.filter((x) => fold(x) !== fold(t))].slice(0, maxRecent));
    setQuery(t);
    setOpen(false);
    setActive(-1);
    onSearch?.(t);
  };

  const remove = (text: string) => {
    setRecent(recent.filter((x) => x !== text));
    setActive((a) => Math.min(a, options.length - 2));
    inputRef.current?.focus();
  };

  const onKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openList();
      if (!options.length) return;
      const dir = event.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (a < 0 && dir < 0 ? options.length - 1 : (a + dir + options.length) % options.length));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const opt = open && active >= 0 ? options[active] : undefined;
      run(opt ? opt.text : query);
    } else if (event.key === "Escape") {
      if (open) {
        event.preventDefault();
        setOpen(false);
        setActive(-1);
      } else if (query) {
        event.preventDefault();
        setQuery("");
      }
    } else if (event.key === "Delete" && event.shiftKey === false) {
      const opt = open && active >= 0 ? options[active] : undefined;
      if (opt?.kind === "recent") {
        event.preventDefault();
        remove(opt.text);
      }
    }
  };

  const showList = open && (options.length > 0 || !q);
  const activeId = active >= 0 && options[active] ? `${id}-opt-${active}` : undefined;
  const recentCount = options.filter((o) => o.kind === "recent").length;

  return (
    <div
      ref={ref}
      {...props}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setActive(-1);
        }
      }}
      className={cn(blockReset, "relative w-full", className)}
    >
      <div className="relative">
        <SearchIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-pui-muted-foreground" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={showList ? activeId : undefined}
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          placeholder={placeholder}
          onFocus={openList}
          onClick={openList}
          onChange={(e) => {
            setQuery(e.target.value);
            openList();
            setActive(-1);
          }}
          onKeyDown={onKey}
          className={cn(
            controlReset,
            focusRing,
            "h-11 w-full rounded-pui-lg border border-pui-border bg-pui-surface pl-9 pr-9 text-sm text-pui-foreground shadow-pui-xs placeholder:text-pui-muted-foreground",
          )}
        />
        {query ? (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Clear"
            onClick={() => {
              setQuery("");
              setActive(-1);
              inputRef.current?.focus();
            }}
            className={cn(controlReset, "absolute right-2.5 top-1/2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-pui-full text-pui-muted-foreground hover:bg-pui-muted")}
          >
            <XIcon className="size-3.5" />
          </button>
        ) : null}
      </div>
      <AnimatePresence>
        {showList ? (
          <motion.div
            key="panel"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: reduced ? 0.1 : 0.16, ease: easings.out }}
            className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-lg"
          >
            {!q || recentCount ? (
              <div className="flex items-center justify-between px-3 pb-1 pt-2.5">
                <span id={`${id}-recent`} className="text-xs font-medium text-pui-muted-foreground">
                  Recent
                </span>
                {recent.length && !q ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setRecent([]);
                      setActive(-1);
                    }}
                    className={cn(controlReset, focusRing, "cursor-pointer rounded-pui-sm text-xs font-medium text-pui-primary-text hover:underline")}
                  >
                    Clear all
                  </button>
                ) : null}
              </div>
            ) : null}
            <ul id={`${id}-list`} role="listbox" aria-label="Search suggestions" className={cn(listReset, "max-h-72 overflow-y-auto pb-1.5")}>
              {options.map((opt, i) => (
                <li
                  key={`${opt.kind}-${opt.text}`}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onPointerDown={(e) => e.preventDefault()}
                  onPointerMove={() => i !== active && setActive(i)}
                  onPointerUp={() => run(opt.text)}
                  className={cn(
                    "group mx-1.5 flex cursor-pointer items-center gap-2.5 rounded-pui-md px-2 py-2 text-sm text-pui-muted-foreground",
                    i === active && "bg-pui-muted text-pui-foreground",
                    opt.kind === "suggestion" && i === recentCount && recentCount > 0 && "mt-1",
                  )}
                >
                  {opt.kind === "recent" ? (
                    <ClockIcon aria-hidden="true" className="size-4 shrink-0 opacity-70" />
                  ) : (
                    <SearchIcon aria-hidden="true" className="size-4 shrink-0 opacity-70" />
                  )}
                  <span className="min-w-0 flex-1 truncate">
                    <Highlight text={opt.text} query={q} />
                  </span>
                  {opt.kind === "recent" ? (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={`Remove ${opt.text} from recent searches`}
                      onPointerUp={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        remove(opt.text);
                      }}
                      className={cn(
                        controlReset,
                        "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-pui-full text-pui-muted-foreground opacity-0 hover:bg-pui-background group-hover:opacity-100",
                        i === active && "opacity-100",
                      )}
                    >
                      <XIcon className="size-3.5" />
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
            {!q && !recent.length ? <p className="m-0 px-3 pb-3 text-sm text-pui-muted-foreground">Your recent searches will show up here.</p> : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
