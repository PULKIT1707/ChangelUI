"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface BoardingPassAirport {
  /** Three-letter code, shown large. */
  code: string;
  /** City or airport name. */
  city?: string;
  /** Local time at this end, for example "08:40". */
  time?: string;
}
export type BoardingPassStatus = "on-time" | "boarding" | "delayed" | "departed" | "cancelled";
export interface BoardingPassProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  from: BoardingPassAirport;
  to: BoardingPassAirport;
  passenger: string;
  flight: string;
  /** Travel date as shown, for example "Fri 12 Dec". */
  date?: string;
  gate?: string;
  seat?: string;
  /** Boarding group or zone. */
  group?: string;
  /** Airline or brand line at the top. */
  carrier?: React.ReactNode;
  /** Default "on-time". */
  status?: BoardingPassStatus;
  /** Extra status text, for example "New time 09:25". */
  statusNote?: string;
  /** Flight progress 0..1; the plane sits on the arc at this point. Default 0. */
  progress?: number;
  /** Value encoded in the decorative barcode. Default flight + seat + passenger. */
  barcode?: string;
  /** Controlled scan mode: a large, high-contrast barcode for gate scanners. */
  scanMode?: boolean;
  defaultScanMode?: boolean;
  onScanModeChange?: (scanMode: boolean) => void;
}
const STATUS: Record<BoardingPassStatus, { label: string; cls: string }> = {
  "on-time": { label: "On time", cls: "bg-pui-success/14 text-pui-success-text" },
  boarding: { label: "Boarding", cls: "bg-pui-primary/14 text-pui-primary-text" },
  delayed: { label: "Delayed", cls: "bg-pui-warning/18 text-pui-warning-text" },
  departed: { label: "Departed", cls: "bg-pui-muted text-pui-muted-foreground" },
  cancelled: { label: "Cancelled", cls: "bg-pui-danger/12 text-pui-danger-text" },
};
// Scanners need dark bars on a light ground whatever the theme, so scan mode uses fixed ink and paper.
const SCAN_INK = "#000"; // pui-allow-color
const SCAN_PAPER = "#fff"; // pui-allow-color
const clamp01 = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));
/** Bar widths (1..4) for a decorative, deterministic barcode of `value`. */
export function barcodeBars(value: string, count = 46): number[] {
  let h = 2166136261;
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const c = value.charCodeAt(i % Math.max(1, value.length)) || 7;
    h = Math.imul(h ^ (c + i), 16777619) >>> 0;
    out.push(1 + (h % 4));
  }
  return out;
}
/** A point on the flight arc (a quadratic curve from 0,40 to 200,40 peaking at y 4). */
export function arcPoint(t: number): { x: number; y: number; angle: number } {
  const u = clamp01(t);
  const x = 200 * u;
  const y = (1 - u) * (1 - u) * 40 + 2 * (1 - u) * u * -32 + u * u * 40;
  const dx = 200;
  const dy = 2 * (1 - u) * (-32 - 40) + 2 * u * (40 + 32);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}
/**
 * Boarding pass: big airport codes joined by a flight arc with the plane at its progress, a clear
 * status pill, the details people look for at the gate, and a perforated stub with a scan mode that
 * enlarges the barcode in pure black on white so scanners read it in any theme.
 */
