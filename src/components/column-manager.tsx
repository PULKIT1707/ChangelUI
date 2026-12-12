"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { LockIcon, RotateCcwIcon, SearchIcon } from "../lib/icons";
import { durations, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "./popover";
import { SortableHandle, SortableItem, SortableList } from "./sortable-list";
import { Switch } from "./switch";

export interface ColumnDef {
  id: string;
  label: string;
  /** Always shown: its switch is locked on. */
  required?: boolean;
  /** Relative width in the layout preview. Default 1. */
  width?: number;
}

/** Serializable column setup. Same shape as TanStack Table's order, visibility (as a list) and pinning. */
export interface ColumnState {
  /** Every column id in display order (pinned columns keep their slot for when they're unpinned). */
  order: string[];
  hidden: string[];
  pinned: { left: string[]; right: string[] };
}

export type ColumnPin = "left" | "right";

export interface ResolvedColumn<C extends ColumnDef = ColumnDef> {
  column: C;
  pinned: ColumnPin | null;
}

export interface ColumnManagerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  columns: readonly ColumnDef[];
  /** Controlled state; pair with onValueChange. */
  value?: ColumnState;
  /** Uncontrolled initial state. Default: column order, nothing hidden or pinned. */
  defaultValue?: ColumnState;
  onValueChange?: (state: ColumnState) => void;
  /** What Reset goes back to. Default: column order, nothing hidden or pinned. */
  resetValue?: ColumnState;
  /** Render the panel in place instead of a trigger button and popover. Default false. */
  inline?: boolean;
  /** Pin buttons per row. Default true. */
  allowPinning?: boolean;
  /** Heading and trigger text. Default "Columns". */
  label?: string;
  /** Default "Search columns". */
  searchPlaceholder?: string;
  /** Popover alignment against the trigger. Default "end". */
  align?: "start" | "center" | "end";
  /** Popover open state (popover mode). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const unique = (ids: readonly string[]) => Array.from(new Set(ids));

/** Default state for a column list: the given order, nothing hidden or pinned. */
export function defaultColumnState(columns: readonly ColumnDef[]): ColumnState {
  return { order: columns.map((c) => c.id), hidden: [], pinned: { left: [], right: [] } };
}

/**
 * Makes a (possibly stale, persisted) state fit the current columns: unknown ids are dropped,
 * new columns are appended to the order, and required columns are never hidden.
 */
export function normalizeColumnState(columns: readonly ColumnDef[], state: ColumnState | undefined): ColumnState {
  if (!state) return defaultColumnState(columns);
  const known = new Set(columns.map((c) => c.id));
  const required = new Set(columns.filter((c) => c.required).map((c) => c.id));
  const order = unique(state.order.filter((id) => known.has(id)));
  for (const c of columns) if (!order.includes(c.id)) order.push(c.id);
  const left = unique(state.pinned.left.filter((id) => known.has(id)));
  const right = unique(state.pinned.right.filter((id) => known.has(id) && !left.includes(id)));
  return { order, hidden: unique(state.hidden.filter((id) => known.has(id) && !required.has(id))), pinned: { left, right } };
}

/** Visible columns in display order (left-pinned, then the rest, then right-pinned), with their pin side. */
export function getVisibleColumns<C extends ColumnDef>(columns: readonly C[], state: ColumnState | undefined): ResolvedColumn<C>[] {
  const s = normalizeColumnState(columns, state);
  const byId = new Map(columns.map((c) => [c.id, c]));
  const hidden = new Set(s.hidden);
  const pinned = new Set([...s.pinned.left, ...s.pinned.right]);
  const pick = (ids: readonly string[], side: ColumnPin | null) =>
    ids.flatMap((id) => {
      const column = byId.get(id);
      return column && !hidden.has(id) ? [{ column, pinned: side }] : [];
    });
  return [...pick(s.pinned.left, "left"), ...pick(s.order.filter((id) => !pinned.has(id)), null), ...pick(s.pinned.right, "right")];
}

const sameState = (a: ColumnState, b: ColumnState) =>
  a.order.join("\u0000") === b.order.join("\u0000") &&
  [...a.hidden].sort().join("\u0000") === [...b.hidden].sort().join("\u0000") &&
  a.pinned.left.join("\u0000") === b.pinned.left.join("\u0000") &&
  a.pinned.right.join("\u0000") === b.pinned.right.join("\u0000");

function Glyph({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={cn(blockReset, "block shrink-0", className)}>
      {children}
    </svg>
  );
}

function ColumnsGlyph({ className }: { className?: string }) {
  return (
    <Glyph className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16M15 4v16" />
    </Glyph>
  );
}

function PinGlyph({ side, className }: { side: ColumnPin; className?: string }) {
  return (
    <Glyph className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d={side === "left" ? "M9 4v16" : "M15 4v16"} />
      <path d={side === "left" ? "M3.5 8h5M3.5 12h5M3.5 16h5" : "M15.5 8h5M15.5 12h5M15.5 16h5"} strokeWidth={1.5} />
    </Glyph>
  );
}

/** Wraps the first match of `query` in a <mark>. */
function Highlight({ text, query }: { text: string; query: string }) {
  const i = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className={cn(blockReset, "rounded-[3px] bg-pui-warning/25 text-inherit")}>{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

const pinButton = cn(
  controlReset,
  focusRing,
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground transition-[color,background-color,opacity] hover:bg-pui-muted hover:text-pui-foreground aria-pressed:bg-pui-primary/12 aria-pressed:text-pui-primary-text [&_svg]:size-3.5",
);

interface RowProps {
  column: ColumnDef;
  shown: boolean;
  pinned: ColumnPin | null;
  allowPinning: boolean;
  query: string;
  onShow: (shown: boolean) => void;
  onPin: (side: ColumnPin | null) => void;
  onActive: (id: string | null) => void;
  handle: React.ReactNode;
}

function RowBody({ column, shown, pinned, allowPinning, query, onShow, onPin, onActive, handle }: RowProps) {
  return (
    <div
      onPointerEnter={() => onActive(column.id)}
      onPointerLeave={() => onActive(null)}
      onFocus={() => onActive(column.id)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) onActive(null);
      }}
      className={cn(blockReset, "group/col flex h-9 min-w-0 items-center gap-1 pe-1.5", handle ? "ps-0.5" : "ps-2.5")}
    >
      {handle}
      <span className={cn(blockReset, "flex min-w-0 flex-1 items-center gap-1.5 text-sm", shown ? "text-pui-foreground" : "text-pui-muted-foreground")}>
        <span className={cn(blockReset, "truncate", !shown && "line-through decoration-pui-muted-foreground/50")}>
          <Highlight text={column.label} query={query} />
        </span>
        {column.required ? (
          <span title="Always shown" className={cn(blockReset, "inline-flex text-pui-muted-foreground")}>
            <LockIcon className="size-3" />
            <span className={cn(blockReset, "sr-only")}>(always shown)</span>
          </span>
        ) : null}
      </span>
      {allowPinning
        ? (["left", "right"] as const).map((side) => (
            <button
              key={side}
              type="button"
              aria-pressed={pinned === side}
              aria-label={`Pin ${column.label} to the ${side}`}
              title={pinned === side ? "Unpin" : `Pin ${side}`}
              onClick={() => onPin(pinned === side ? null : side)}
              className={cn(pinButton, pinned !== side && "sm:opacity-0 sm:group-focus-within/col:opacity-100 sm:group-hover/col:opacity-100")}
            >
              <PinGlyph side={side} />
            </button>
          ))
        : null}
      <Switch
        size="sm"
        checked={shown}
        disabled={column.required}
        onCheckedChange={onShow}
        aria-label={`Show ${column.label}`}
        className="ms-1"
      />
    </div>
  );
}

/** A mini table: visible columns as header + body lines, pinned zones tinted, the active one lit. */
function LayoutPreview({ columns, state, active, reduced }: { columns: readonly ColumnDef[]; state: ColumnState; active: string | null; reduced: boolean }) {
  const visible = getVisibleColumns(columns, state);
  return (
    <div aria-hidden="true" className={cn(blockReset, "flex h-12 gap-px overflow-hidden rounded-pui-md border border-pui-border bg-pui-border")}>
      {visible.length === 0 ? <div className={cn(blockReset, "flex-1 bg-pui-background")} /> : null}
      {visible.map(({ column, pinned }, i) => {
        const next = visible[i + 1];
        const edge = (pinned === "left" && next?.pinned !== "left") || (pinned !== "right" && next?.pinned === "right");
        const lit = active === column.id;
        return (
          <motion.div
            key={column.id}
            layout={reduced ? false : "position"}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={reduced ? { duration: durations.fast } : springs.snappy}
            style={{ flexGrow: column.width ?? 1, flexBasis: 0 }}
            className={cn(
              blockReset,
              "relative flex min-w-0 flex-col gap-1 px-1 pt-1.5 transition-colors duration-(--pui-duration-base)",
              lit ? "bg-pui-primary/14" : pinned ? "bg-pui-muted" : "bg-pui-background",
            )}
          >
            {edge ? <span className={cn(blockReset, "absolute inset-y-0 -end-px z-10 w-0.5 bg-pui-muted-foreground/45")} /> : null}
            <span className={cn(blockReset, "block h-1.5 rounded-full", lit ? "bg-pui-primary" : "bg-pui-muted-foreground/45")} />
            <span className={cn(blockReset, "block h-1 w-4/5 rounded-full", lit ? "bg-pui-primary/45" : "bg-pui-muted-foreground/18")} />
            <span className={cn(blockReset, "block h-1 w-3/5 rounded-full", lit ? "bg-pui-primary/45" : "bg-pui-muted-foreground/18")} />
          </motion.div>
        );
      })}
    </div>
  );
}

const groupLabel = cn(blockReset, "px-2.5 pt-2 pb-1 text-[0.6875rem] font-semibold tracking-wide text-pui-muted-foreground uppercase");

/**
 * Column chooser for wide tables: switch columns on and off, drag (or Space + arrows) to reorder,
 * pin to the left or right, search long lists, and Reset when the setup drifts from the default.
 * A mini table preview shows the result and lights up the column under the pointer or focus. The
 * state is a plain serializable object that survives schema changes (see normalizeColumnState),
 * and getVisibleColumns turns it into the columns to render. The ref goes to the root.
 */
export const ColumnManager = React.forwardRef<HTMLDivElement, ColumnManagerProps>(function ColumnManager(
  {
    columns,
    value: valueProp,
    defaultValue,
    onValueChange,
    resetValue,
    inline = false,
    allowPinning = true,
    label = "Columns",
    searchPlaceholder = "Search columns",
    align = "end",
    open,
    defaultOpen,
    onOpenChange,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [raw, setRaw] = useControllableState<ColumnState>({
    value: valueProp,
    defaultValue: () => normalizeColumnState(columns, defaultValue),
    onChange: onValueChange,
  });
  const state = normalizeColumnState(columns, raw);
  const reset = normalizeColumnState(columns, resetValue);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const byId = new Map(columns.map((c) => [c.id, c]));
  const nameOf = (cid: string) => byId.get(cid)?.label ?? cid;
  const hidden = new Set(state.hidden);
  const pinnedSet = new Set([...state.pinned.left, ...state.pinned.right]);
  const shownCount = columns.length - state.hidden.length;
  const summary = `${shownCount} of ${columns.length} shown`;
  const dirty = !sameState(state, reset);

  const commit = (next: ColumnState, message?: string) => {
    setRaw(normalizeColumnState(columns, next));
    if (message) setAnnouncement(message);
  };
  const show = (cid: string, on: boolean) => {
    const next = { ...state, hidden: on ? state.hidden.filter((h) => h !== cid) : [...state.hidden, cid] };
    commit(next, `${nameOf(cid)} ${on ? "shown" : "hidden"}. ${columns.length - next.hidden.length} of ${columns.length} shown.`);
  };
  const pin = (cid: string, side: ColumnPin | null) => {
    const left = state.pinned.left.filter((p) => p !== cid);
    const right = state.pinned.right.filter((p) => p !== cid);
    // A newly pinned column sits next to the unpinned ones, where it was closest.
    if (side === "left") left.push(cid);
    if (side === "right") right.unshift(cid);
    commit({ ...state, pinned: { left, right } }, side ? `${nameOf(cid)} pinned to the ${side}.` : `${nameOf(cid)} unpinned.`);
  };
  const reorderMain = (ids: string[]) => {
    const queue = [...ids];
    commit({ ...state, order: state.order.map((o) => (pinnedSet.has(o) ? o : (queue.shift() ?? o))) });
  };
  const reorderPinned = (side: ColumnPin, ids: string[]) => commit({ ...state, pinned: { ...state.pinned, [side]: ids } });

  const q = query.trim();
  const matches = q ? columns.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()) || c.id.toLowerCase().includes(q.toLowerCase())) : [];

  const row = (cid: string, handle: React.ReactNode) => {
    const column = byId.get(cid);
    if (!column) return null;
    return (
      <RowBody
        column={column}
        shown={!hidden.has(cid)}
        pinned={state.pinned.left.includes(cid) ? "left" : state.pinned.right.includes(cid) ? "right" : null}
        allowPinning={allowPinning}
        query={q}
        onShow={(on) => show(cid, on)}
        onPin={(side) => pin(cid, side)}
        onActive={setActive}
        handle={handle}
      />
    );
  };

  const group = (title: string | null, ids: string[], onReorder: (ids: string[]) => void) =>
    ids.length === 0 ? null : (
      <div role="group" aria-label={title ?? label}>
        {title ? <div className={groupLabel}>{title}</div> : null}
        <SortableList
          values={ids}
          onValuesChange={onReorder}
          handle
          gap={0}
          announcements={{
            pickedUp: (cid, pos, total) => `Picked up ${nameOf(cid)}, position ${pos} of ${total}.`,
            moved: (cid, pos, total) => `${nameOf(cid)} moved to position ${pos} of ${total}.`,
            dropped: (cid, pos, total) => `${nameOf(cid)} dropped at position ${pos} of ${total}.`,
            cancelled: (cid, pos, total) => `Cancelled. ${nameOf(cid)} is back at position ${pos} of ${total}.`,
          }}
        >
          {ids.map((cid) => (
            <SortableItem
              key={cid}
              value={cid}
              label={nameOf(cid)}
              className="rounded-pui-md border-transparent bg-transparent shadow-none hover:bg-pui-muted/60 data-[state=dragging]:bg-pui-surface data-[state=lifted]:bg-pui-surface"
            >
              {row(cid, <SortableHandle aria-label={`Reorder ${nameOf(cid)}`} className="size-7" />)}
            </SortableItem>
          ))}
        </SortableList>
      </div>
    );

  const panel = (
    <div className={cn(blockReset, "flex min-w-0 flex-col")}>
      <div className={cn(blockReset, "flex flex-col gap-2.5 border-b border-pui-border p-3")}>
        <div className={cn(blockReset, "flex items-baseline gap-2")}>
          <h3 id={`${id}-title`} className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>
            {label}
          </h3>
          <span className={cn(blockReset, "ms-auto text-xs text-pui-muted-foreground tabular-nums")}>{summary}</span>
        </div>
        <LayoutPreview columns={columns} state={state} active={active} reduced={reduced} />
        <label className={cn(blockReset, "relative flex items-center")}>
          <SearchIcon className="pointer-events-none absolute start-2.5 size-3.5 text-pui-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
              }
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className={cn(
              controlReset,
              focusRing,
              "h-8 w-full min-w-0 rounded-pui-md border border-pui-input bg-pui-background ps-8 pe-2.5 text-sm text-pui-foreground placeholder:text-pui-muted-foreground focus-visible:outline-offset-0 [&::-webkit-search-cancel-button]:hidden",
            )}
          />
        </label>
      </div>
      <motion.div layoutScroll className={cn(blockReset, "max-h-80 min-h-0 overflow-y-auto overscroll-contain p-1.5")}>
        {q ? (
          <>
            <div className={groupLabel}>{matches.length === 0 ? "No matches" : "Clear the search to reorder"}</div>
            {matches.length === 0 ? (
              <p className={cn(blockReset, "px-2.5 pb-3 text-sm text-pui-muted-foreground")}>No columns match “{q}”.</p>
            ) : (
              <ul aria-label={`${label} matching ${q}`} className={cn(listReset, "flex flex-col")}>
                {matches.map((c) => (
                  <li key={c.id} className={cn(blockReset, "rounded-pui-md hover:bg-pui-muted/60")}>
                    {row(c.id, null)}
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <>
            {group("Pinned left", state.pinned.left, (ids) => reorderPinned("left", ids))}
            {group(
              state.pinned.left.length || state.pinned.right.length ? "Scrolling" : null,
              state.order.filter((o) => !pinnedSet.has(o)),
              reorderMain,
            )}
            {group("Pinned right", state.pinned.right, (ids) => reorderPinned("right", ids))}
          </>
        )}
      </motion.div>
      <div className={cn(blockReset, "flex items-center gap-1.5 border-t border-pui-border p-2")}>
        <AnimatePresence initial={false}>
          {state.hidden.length > 0 ? (
            <motion.span key="all" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: durations.fast }}>
              <Button variant="ghost" size="sm" onClick={() => commit({ ...state, hidden: [] }, `All ${columns.length} columns shown.`)}>
                Show all
              </Button>
            </motion.span>
          ) : null}
        </AnimatePresence>
        <Button
          variant="ghost"
          tone="neutral"
          size="sm"
          disabled={!dirty}
          onClick={() => {
            commit(reset, "Columns reset to the default.");
            setQuery("");
          }}
          leadingIcon={<RotateCcwIcon className="size-3.5" />}
          className="ms-auto"
        >
          Reset
        </Button>
        {inline ? null : (
          <PopoverClose asChild>
            <Button size="sm">Done</Button>
          </PopoverClose>
        )}
      </div>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {announcement}
      </span>
    </div>
  );

  if (inline) {
    return (
      <div
        ref={ref}
        role="region"
        aria-labelledby={`${id}-title`}
        data-dirty={dirty ? "" : undefined}
        {...props}
        className={cn(blockReset, "w-full max-w-sm overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-sm", className)}
      >
        {panel}
      </div>
    );
  }

  return (
    <div ref={ref} data-dirty={dirty ? "" : undefined} {...props} className={cn(blockReset, "inline-flex", className)}>
      <Popover open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <Button variant="outline" tone="neutral" size="sm" leadingIcon={<ColumnsGlyph className="size-3.5" />}>
            {label}
            {state.hidden.length > 0 ? (
              <span className={cn(blockReset, "rounded-pui-full bg-pui-primary/12 px-1.5 text-[0.6875rem] leading-4.5 font-semibold text-pui-primary-text tabular-nums")}>
                <span aria-hidden="true">
                  {shownCount}/{columns.length}
                </span>
                <span className={cn(blockReset, "sr-only")}>, {summary}</span>
              </span>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent align={align} aria-label={label} className="w-80 overflow-hidden p-0">
          {panel}
        </PopoverContent>
      </Popover>
    </div>
  );
});
