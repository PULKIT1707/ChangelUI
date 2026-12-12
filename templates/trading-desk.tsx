/**
 * Trading desk. A watchlist, a candlestick chart and an RSI pane that move as one: hover a candle
 * and the RSI crosshair follows (and the other way round), zoom or pan the candles and the RSI pane
 * keeps the same days in view, and picking a symbol in the watchlist or in the allocation rings
 * switches every panel. The position card reads the same last price, so nothing is lined up by eye.
 *
 * Copy-only template. Replace `buildMarket` with your market data feed; every panel reads from its
 * result. Prices here are simulated. Wrap your app in <MotionConfig reducedMotion="user">.
 */
import { Badge } from "changelui/badge";
import { CandlestickChart, type CandleInfo } from "changelui/candlestick-chart";
import { ChartSyncGroup } from "changelui/chart";
import { LineChart } from "changelui/line-chart";
import { RadialBarChart } from "changelui/radial-bar-chart";
import { SegmentedControl, SegmentedControlItem } from "changelui/segmented-control";
import { Sparkline } from "changelui/sparkline";
import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from "react";

interface SymbolSpec {
  id: string;
  name: string;
  start: number;
  /** Daily volatility. */
  vol: number;
  /** Yearly drift. */
  drift: number;
  shares: number;
  cost: number;
  color: string;
}

const SYMBOLS: SymbolSpec[] = [
  { id: "ALPH", name: "Alpha Robotics", start: 182, vol: 0.021, drift: 0.32, shares: 120, cost: 168.4, color: "var(--pui-chart-1)" },
  { id: "BRVO", name: "Bravo Freight", start: 264, vol: 0.015, drift: 0.06, shares: 60, cost: 251.1, color: "var(--pui-chart-2)" },
  { id: "CIRR", name: "Cirrus Energy", start: 141, vol: 0.026, drift: -0.18, shares: 200, cost: 152.75, color: "var(--pui-chart-3)" },
  { id: "DLTH", name: "Delta Health", start: 318, vol: 0.013, drift: 0.14, shares: 45, cost: 296.2, color: "var(--pui-chart-4)" },
  { id: "EMBR", name: "Ember Pay", start: 207, vol: 0.029, drift: 0.41, shares: 90, cost: 188.9, color: "var(--pui-chart-5)" },
];

type Range = "1m" | "3m" | "6m" | "1y";
const RANGE_DAYS: Record<Range, number> = { "1m": 30, "3m": 90, "6m": 180, "1y": 365 };
const DAY = 86_400_000;
const DAYS = 365;
const START = Date.UTC(2025, 9, 1);

interface Candle {
  t: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/** Small seeded generator, so the server and the client render the same prices. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round2 = (v: number) => Math.round(v * 100) / 100;

function buildCandles(spec: SymbolSpec, seed: number): Candle[] {
  const rand = seeded(seed);
  // Roughly normal noise from four uniforms.
  const normal = () => (rand() + rand() + rand() + rand() - 2) * Math.sqrt(3);
  const rows: Candle[] = [];
  let price = spec.start;
  for (let i = 0; i < DAYS; i++) {
    const open = price;
    const close = Math.max(5, open * Math.exp(spec.drift / DAYS + spec.vol * normal()));
    const high = Math.max(open, close) * (1 + rand() * spec.vol * 0.7);
    const low = Math.min(open, close) * (1 - rand() * spec.vol * 0.7);
    const move = Math.abs(close - open) / open;
    const volume = Math.round(1_800_000 * (0.55 + rand() * 0.7) * (1 + move * 18));
    rows.push({ t: START + i * DAY, open: round2(open), high: round2(high), low: round2(low), close: round2(close), volume });
    price = close * (1 + spec.vol * 0.15 * normal());
  }
  return rows;
}

/** Wilder's RSI; null until there is a full period of changes. */
function rsi(closes: readonly number[], period = 14): (number | null)[] {
  const out: (number | null)[] = closes.map(() => null);
  if (closes.length <= period) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const d = (closes[i] as number) - (closes[i - 1] as number);
    if (d > 0) gain += d;
    else loss -= d;
  }
  gain /= period;
  loss /= period;
  const value = () => (loss === 0 ? 100 : 100 - 100 / (1 + gain / loss));
  out[period] = value();
  for (let i = period + 1; i < closes.length; i++) {
    const d = (closes[i] as number) - (closes[i - 1] as number);
    gain = (gain * (period - 1) + Math.max(d, 0)) / period;
    loss = (loss * (period - 1) + Math.max(-d, 0)) / period;
    out[i] = value();
  }
  return out;
}

