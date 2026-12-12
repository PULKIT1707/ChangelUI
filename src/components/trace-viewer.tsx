"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronRightIcon, ZoomOutIcon } from "../lib/icons";
import { easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { useControllableState } from "../hooks/use-controllable-state";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface TraceSpan {
  id: string;
  /** Parent span id. Spans without one (or with an unknown one) are roots. */
  parentId?: string | null;
  name: string;
  /** Service or component that ran the span, shown as a colored tag. */
  service?: string;
  /** Start time in ms (any epoch; only differences matter). */
  start: number;
  /** End time in ms. */
  end: number;
  /** Default "ok". */
  status?: "ok" | "error";
  attributes?: Readonly<Record<string, string | number | boolean>>;
}

export interface TraceRow {
  span: TraceSpan;
  depth: number;
  hasChildren: boolean;
}

export interface TraceViewerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  spans: readonly TraceSpan[];
  /** Accessible name of the span tree. Default "Trace". */
  label?: string;
  /** Controlled selected span id. */
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (id: string | null) => void;
  /** Span ids folded on first render. */
  defaultCollapsed?: readonly string[];
  /** Highlights the chain of spans that decides the total duration. Default true. */
  showCriticalPath?: boolean;
  /** Formats durations and offsets in ms. */
  formatDuration?: (ms: number) => string;
}