export const BoardingPass = React.forwardRef<HTMLElement, BoardingPassProps>(function BoardingPass(
  {
    from,
    to,
    passenger,
    flight,
    date,
    gate,
    seat,
    group,
    carrier,
    status = "on-time",
    statusNote,
    progress = 0,
    barcode,
    scanMode,
    defaultScanMode = false,
    onScanModeChange,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [inner, setInner] = React.useState(defaultScanMode);
  const scan = scanMode ?? inner;
  const setScan = (next: boolean) => {
    if (scanMode === undefined) setInner(next);
    onScanModeChange?.(next);
  };
  const bars = React.useMemo(() => barcodeBars(barcode ?? `${flight}${seat ?? ""}${passenger}`), [barcode, flight, seat, passenger]);
  const total = bars.reduce((a, b) => a + b + 1, 0);
  const p = arcPoint(progress);
  const st = STATUS[status] ?? STATUS["on-time"];
  const details: [string, string | undefined][] = [
    ["Passenger", passenger],
    ["Flight", flight],
    ["Date", date],
    ["Gate", gate],
    ["Seat", seat],
    ["Group", group],
  ];
  const label = `Boarding pass, flight ${flight} from ${from.city ?? from.code} to ${to.city ?? to.code}, ${st.label}${statusNote ? `, ${statusNote}` : ""}`;
  const notch = "radial-gradient(circle at 0 50%, transparent 11px, var(--pui-surface) 11.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 11px, var(--pui-surface) 11.5px) right / 51% 100% no-repeat";
  return (
    <article
      ref={ref}
      aria-label={label}
      data-status={status}
      data-scan={scan ? "on" : "off"}
      {...props}
      className={cn(blockReset, "w-full max-w-sm text-pui-foreground drop-shadow-[0_8px_18px_color-mix(in_oklab,var(--pui-foreground)_14%,transparent)]", className)}
    >
      <div className={cn(blockReset, "rounded-t-pui-2xl border border-b-0 border-pui-border bg-pui-surface px-5 pb-4 pt-4")}>
        <div className={cn(blockReset, "flex items-center justify-between gap-3")}>
          <span className={cn(blockReset, "truncate text-sm font-semibold")}>{carrier ?? "Boarding pass"}</span>
          <span className={cn(blockReset, "inline-flex shrink-0 items-center gap-1.5 rounded-pui-full px-2.5 py-1 text-xs font-semibold", st.cls)}>
            <span aria-hidden="true" className={cn(blockReset, "size-1.5 rounded-pui-full bg-current", status === "boarding" && !reduced ? "animate-pulse" : null)} />
            {st.label}
            {statusNote ? <span className={cn(blockReset, "font-medium opacity-80")}>· {statusNote}</span> : null}
          </span>
        </div>
        <div className={cn(blockReset, "mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-3")}>
          <div className={cn(blockReset, "min-w-0")}>
            <p className={cn(blockReset, "text-4xl font-black leading-none tracking-tight")}>{from.code}</p>
            <p className={cn(blockReset, "mt-1 truncate text-xs text-pui-muted-foreground")}>{[from.city, from.time].filter(Boolean).join(" · ")}</p>
          </div>
          <svg viewBox="-8 -40 216 88" aria-hidden="true" className={cn(blockReset, "mb-4 h-12 w-full overflow-visible")}>
            <path d="M0 40 Q100 -32 200 40" fill="none" stroke="var(--pui-border)" strokeWidth={2} strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
            <motion.path
              d="M0 40 Q100 -32 200 40"
              fill="none"
              stroke="var(--pui-primary)"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: clamp01(progress) }}
              transition={reduced ? { duration: 0 } : { duration: 1.1, ease: easings.out }}
            />
            <circle cx={0} cy={40} r={4} fill="var(--pui-foreground)" />
            <circle cx={200} cy={40} r={4} fill="none" stroke="var(--pui-foreground)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            <motion.g
              initial={reduced ? false : { x: 0, y: 40, rotate: arcPoint(0).angle }}
              animate={{ x: p.x, y: p.y, rotate: p.angle }}
              transition={reduced ? { duration: 0 } : { duration: 1.1, ease: easings.out }}
            >
              <path d="M-9 -3 L2 -3 L7 -11 L10 -11 L7 -3 L12 -3 L14 -6 L16 -6 L15 0 L16 6 L14 6 L12 3 L7 3 L10 11 L7 11 L2 3 L-9 3 Q-12 0 -9 -3 Z" fill="var(--pui-primary)" />
            </motion.g>
          </svg>
          <div className={cn(blockReset, "min-w-0 text-right")}>
            <p className={cn(blockReset, "text-4xl font-black leading-none tracking-tight")}>{to.code}</p>
            <p className={cn(blockReset, "mt-1 truncate text-xs text-pui-muted-foreground")}>{[to.city, to.time].filter(Boolean).join(" · ")}</p>
          </div>
        </div>
        <dl className={cn(blockReset, "mt-5 grid grid-cols-3 gap-x-3 gap-y-3")}>
          {details
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className={cn(blockReset, "min-w-0")}>
                <dt className={cn(blockReset, "text-[11px] font-medium uppercase tracking-wider text-pui-muted-foreground")}>{k}</dt>
                <dd className={cn(blockReset, "truncate text-sm font-semibold tabular-nums", k === "Gate" || k === "Seat" ? "text-base" : null)}>{v}</dd>
              </div>
            ))}
        </dl>
      </div>
      <div aria-hidden="true" className={cn(blockReset, "relative h-6")} style={{ background: notch }}>
        <span className={cn(blockReset, "absolute inset-x-4 top-1/2 block border-t-2 border-dashed border-pui-border")} />
      </div>
      <div className={cn(blockReset, "rounded-b-pui-2xl border border-t-0 border-pui-border bg-pui-surface px-5 pb-5 pt-2")}>
        <motion.div
          layout={!reduced}
          transition={springs.smooth}
          className={cn(blockReset, "flex flex-col items-center gap-2 rounded-pui-lg", scan ? "p-4" : "p-0")}
          style={scan ? { background: SCAN_PAPER } : undefined}
        >
          <svg
            viewBox={`0 0 ${total} 40`}
            preserveAspectRatio="none"
            role="img"
            aria-label={`Barcode for ${passenger}, flight ${flight}`}
            className={cn(blockReset, "block w-full transition-[height] duration-300", scan ? "h-28" : "h-12")}
          >
            {bars.reduce<{ x: number; els: React.ReactNode[] }>(
              (acc, w, i) => {
                acc.els.push(<rect key={i} x={acc.x} y={0} width={w} height={40} fill={scan ? SCAN_INK : "var(--pui-foreground)"} />);
                acc.x += w + 1;
                return acc;
              },
              { x: 0, els: [] },
            ).els}
          </svg>
          {scan ? <p className={cn(blockReset, "font-mono text-xs tracking-[0.3em]")} style={{ color: SCAN_INK }}>{flight}</p> : null}
        </motion.div>
        <button
          type="button"
          aria-pressed={scan}
          onClick={() => setScan(!scan)}
          className={cn(
            controlReset,
            focusRing,
            "mt-3 inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-pui-md border border-pui-border text-sm font-medium text-pui-foreground transition-colors hover:bg-pui-muted aria-pressed:border-pui-primary aria-pressed:text-pui-primary-text",
          )}
        >
          {scan ? "Done scanning" : "Scan mode: bigger barcode"}
        </button>
      </div>
    </article>
  );
});