/** A year of daily candles, RSI and the day stats per symbol. */
function buildMarket() {
  return SYMBOLS.map((spec, k) => {
    const candles = buildCandles(spec, 101 + k * 17);
    const closes = candles.map((c) => c.close);
    const last = candles[candles.length - 1]!;
    const prev = candles[candles.length - 2]!;
    const year = candles.reduce((acc, c) => ({ low: Math.min(acc.low, c.low), high: Math.max(acc.high, c.high) }), { low: Infinity, high: -Infinity });
    return {
      spec,
      candles,
      closes,
      rsi: rsi(closes).map((value, i) => ({ t: candles[i]!.t, rsi: value === null ? null : Math.round(value * 10) / 10 })),
      last,
      change: (last.close - prev.close) / prev.close,
      /** Today's profit or loss on the holding. */
      dayPnl: (last.close - prev.close) * spec.shares,
      year,
    };
  });
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const moneyWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const signedPct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });
const signedMoney = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0, signDisplay: "exceptZero" });
const priceText = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Width of the candlestick's right price axis, so the RSI plot lines up with the candles. */
function priceAxisWidth(candles: readonly Candle[]): number {
  const high = Math.max(1, ...candles.slice(-50).map((c) => c.high));
  return Math.max(52, Math.ceil(priceText(high).length * 6.4) + 16);
}

function rsiZone(value: number | null): { label: string; tone: "danger" | "success" | "neutral" } {
  if (value === null) return { label: "Warming up", tone: "neutral" };
  if (value >= 70) return { label: "Overbought", tone: "danger" };
  if (value <= 30) return { label: "Oversold", tone: "success" };
  return { label: "Neutral", tone: "neutral" };
}

/** A low-to-high track with a marker at the current value. */
function RangeBar({ label, low, high, value }: { label: string; low: number; high: number; value: number }) {
  const at = high > low ? Math.min(1, Math.max(0, (value - low) / (high - low))) : 0.5;
  return (
    <div role="img" aria-label={`${label}: ${money.format(low)} to ${money.format(high)}, last ${money.format(value)}`} className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-xs text-pui-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums text-pui-foreground">{priceText(value)}</span>
      </div>
      <div className="relative h-1.5 rounded-pui-full bg-pui-muted">
        <div className="absolute inset-y-0 left-0 rounded-pui-full bg-pui-primary/35" style={{ width: `${at * 100}%` }} />
        <div className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-pui-full border-2 border-pui-background bg-pui-primary shadow-pui-sm" style={{ left: `${at * 100}%` }} />
      </div>
      <div className="flex justify-between text-[11px] tabular-nums text-pui-muted-foreground">
        <span>{priceText(low)}</span>
        <span>{priceText(high)}</span>
      </div>
    </div>
  );
}