const defaultFormat = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(ms >= 10000 ? 1 : 2)}s` : `${ms < 10 ? ms.toFixed(1) : Math.round(ms)}ms`);

const SERVICE_COLORS = ["var(--pui-chart-1)", "var(--pui-chart-2)", "var(--pui-chart-3)", "var(--pui-chart-4)", "var(--pui-chart-5)"];

function childrenMap(spans: readonly TraceSpan[]) {
  const ids = new Set(spans.map((s) => s.id));
  const map = new Map<string | null, TraceSpan[]>();
  for (const span of spans) {
    const parent = span.parentId && ids.has(span.parentId) ? span.parentId : null;
    const list = map.get(parent) ?? [];
    list.push(span);
    map.set(parent, list);
  }
  for (const list of map.values()) list.sort((a, b) => a.start - b.start || a.end - b.end);
  return map;
}

/** Flattens spans into depth-first rows (children sorted by start), skipping folded subtrees. */
export function buildSpanRows(spans: readonly TraceSpan[], collapsed: ReadonlySet<string> = new Set()): TraceRow[] {
  const map = childrenMap(spans);
  const rows: TraceRow[] = [];
  const seen = new Set<string>();
  const walk = (parent: string | null, depth: number) => {
    for (const span of map.get(parent) ?? []) {
      if (seen.has(span.id)) continue;
      seen.add(span.id);
      const kids = map.get(span.id);
      rows.push({ span, depth, hasChildren: !!kids?.length });
      if (!collapsed.has(span.id)) walk(span.id, depth + 1);
    }
  };
  walk(null, 0);
  return rows;
}

/**
 * The spans that decide the trace's end time: from the root that ends last, repeatedly follow the
 * child that ends last.
 */
export function criticalPath(spans: readonly TraceSpan[]): Set<string> {
  const map = childrenMap(spans);
  const path = new Set<string>();
  const latest = (list: TraceSpan[] | undefined) => list?.reduce<TraceSpan | undefined>((best, s) => (!best || s.end > best.end ? s : best), undefined);
  let current = latest(map.get(null));
  while (current && !path.has(current.id)) {
    path.add(current.id);
    current = latest(map.get(current.id));
  }
  return path;
}

/**
 * A span waterfall on one time axis: nested rows that fold, the critical path highlighted, error
 * spans marked, a minimap to brush-zoom a time range, and a detail pane with the selected span's
 * attributes. Works for HTTP traces and LLM or tool runs alike.
 */
export const TraceViewer = React.forwardRef<HTMLDivElement, TraceViewerProps>(function TraceViewer(
  {
    spans,
    label = "Trace",
    selectedId: selectedProp,
    defaultSelectedId = null,
    onSelect,
    defaultCollapsed,
    showCriticalPath = true,
    formatDuration = defaultFormat,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [selected, setSelected] = useControllableState<string | null>({ value: selectedProp, defaultValue: defaultSelectedId, onChange: onSelect });
  const [collapsed, setCollapsed] = React.useState<ReadonlySet<string>>(() => new Set(defaultCollapsed));
  const [active, setActive] = React.useState<string | null>(null);
  const [view, setView] = React.useState<[number, number]>([0, 1]);
  const [brush, setBrush] = React.useState<[number, number] | null>(null);
  const rowRefs = React.useRef(new Map<string, HTMLDivElement>());
  const miniRef = React.useRef<HTMLDivElement>(null);

  const rows = React.useMemo(() => buildSpanRows(spans, collapsed), [spans, collapsed]);
  const critical = React.useMemo(() => (showCriticalPath ? criticalPath(spans) : new Set<string>()), [spans, showCriticalPath]);
  const t0 = spans.length ? Math.min(...spans.map((s) => s.start)) : 0;
  const t1 = spans.length ? Math.max(...spans.map((s) => s.end)) : 1;
  const total = Math.max(t1 - t0, 1e-6);
  const services = React.useMemo(() => [...new Set(spans.map((s) => s.service).filter((s): s is string => !!s))], [spans]);
  const colorOf = (service?: string) => (service ? SERVICE_COLORS[services.indexOf(service) % SERVICE_COLORS.length] : "var(--pui-muted-foreground)");

  const [v0, v1] = view;
  const span = v1 - v0;
  const place = (s: TraceSpan) => {
    const a = (s.start - t0) / total;
    const b = (s.end - t0) / total;
    const left = ((a - v0) / span) * 100;
    const width = Math.max(((b - a) / span) * 100, 0.4);
    return { left, width, visible: b >= v0 && a <= v1 };
  };
  const zoomed = v0 > 0 || v1 < 1;
  const focusKey = active && rows.some((r) => r.span.id === active) ? active : (selected ?? rows[0]?.span.id ?? null);
  const selectedSpan = spans.find((s) => s.id === selected) ?? null;

  const toggle = (spanId: string, open?: boolean) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      const shouldOpen = open ?? next.has(spanId);
      if (shouldOpen) next.delete(spanId);
      else next.add(spanId);
      return next;
    });
  const zoomTo = (s: TraceSpan) => {
    const a = (s.start - t0) / total;
    const b = (s.end - t0) / total;
    const pad = Math.max((b - a) * 0.08, 0.002);
    setView([Math.max(0, a - pad), Math.min(1, b + pad)]);
  };
  const move = (spanId: string) => {
    setActive(spanId);
    rowRefs.current.get(spanId)?.focus();
  };

  const onRowKey = (event: React.KeyboardEvent, row: TraceRow, index: number) => {
    const key = event.key;
    const parentId = row.span.parentId;
    if (key === "ArrowDown" || key === "ArrowUp") {
      const next = rows[index + (key === "ArrowDown" ? 1 : -1)];
      if (next) move(next.span.id);
    } else if (key === "Home" || key === "End") {
      const next = key === "Home" ? rows[0] : rows[rows.length - 1];
      if (next) move(next.span.id);
    } else if (key === "ArrowRight") {
      if (row.hasChildren && collapsed.has(row.span.id)) toggle(row.span.id, true);
      else if (row.hasChildren && rows[index + 1]) move(rows[index + 1]!.span.id);
    } else if (key === "ArrowLeft") {
      if (row.hasChildren && !collapsed.has(row.span.id)) toggle(row.span.id, false);
      else if (parentId && rows.some((r) => r.span.id === parentId)) move(parentId);
    } else if (key === "Enter" || key === " ") {
      setSelected(selected === row.span.id ? null : row.span.id);
    } else if (key === "z" || key === "Z") {
      zoomTo(row.span);
    } else if (key === "Escape" && zoomed) {
      setView([0, 1]);
    } else return;
    event.preventDefault();
  };

  const fraction = (clientX: number) => {
    const rect = miniRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  };
  const onBrushDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const f = fraction(event.clientX);
    setBrush([f, f]);
  };
  const onBrushMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (brush) setBrush([brush[0], fraction(event.clientX)]);
  };
  const onBrushUp = () => {
    if (!brush) return;
    const a = Math.min(...brush);
    const b = Math.max(...brush);
    setBrush(null);
    if (b - a > 0.01) setView([a, b]);
  };
  const shown = brush ? [Math.min(...brush), Math.max(...brush)] : view;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ f, label: formatDuration((v0 + f * span) * total) }));
  const errors = spans.filter((s) => s.status === "error").length;

  return (
    <div ref={ref} {...props} className={cn(blockReset, "w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-sm text-pui-surface-foreground", className)}>
      <div className={cn(blockReset, "flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-pui-border px-4 py-2.5 text-xs text-pui-muted-foreground")}>
        <span className={cn(blockReset, "font-semibold text-pui-foreground")}>{label}</span>
        <span className="tabular-nums">{formatDuration(total)}</span>
        <span className="tabular-nums">{spans.length} spans</span>
        {errors ? <span className={cn(blockReset, "font-medium text-pui-danger-text tabular-nums")}>{errors} failed</span> : null}
        {showCriticalPath && critical.size ? (
          <span className={cn(blockReset, "inline-flex items-center gap-1.5")}>
            <span aria-hidden="true" className={cn(blockReset, "h-2 w-4 rounded-pui-full bg-pui-primary")} />
            Critical path
          </span>
        ) : null}
        <span className={cn(blockReset, "ml-auto flex items-center gap-2")}>
          {services.map((s) => (
            <span key={s} className={cn(blockReset, "inline-flex items-center gap-1")}>
              <span aria-hidden="true" className={cn(blockReset, "size-2 rounded-pui-full")} style={{ background: colorOf(s) }} />
              {s}
            </span>
          ))}
        </span>
      </div>

      <div className={cn(blockReset, "border-b border-pui-border px-4 py-2")}>
        <div className={cn(blockReset, "mb-1 flex items-center justify-between text-[11px] text-pui-muted-foreground")}>
          <span id={`${id}-mini`}>Drag to zoom a time range{zoomed ? "" : ", or press Z on a span"}</span>
          {zoomed ? (
            <button
              type="button"
              onClick={() => setView([0, 1])}
              className={cn(controlReset, focusRing, "inline-flex cursor-pointer items-center gap-1 rounded-pui-sm px-1.5 py-0.5 font-medium text-pui-foreground hover:bg-pui-muted")}
            >
              <ZoomOutIcon className="size-3" aria-hidden="true" />
              Reset zoom
            </button>
          ) : null}
        </div>
        <div
          ref={miniRef}
          aria-hidden="true"
          onPointerDown={onBrushDown}
          onPointerMove={onBrushMove}
          onPointerUp={onBrushUp}
          onPointerCancel={() => setBrush(null)}
          className={cn(blockReset, "relative h-8 cursor-crosshair touch-none overflow-hidden rounded-pui-md bg-pui-muted/60 select-none")}
        >
          {buildSpanRows(spans).map((row, i, all) => {
            const a = (row.span.start - t0) / total;
            const b = (row.span.end - t0) / total;
            return (
              <span
                key={row.span.id}
                className={cn(blockReset, "absolute h-[3px] rounded-pui-full")}
                style={{
                  left: `${a * 100}%`,
                  width: `${Math.max((b - a) * 100, 0.3)}%`,
                  top: `${4 + (i / Math.max(all.length - 1, 1)) * 21}px`,
                  background: row.span.status === "error" ? "var(--pui-danger)" : critical.has(row.span.id) ? "var(--pui-primary)" : "var(--pui-muted-foreground)",
                  opacity: critical.has(row.span.id) || row.span.status === "error" ? 1 : 0.45,
                }}
              />
            );
          })}
          {shown[0]! > 0 || shown[1]! < 1 ? (
            <>
              <span className={cn(blockReset, "absolute inset-y-0 left-0 bg-pui-background/70")} style={{ width: `${shown[0]! * 100}%` }} />
              <span className={cn(blockReset, "absolute inset-y-0 right-0 bg-pui-background/70")} style={{ width: `${(1 - shown[1]!) * 100}%` }} />
              <span className={cn(blockReset, "absolute inset-y-0 border-x-2 border-pui-primary")} style={{ left: `${shown[0]! * 100}%`, width: `${(shown[1]! - shown[0]!) * 100}%` }} />
            </>
          ) : null}
        </div>
      </div>

      <div className={cn(blockReset, "grid grid-cols-[minmax(10rem,32%)_1fr] border-b border-pui-border text-[11px] text-pui-muted-foreground")}>
        <span className={cn(blockReset, "px-4 py-1.5 font-medium")}>Span</span>
        <span className={cn(blockReset, "relative mr-16 ml-3")}>
          {ticks.map((t) => (
            <span
              key={t.f}
              className={cn(blockReset, "absolute top-1.5 tabular-nums", t.f === 0 ? "" : t.f === 1 ? "-translate-x-full" : "-translate-x-1/2")}
              style={{ left: `${t.f * 100}%` }}
            >
              {t.label}
            </span>
          ))}
        </span>
      </div>

      <div role="tree" aria-label={label} aria-describedby={`${id}-mini`} className={cn(blockReset, "max-h-[26rem] overflow-y-auto py-1")}>
        {rows.map((row, index) => {
          const s = row.span;
          const pos = place(s);
          const isCritical = critical.has(s.id);
          const isError = s.status === "error";
          const isSelected = selected === s.id;
          const open = !collapsed.has(s.id);
          return (
            <div
              key={s.id}
              ref={(el) => {
                if (el) rowRefs.current.set(s.id, el);
                else rowRefs.current.delete(s.id);
              }}
              role="treeitem"
              aria-level={row.depth + 1}
              aria-expanded={row.hasChildren ? open : undefined}
              aria-selected={isSelected}
              aria-label={`${s.name}${s.service ? `, ${s.service}` : ""}, ${formatDuration(s.end - s.start)}${isError ? ", failed" : ""}${isCritical ? ", on critical path" : ""}`}
              tabIndex={focusKey === s.id ? 0 : -1}
              onFocus={() => setActive(s.id)}
              onClick={() => setSelected(isSelected ? null : s.id)}
              onKeyDown={(event) => onRowKey(event, row, index)}
              className={cn(
                blockReset,
                focusRing,
                "grid cursor-pointer grid-cols-[minmax(10rem,32%)_1fr] items-center outline-hidden transition-colors focus-visible:-outline-offset-2",
                isSelected ? "bg-pui-primary/10" : "hover:bg-pui-muted/60",
              )}
            >
              <span className={cn(blockReset, "flex min-w-0 items-center gap-1.5 py-1.5 pr-2")} style={{ paddingLeft: `${12 + row.depth * 14}px` }}>
                {row.hasChildren ? (
                  <span
                    aria-hidden="true"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggle(s.id);
                    }}
                    className={cn(blockReset, "grid size-4 shrink-0 place-items-center rounded-pui-sm text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
                  >
                    <ChevronRightIcon className={cn("size-3 transition-transform", open && "rotate-90")} />
                  </span>
                ) : (
                  <span aria-hidden="true" className={cn(blockReset, "size-4 shrink-0")} />
                )}
                <span aria-hidden="true" className={cn(blockReset, "size-2 shrink-0 rounded-pui-full")} style={{ background: colorOf(s.service) }} />
                <span className={cn(blockReset, "truncate font-mono text-xs", isError ? "text-pui-danger-text" : "text-pui-foreground")}>{s.name}</span>
              </span>
              <span className={cn(blockReset, "relative mr-16 ml-3 h-6")}>
                {pos.visible ? (
                  <motion.span
                    initial={reduced ? false : { scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={reduced ? { duration: 0 } : { duration: 0.45, ease: easings.out, delay: Math.min(index * 0.025, 0.4) }}
                    className={cn(
                      blockReset,
                      "absolute top-1/2 h-3.5 origin-left -translate-y-1/2 rounded-pui-sm",
                      isError ? "bg-pui-danger" : isCritical ? "bg-pui-primary" : "bg-pui-muted-foreground/35",
                      isSelected && "ring-2 ring-pui-ring ring-offset-1 ring-offset-pui-surface",
                    )}
                    style={{ left: `${Math.max(pos.left, 0)}%`, width: `${Math.min(pos.width + Math.min(pos.left, 0), 100 - Math.max(pos.left, 0))}%` }}
                  />
                ) : null}
                {pos.visible ? (
                  <span
                    className={cn(blockReset, "pointer-events-none absolute top-1/2 -translate-y-1/2 pl-1.5 text-[11px] whitespace-nowrap text-pui-muted-foreground tabular-nums")}
                    style={{ left: `${Math.min(Math.max(pos.left, 0) + pos.width, 100)}%` }}
                  >
                    {formatDuration(s.end - s.start)}
                  </span>
                ) : null}
              </span>
            </div>
          );
        })}
      </div>

      <div aria-live="polite" className={cn(blockReset, "border-t border-pui-border bg-pui-muted/30 px-4 py-3")}>
        {selectedSpan ? (
          <div>
            <div className={cn(blockReset, "flex flex-wrap items-baseline gap-x-3 gap-y-1")}>
              <span className={cn(blockReset, "font-mono text-sm font-semibold text-pui-foreground")}>{selectedSpan.name}</span>
              {selectedSpan.service ? <span className="text-xs text-pui-muted-foreground">{selectedSpan.service}</span> : null}
              <span className={cn(blockReset, "text-xs font-medium tabular-nums", selectedSpan.status === "error" ? "text-pui-danger-text" : "text-pui-success-text")}>
                {selectedSpan.status === "error" ? "Error" : "OK"}
              </span>
              <span className="text-xs text-pui-muted-foreground tabular-nums">
                {formatDuration(selectedSpan.end - selectedSpan.start)} · starts at +{formatDuration(selectedSpan.start - t0)}
                {critical.has(selectedSpan.id) ? " · critical path" : ""}
              </span>
            </div>
            {selectedSpan.attributes && Object.keys(selectedSpan.attributes).length ? (
              <dl className={cn(listReset, "mt-2 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-xs")}>
                {Object.entries(selectedSpan.attributes).map(([k, v]) => (
                  <React.Fragment key={k}>
                    <dt className={cn(blockReset, "font-mono text-pui-muted-foreground")}>{k}</dt>
                    <dd className={cn(blockReset, "m-0 min-w-0 truncate font-mono text-pui-foreground")}>{String(v)}</dd>
                  </React.Fragment>
                ))}
              </dl>
            ) : null}
          </div>
        ) : (
          <p className={cn(blockReset, "m-0 text-xs text-pui-muted-foreground")}>Select a span to see its timing and attributes.</p>
        )}
      </div>
    </div>
  );
});
