"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon, PlusIcon, SearchIcon, XIcon } from "../lib/icons";
import { djb2 } from "../lib/ids";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PickerLabel {
  id: string;
  name: string;
  /** Any CSS color, e.g. "var(--pui-danger)". */
  color: string;
  description?: string;
}

export interface LabelPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options: readonly PickerLabel[];
  /** Selected label ids. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** Enables "Create label". Return the new label (or nothing to use the suggested one). */
  onCreate?: (label: PickerLabel) => PickerLabel | void;
  /** Colors offered to new labels; one is picked from the name. */
  palette?: readonly string[];
  /** Heading. Default "Labels". */
  title?: string;
  placeholder?: string;
}

const defaultPalette = ["var(--pui-primary)", "var(--pui-success)", "var(--pui-warning)", "var(--pui-danger)", "var(--pui-info)", "var(--pui-muted-foreground)"];

const soft = (color: string, pct: number) => `color-mix(in oklab, ${color} ${pct}%, transparent)`;
const ink = (color: string) => `color-mix(in oklab, ${color} 62%, var(--pui-foreground))`;

/**
 * A label picker like the one on issue trackers: filter by typing, toggle labels with the keyboard,
 * see the picks as colored chips, and create a missing label in place with a color picked for it.
 */
export const LabelPicker = React.forwardRef<HTMLDivElement, LabelPickerProps>(function LabelPicker(
  {
    options,
    value: valueProp,
    defaultValue = [],
    onValueChange,
    onCreate,
    palette = defaultPalette,
    title = "Labels",
    placeholder = "Filter or create labels",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState(defaultValue);
  const selected = valueProp ?? inner;
  const [created, setCreated] = React.useState<PickerLabel[]>([]);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [announce, setAnnounce] = React.useState("");
  const listRef = React.useRef<HTMLDivElement>(null);

  const all = React.useMemo(() => [...options, ...created.filter((c) => !options.some((o) => o.id === c.id))], [options, created]);
  const q = query.trim().toLowerCase();
  const shown = q ? all.filter((l) => l.name.toLowerCase().includes(q) || l.description?.toLowerCase().includes(q)) : all;
  const exact = all.some((l) => l.name.toLowerCase() === q);
  const canCreate = Boolean(onCreate && q && !exact);
  const rows = shown.length + (canCreate ? 1 : 0);
  const active = Math.min(activeIndex, Math.max(rows - 1, 0));
  const newColor = palette[djb2(q) % palette.length] ?? "var(--pui-primary)";
  const byId = new Map(all.map((l) => [l.id, l]));

  const commit = (next: string[]) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  };
  const toggle = (label: PickerLabel) => {
    const on = selected.includes(label.id);
    commit(on ? selected.filter((s) => s !== label.id) : [...selected, label.id]);
    setAnnounce(`${label.name} ${on ? "removed" : "added"}`);
  };
  const create = () => {
    const name = query.trim();
    const suggested: PickerLabel = { id: `new-${name.toLowerCase().replace(/\s+/g, "-")}`, name, color: newColor };
    const label = onCreate?.(suggested) ?? suggested;
    setCreated((c) => [...c, label]);
    commit([...selected, label.id]);
    setQuery("");
    setAnnounce(`Created and added ${label.name}`);
  };
  const choose = (index: number) => {
    const label = shown[index];
    if (label) toggle(label);
    else if (canCreate) create();
  };

  const optionKey = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    choose(index);
  };

  React.useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") setActiveIndex((active + 1) % Math.max(rows, 1));
    else if (e.key === "ArrowUp") setActiveIndex((active - 1 + rows) % Math.max(rows, 1));
    else if (e.key === "Home") setActiveIndex(0);
    else if (e.key === "End") setActiveIndex(Math.max(rows - 1, 0));
    else if (e.key === "Enter") {
      if (rows) choose(active);
    } else if (e.key === "Escape" && query) setQuery("");
    else if (e.key === "Backspace" && !query && selected.length) {
      const last = byId.get(selected[selected.length - 1] ?? "");
      if (last) toggle(last);
    } else return;
    e.preventDefault();
  };

  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-opt-${i}`;
  const chipTransition = reduced ? { duration: 0 } : springs.snappy;

  return (
    <div
      ref={ref}
      {...props}
      className={cn(blockReset, "flex w-full max-w-sm flex-col overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface text-sm text-pui-foreground shadow-pui-md", className)}
    >
      <div className={cn(blockReset, "flex items-center justify-between gap-2 px-3 pt-3")}>
        <p id={`${id}-title`} className={cn(blockReset, "m-0 text-xs font-semibold tracking-wide text-pui-muted-foreground uppercase")}>
          {title}
        </p>
        {selected.length ? (
          <button
            type="button"
            onClick={() => {
              commit([]);
              setAnnounce("All labels removed");
            }}
            className={cn(controlReset, focusRing, "cursor-pointer rounded-pui-sm text-xs text-pui-muted-foreground hover:text-pui-foreground")}
          >
            Clear
          </button>
        ) : null}
      </div>
      <ul aria-label="Selected labels" className={cn(listReset, "flex min-h-8 flex-wrap gap-1.5 px-3 pt-2")}>
        <AnimatePresence initial={false} mode="popLayout">
          {selected.map((sid) => {
            const l = byId.get(sid);
            if (!l) return null;
            return (
              <motion.li
                key={sid}
                layout={!reduced}
                initial={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
                transition={chipTransition}
                className={cn(blockReset, "inline-flex h-6 items-center gap-1 rounded-full border pr-0.5 pl-2 text-xs font-medium")}
                style={{ background: soft(l.color, 16), borderColor: soft(l.color, 40), color: ink(l.color) }}
              >
                <span aria-hidden="true" className={cn(blockReset, "size-1.5 rounded-full")} style={{ background: l.color }} />
                {l.name}
                <button
                  type="button"
                  aria-label={`Remove ${l.name}`}
                  onClick={() => toggle(l)}
                  className={cn(controlReset, focusRing, "grid size-5 cursor-pointer place-items-center rounded-full opacity-70 hover:opacity-100")}
                >
                  <XIcon className="size-3" />
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
        {selected.length === 0 ? <li className={cn(blockReset, "self-center text-xs text-pui-muted-foreground")}>None yet</li> : null}
      </ul>
      <div className={cn(blockReset, "relative mx-3 mt-3")}>
        <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-pui-muted-foreground" />
        <input
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={rows ? optionId(active) : undefined}
          aria-label={placeholder}
          value={query}
          placeholder={placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoComplete="off"
          className={cn(
            controlReset,
            "h-9 w-full rounded-pui-md border border-pui-input bg-pui-background pr-2.5 pl-8 outline-hidden transition-[border-color,box-shadow] duration-(--pui-duration-base) placeholder:text-pui-muted-foreground focus-visible:border-pui-ring focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]",
          )}
        />
      </div>
      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-multiselectable="true"
        aria-labelledby={`${id}-title`}
        className={cn(blockReset, "mt-2 flex max-h-64 flex-col gap-0.5 overflow-y-auto px-1.5 pb-1.5")}
      >
        {shown.map((l, i) => {
          const on = selected.includes(l.id);
          return (
            <div
              key={l.id}
              id={optionId(i)}
              data-index={i}
              role="option"
              aria-selected={on}
              data-active={i === active ? "" : undefined}
              onPointerMove={() => i !== active && setActiveIndex(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
              tabIndex={-1}
              onKeyDown={(e) => optionKey(e, i)}
              className={cn(blockReset, "flex cursor-pointer items-start gap-2.5 rounded-pui-md px-2 py-1.5 data-active:bg-pui-muted")}
            >
              <span
                aria-hidden="true"
                className={cn(
                  blockReset,
                  "mt-0.5 grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors duration-(--pui-duration-fast)",
                  on ? "border-pui-primary bg-pui-primary text-pui-primary-foreground" : "border-pui-input",
                )}
              >
                {on ? (
                  <motion.span initial={{ scale: reduced ? 1 : 0.4 }} animate={{ scale: 1 }} transition={reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out }} className={blockReset}>
                    <CheckIcon className="size-3" />
                  </motion.span>
                ) : null}
              </span>
              <span aria-hidden="true" className={cn(blockReset, "mt-1 size-2.5 shrink-0 rounded-full")} style={{ background: l.color, boxShadow: `0 0 0 3px ${soft(l.color, 20)}` }} />
              <span className={cn(blockReset, "flex min-w-0 flex-col")}>
                <span className={cn(blockReset, "truncate font-medium")}>{l.name}</span>
                {l.description ? <span className={cn(blockReset, "truncate text-xs text-pui-muted-foreground")}>{l.description}</span> : null}
              </span>
            </div>
          );
        })}
        {canCreate ? (
          <div
            id={optionId(shown.length)}
            data-index={shown.length}
            role="option"
            aria-selected={false}
            data-active={active === shown.length ? "" : undefined}
            data-create=""
            onPointerMove={() => active !== shown.length && setActiveIndex(shown.length)}
            onPointerDown={(e) => e.preventDefault()}
            onClick={create}
            tabIndex={-1}
            onKeyDown={(e) => optionKey(e, shown.length)}
            className={cn(blockReset, "flex cursor-pointer items-center gap-2.5 rounded-pui-md px-2 py-1.5 data-active:bg-pui-muted")}
          >
            <PlusIcon aria-hidden="true" className="size-4 text-pui-muted-foreground" />
            <span className={cn(blockReset, "truncate")}>
              Create label <span className={cn(blockReset, "inline-flex items-center gap-1 rounded-full px-1.5 font-medium")} style={{ background: soft(newColor, 16), color: ink(newColor) }}>
                <span aria-hidden="true" className={cn(blockReset, "size-1.5 rounded-full")} style={{ background: newColor }} />
                {query.trim()}
              </span>
            </span>
          </div>
        ) : null}
      </div>
      {rows === 0 ? <p className={cn(blockReset, "m-0 px-3 pb-3 text-center text-xs text-pui-muted-foreground")}>No labels match “{query.trim()}”</p> : null}
      <span role="status" className={cn(blockReset, "sr-only")}>
        {announce}
      </span>
    </div>
  );
});