export default function TradingDesk() {
  const market = useMemo(() => buildMarket(), []);
  const [symbol, setSymbol] = useState(SYMBOLS[0]!.id);
  const [range, setRange] = useState<Range>("3m");
  const [hovered, setHovered] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const current = market.find((m) => m.spec.id === symbol) ?? market[0]!;
  const { spec, last } = current;
  const axisW = priceAxisWidth(current.candles);
  const rsiIndex = hovered ?? current.rsi.length - 1;
  const rsiNow = current.rsi[rsiIndex]?.rsi ?? null;
  const zone = rsiZone(rsiNow);
  const value = spec.shares * last.close;
  const pnl = (last.close - spec.cost) * spec.shares;
  const pnlPct = (last.close - spec.cost) / spec.cost;
  const totalValue = market.reduce((sum, m) => sum + m.spec.shares * m.last.close, 0);
  const dayPnl = market.reduce((sum, m) => sum + m.dayPnl, 0);

  const pick = (id: string) => {
    setSymbol(id);
    setHovered(null);
  };
  const onHover = useCallback((candle: CandleInfo<Candle> | null) => setHovered(candle ? candle.index : null), []);

  // Watchlist: a radio group with roving focus (arrows move and select, Home/End jump).
  const onListKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = market.findIndex((m) => m.spec.id === symbol);
    const lastIndex = market.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = index === lastIndex ? 0 : index + 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = index === 0 ? lastIndex : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = lastIndex;
    if (next === null) return;
    event.preventDefault();
    pick(market[next]!.spec.id);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  };

  return (
    <div className="@container min-h-full bg-pui-background text-pui-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 p-4 @3xl:p-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-pui-muted-foreground">Markets · Simulated prices</p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-xl font-semibold tracking-tight">{spec.name}</h1>
              <span className="font-mono text-sm text-pui-muted-foreground">{spec.id}</span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-semibold tabular-nums tracking-tight">{money.format(last.close)}</span>
              <Badge size="sm" variant="soft" tone={current.change >= 0 ? "success" : "danger"}>
                <span className="tabular-nums">{signedPct.format(current.change)}</span>
              </Badge>
              <span className="text-xs text-pui-muted-foreground">today</span>
            </div>
          </div>
          <SegmentedControl aria-label="Time range" size="sm" value={range} onValueChange={(v) => setRange(v as Range)}>
            <SegmentedControlItem value="1m">1M</SegmentedControlItem>
            <SegmentedControlItem value="3m">3M</SegmentedControlItem>
            <SegmentedControlItem value="6m">6M</SegmentedControlItem>
            <SegmentedControlItem value="1y">1Y</SegmentedControlItem>
          </SegmentedControl>
        </header>

        <div className="grid gap-4 @3xl:grid-cols-[15rem_minmax(0,1fr)] @6xl:grid-cols-[15rem_minmax(0,1fr)_17rem]">
          <section aria-labelledby="watchlist-heading" className="flex min-w-0 flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-3">
            <h2 id="watchlist-heading" className="px-1 text-sm font-semibold tracking-tight">
              Watchlist
            </h2>
            <div ref={listRef} role="radiogroup" aria-labelledby="watchlist-heading" className="flex flex-col gap-1">
              {market.map((m) => {
                const checked = m.spec.id === symbol;
                const up = m.change >= 0;
                return (
                  <button
                    key={m.spec.id}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    tabIndex={checked ? 0 : -1}
                    onClick={() => pick(m.spec.id)}
                    onKeyDown={onListKey}
                    aria-label={`${m.spec.name}, ${money.format(m.last.close)}, ${signedPct.format(m.change)} today`}
                    className={
                      "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-0.5 rounded-pui-lg border px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring " +
                      (checked ? "border-pui-primary/40 bg-pui-primary/8" : "border-transparent hover:bg-pui-muted")
                    }
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span aria-hidden="true" className="size-2 shrink-0 rounded-pui-full" style={{ background: m.spec.color }} />
                      <span className="font-mono text-sm font-semibold">{m.spec.id}</span>
                    </span>
                    <span className="text-right text-sm font-medium tabular-nums">{priceText(m.last.close)}</span>
                    <span aria-hidden="true" className="flex min-w-0 items-center">
                      <Sparkline data={m.closes.slice(-30)} width={84} height={22} trendColored interactive={false} showDot={false} animation="never" />
                    </span>
                    <span className={"text-right text-xs font-medium tabular-nums " + (up ? "text-pui-success-text" : "text-pui-danger-text")}>
                      {signedPct.format(m.change)}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-auto flex flex-col gap-0.5 border-t border-pui-border px-1 pt-3">
              <p className="text-xs text-pui-muted-foreground">Portfolio today</p>
              <p className={"text-lg font-semibold tabular-nums " + (dayPnl >= 0 ? "text-pui-success-text" : "text-pui-danger-text")}>
                {signedMoney.format(dayPnl)} <span className="text-xs font-medium">({signedPct.format(dayPnl / (totalValue - dayPnl))})</span>
              </p>
              <p className="text-xs text-pui-muted-foreground">Arrow keys move through the list.</p>
            </div>
          </section>

          <section aria-label={`${spec.id} price and RSI`} className="flex min-w-0 flex-col gap-1 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
            {/* One group per symbol and range: a fresh window, and the RSI pane follows the candles. */}
            <ChartSyncGroup key={`${symbol}-${range}`} id="desk" syncZoom>
              <CandlestickChart
                title={`${spec.id} daily`}
                description="Drag to pan, Ctrl or Cmd and scroll to zoom. The RSI pane follows."
                data={current.candles}
                x="t"
                open="open"
                high="high"
                low="low"
                close="close"
                volume="volume"
                overlays={[
                  { type: "sma", period: 20, label: "SMA 20" },
                  { type: "sma", period: 50, label: "SMA 50" },
                ]}
                defaultVisible={RANGE_DAYS[range]}
                navigator={false}
                height={300}
                onActiveChange={onHover}
              />
              <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-pui-border pt-2 text-xs">
                <span className="font-medium">RSI 14</span>
                <span className="font-semibold tabular-nums">{rsiNow === null ? "–" : rsiNow.toFixed(1)}</span>
                <Badge size="sm" variant="soft" tone={zone.tone}>
                  {zone.label}
                </Badge>
                <span className="text-pui-muted-foreground">{hovered === null ? "latest" : "at the hovered day"}</span>
              </div>
              <LineChart
                chartLabel={`${spec.id} relative strength index, 14 days`}
                data={current.rsi}
                x="t"
                xScale="time"
                height={128}
                margin={{ top: 8, right: axisW, bottom: 8, left: 6 }}
                legend="none"
                grid={false}
                markers={false}
                fitYToZoom={false}
                showDelta={false}
                xAxis={{ hide: true }}
                yAxis={{ hide: true }}
                rightAxis={{ min: 0, max: 100, tickCount: 3 }}
                referenceAreas={[{ y: [30, 70], tone: "neutral", axisId: "right" }]}
                referenceLines={[
                  { y: 70, tone: "danger", axisId: "right" },
                  { y: 30, tone: "success", axisId: "right" },
                ]}
                series={[{ id: "rsi", y: "rsi", label: "RSI 14", color: "var(--pui-chart-5)", yAxisId: "right", format: { maximumFractionDigits: 1 }, strokeWidth: 1.5 }]}
              />
            </ChartSyncGroup>
          </section>

          <div className="grid min-w-0 gap-4 @3xl:col-span-2 @3xl:grid-cols-2 @6xl:col-span-1 @6xl:grid-cols-1">
            <section aria-labelledby="position-heading" className="flex min-w-0 flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 id="position-heading" className="text-sm font-semibold tracking-tight">
                  Position
                </h2>
                <span className="font-mono text-xs text-pui-muted-foreground">{spec.id}</span>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="text-xs text-pui-muted-foreground">Shares</dt>
                  <dd className="font-medium tabular-nums">{spec.shares}</dd>
                </div>
                <div>
                  <dt className="text-xs text-pui-muted-foreground">Avg cost</dt>
                  <dd className="font-medium tabular-nums">{money.format(spec.cost)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-pui-muted-foreground">Market value</dt>
                  <dd className="font-medium tabular-nums">{moneyWhole.format(value)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-pui-muted-foreground">Unrealized</dt>
                  <dd className={"font-semibold tabular-nums " + (pnl >= 0 ? "text-pui-success-text" : "text-pui-danger-text")}>
                    {signedMoney.format(pnl)} <span className="text-xs font-medium">({signedPct.format(pnlPct)})</span>
                  </dd>
                </div>
              </dl>
              <RangeBar label="Day range" low={last.low} high={last.high} value={last.close} />
              <RangeBar label="52-week range" low={current.year.low} high={current.year.high} value={last.close} />
            </section>

            <section aria-labelledby="allocation-heading" className="flex min-w-0 flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
              <div>
                <h2 id="allocation-heading" className="text-sm font-semibold tracking-tight">
                  Allocation
                </h2>
                <p className="text-xs text-pui-muted-foreground">
                  <span className="tabular-nums">{moneyWhole.format(totalValue)}</span> across {market.length} holdings. Pick a ring to switch symbol.
                </p>
              </div>
              <RadialBarChart
                chartLabel="Portfolio allocation by market value"
                data={market.map((m) => ({ key: m.spec.id, label: m.spec.id, value: Math.round(m.spec.shares * m.last.close), color: m.spec.color }))}
                active={symbol}
                onActiveChange={(key) => {
                  if (key) pick(key);
                }}
                max={totalValue}
                size={190}
                labels="none"
                legend="bottom"
                format={{ style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }}
                className="items-center"
              />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
