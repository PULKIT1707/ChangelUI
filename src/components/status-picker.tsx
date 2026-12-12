"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useClickOutside } from "../hooks/use-click-outside";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { CheckIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type StatusKind = "backlog" | "todo" | "started" | "review" | "done" | "canceled";
export interface StatusOption {
  id: string;
  label: string;
  kind: StatusKind;
  /** 0-1 fill of the ring for started / review states. Defaults: started 0.5, review 0.75. */
  progress?: number;
}
export interface StatusPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Default: Backlog, Todo, In progress, In review, Done, Canceled. */
  options?: StatusOption[];
  /** Selected option id. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Show the status name next to the icon in the trigger. Default true. */
  showLabel?: boolean;
  /** Accessible name prefix of the trigger. Default "Status". */
  label?: string;
  /** Default "Change status…". */
  placeholder?: string;
  disabled?: boolean;
}
const DEFAULT_STATUSES: StatusOption[] = [
  { id: "backlog", label: "Backlog", kind: "backlog" },
  { id: "todo", label: "Todo", kind: "todo" },
  { id: "in-progress", label: "In progress", kind: "started" },
  { id: "in-review", label: "In review", kind: "review" },
  { id: "done", label: "Done", kind: "done" },
  { id: "canceled", label: "Canceled", kind: "canceled" },
];
const TONE: Record<StatusKind, string> = {
  backlog: "text-pui-muted-foreground",
  todo: "text-pui-muted-foreground",
  started: "text-pui-warning",
  review: "text-pui-success",
  done: "text-pui-primary",
  canceled: "text-pui-muted-foreground",
};
const PIE = 2 * Math.PI * 2.5;
/** Linear-style status ring: dashed, empty, pie-filled by progress, checked or crossed. */
function StatusIcon({ option, reduced }: { option: StatusOption; reduced: boolean }) {
  const p = option.progress ?? (option.kind === "started" ? 0.5 : option.kind === "review" ? 0.75 : 0);
  const t = reduced ? { duration: 0 } : springs.smooth;
  const solid = option.kind === "done" || option.kind === "canceled";
  return (
    <svg aria-hidden="true" viewBox="0 0 14 14" className={cn(blockReset, "size-3.5 shrink-0", TONE[option.kind])}>
      <circle cx="7" cy="7" r="6" fill={solid ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeDasharray={option.kind === "backlog" ? "1.6 1.6" : undefined} />
      {option.kind === "started" || option.kind === "review" ? (
        <motion.circle
          cx="7"
          cy="7"
          r="2.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          transform="rotate(-90 7 7)"
          initial={reduced ? false : { strokeDasharray: `0 ${PIE}` }}
          animate={{ strokeDasharray: `${p * PIE} ${PIE}` }}
          transition={t}
        />
      ) : null}
      {option.kind === "done" ? (
        <motion.path d="M4.2 7.2 6.1 9 9.8 5.2" fill="none" stroke="var(--pui-surface)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={t} />
      ) : null}
      {option.kind === "canceled" ? <path d="M5 5l4 4M9 5l-4 4" fill="none" stroke="var(--pui-surface)" strokeWidth="1.6" strokeLinecap="round" /> : null}
    </svg>
  );
}
/**
 * Issue-status menu from project trackers: a compact trigger with a progress ring that animates
 * between states, and a filterable listbox with number-key shortcuts, arrow keys, Enter and
 * Escape, so triage stays on the keyboard.
 */
export const StatusPicker = React.forwardRef<HTMLDivElement, StatusPickerProps>(function StatusPicker(
  { options = DEFAULT_STATUSES, value, defaultValue, onValueChange, showLabel = true, label = "Status", placeholder = "Change status…", disabled = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [selected, setSelected] = useControllableState<string>({ value, defaultValue: defaultValue ?? options[0]?.id ?? "", onChange: onValueChange, name: "StatusPicker" });
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const current = options.find((o) => o.id === selected) ?? options[0];
  const q = query.trim().toLowerCase();
  const shown = options.filter((o) => !q || o.label.toLowerCase().includes(q));
  const close = (focus = true) => {
    setOpen(false);
    setQuery("");
    if (focus) triggerRef.current?.focus();
  };
  useClickOutside(rootRef, () => close(false), { enabled: open });
  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  const openMenu = () => {
    setActive(Math.max(0, options.findIndex((o) => o.id === selected)));
    setOpen(true);
  };
  const pick = (o: StatusOption | undefined) => {
    if (!o) return;
    setSelected(o.id);
    close();
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = shown.length || 1;
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(shown[active]);
    } else if (!query && /^[1-9]$/.test(e.key)) {
      e.preventDefault();
      pick(options[Number(e.key) - 1]);
    } else if (e.key === "Tab") {
      close(false);
    }
  };
  const mergedRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  if (!current) return null;
  return (
    <div
      ref={mergedRef}
      {...props}
      data-state={open ? "open" : "closed"}
      className={cn(blockReset, "relative inline-flex", className)}
    >
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${label}: ${current.label}`}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            openMenu();
          }
        }}
        className={cn(
          controlReset,
          focusRing,
          "inline-flex h-8 cursor-pointer items-center gap-2 rounded-pui-md border border-pui-border bg-pui-surface px-2.5 text-sm text-pui-foreground shadow-xs transition-colors hover:bg-pui-muted disabled:cursor-not-allowed disabled:opacity-50",
          !showLabel && "w-8 justify-center px-0",
        )}
      >
        <motion.span key={current.id} initial={reduced ? false : { scale: 0.5, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={reduced ? { duration: 0 } : springs.bouncy} className={cn(blockReset, "inline-flex")}>
          <StatusIcon option={current} reduced={reduced} />
        </motion.span>
        {showLabel ? <span className={cn(blockReset, "whitespace-nowrap")}>{current.label}</span> : null}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={reduced ? false : { opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96, y: -4 }}
            transition={reduced ? { duration: 0 } : springs.snappy}
            className={cn(blockReset, "absolute left-0 top-full z-50 mt-1.5 w-60 origin-top-left overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-md")}
          >
            <input
              ref={inputRef}
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-activedescendant={shown[active] ? `${id}-o-${shown[active].id}` : undefined}
              aria-label="Filter statuses"
              aria-autocomplete="list"
              value={query}
              onChange={(e) => {
                setQuery(e.currentTarget.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={placeholder}
              className={cn(controlReset, "h-9 w-full border-b border-pui-border px-3 text-sm text-pui-foreground outline-hidden placeholder:text-pui-muted-foreground")}
            />
            <ul id={`${id}-list`} role="listbox" aria-label={label} className={cn(listReset, "max-h-64 overflow-auto p-1")}>
              {shown.length ? (
                shown.map((o, i) => {
                  const n = options.indexOf(o) + 1;
                  return (
                    // Keyboard selection runs through the combobox input (aria-activedescendant).
                    // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                    <li
                      key={o.id}
                      id={`${id}-o-${o.id}`}
                      role="option"
                      aria-selected={o.id === selected}
                      onPointerMove={() => setActive(i)}
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => pick(o)}
                      className={cn(blockReset, "relative flex h-8 cursor-pointer items-center gap-2 rounded-pui-sm px-2 text-sm", i === active ? "text-pui-foreground" : "text-pui-foreground/90")}
                    >
                      {i === active ? <motion.span layoutId={`${id}-hl`} transition={reduced ? { duration: 0 } : springs.snappy} aria-hidden="true" className={cn(blockReset, "absolute inset-0 rounded-pui-sm bg-pui-muted")} /> : null}
                      <span className={cn(blockReset, "relative inline-flex")}>
                        <StatusIcon option={o} reduced />
                      </span>
                      <span className={cn(blockReset, "relative flex-1 truncate")}>{o.label}</span>
                      {o.id === selected ? <CheckIcon aria-hidden="true" className={cn(blockReset, "relative size-3.5 text-pui-muted-foreground")} /> : null}
                      {n <= 9 ? <kbd className={cn(blockReset, "relative font-sans text-xs tabular-nums text-pui-muted-foreground")}>{n}</kbd> : null}
                    </li>
                  );
                })
              ) : (
                <li role="presentation" className={cn(blockReset, "px-2 py-3 text-center text-sm text-pui-muted-foreground")}>
                  No matching status
                </li>
              )}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
