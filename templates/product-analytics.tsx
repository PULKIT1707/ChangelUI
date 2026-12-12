/**
 * Product analytics. Usage, retention and timing on one page that moves together: pick a platform
 * (the switch, or a row in the platform mix) and every panel narrows to it; pick a day in the
 * calendar or the DAU chart and both mark it while the day card explains it. The DAU chart writes its
 * own notes (outages, launches, peaks) from the data, and the usage clock marks the best hours to
 * send a notification.
 *
 * Copy-only template. Replace `buildUsage` with your event warehouse query; every panel reads from
 * its result. Wrap your app in <MotionConfig reducedMotion="user">.
 */
import { BarList } from "changelui/bar-list";
import { Button } from "changelui/button";
import { CalendarHeatmap } from "changelui/calendar-heatmap";
import { ChartInsights } from "changelui/chart-insights";
import { LineChart } from "changelui/line-chart";
import { RadialClock } from "changelui/radial-clock";
import { SegmentedControl, SegmentedControlItem } from "changelui/segmented-control";
import { StatCard } from "changelui/stat-card";
import { useMemo, useState } from "react";

type Platform = "web" | "ios" | "android";
type Period = "30d" | "90d";
const PLATFORMS: { id: Platform; label: string; color: string }[] = [
  { id: "web", label: "Web", color: "var(--pui-chart-1)" },
  { id: "ios", label: "iOS", color: "var(--pui-chart-2)" },
  { id: "android", label: "Android", color: "var(--pui-chart-4)" },
];
const DAY = 86_400_000;
const DAYS = 182; // 26 full weeks, Monday to Sunday
const START = Date.UTC(2026, 3, 20);
const isoOf = (t: number) => new Date(t).toISOString().slice(0, 10);
const FIRST = isoOf(START);
const LAST = isoOf(START + (DAYS - 1) * DAY);

/** Small seeded generator, so the server and the client render the same numbers. */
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

/** Product event log: releases are drawn on the DAU chart for the platforms they shipped to. */
const RELEASES: { day: number; label: string; platforms: readonly Platform[] }[] = [
  { day: 120, label: "Mobile v3", platforms: ["ios", "android"] },
  { day: 141, label: "Search 2.0", platforms: ["web"] },
];

const FEATURES = ["Search", "Dashboards", "Comments", "Exports", "Home widgets", "Integrations", "AI summaries"] as const;

/** 26 weeks of daily actives per platform, plus sessions by hour, retention and feature adoption. */
function buildUsage() {
  const rand = seeded(7);
  const base: Record<Platform, number> = { web: 14_200, ios: 9_100, android: 7_300 };
  const growth: Record<Platform, number> = { web: 0.0011, ios: 0.0024, android: 0.002 };
  const weekend: Record<Platform, number> = { web: 0.78, ios: 1.07, android: 1.05 };
  const days = Array.from({ length: DAYS }, (_, d) => {
    const weekday = d % 7; // 0 = Monday
    const row = { t: START + d * DAY, web: 0, ios: 0, android: 0 };
    for (const p of PLATFORMS) {
      let v = base[p.id] * (1 + growth[p.id]) ** d * (weekday >= 5 ? weekend[p.id] : 1) * (0.975 + rand() * 0.05);
      // The v3 mobile launch lifts iOS and Android from Aug 18; a web outage cuts Sep 30 short.
      if (p.id !== "web" && d >= RELEASES[0]!.day) v *= 1.18;
      if (p.id === "web" && d === 163) v *= 0.3;
      row[p.id] = Math.round(v);
    }
    return row;
  });
  const bump = (h: number, at: number, width: number, height: number) => Math.exp(-((h - at) ** 2) / width) * height;
  const hours: Record<Platform, number[]> = {
    web: Array.from({ length: 24 }, (_, h) => Math.round(bump(h, 10, 5, 980) + bump(h, 15, 6, 860) + 40 + rand() * 30)),
    ios: Array.from({ length: 24 }, (_, h) => Math.round(bump(h, 8, 3, 520) + bump(h, 12.5, 3, 610) + bump(h, 21, 5, 900) + 30 + rand() * 30)),
    android: Array.from({ length: 24 }, (_, h) => Math.round(bump(h, 7.5, 3, 430) + bump(h, 13, 4, 470) + bump(h, 20.5, 5, 760) + 30 + rand() * 30)),
  };
  // Day-N retention: a floor plus an exponential drop-off.
  const curve = (floor: number, tau: number) => Array.from({ length: 31 }, (_, d) => (d === 0 ? 1 : floor + (1 - floor) * Math.exp(-d / tau)));
  const retention: Record<Platform, number[]> = { web: curve(0.21, 3.6), ios: curve(0.31, 5), android: curve(0.26, 4.4) };
  const adoption: Record<Platform, number[]> = {
    web: [0.82, 0.64, 0.41, 0.36, 0, 0.29, 0.22],
    ios: [0.71, 0.38, 0.47, 0.08, 0.33, 0.06, 0.27],
    android: [0.69, 0.35, 0.44, 0.07, 0.24, 0.05, 0.19],
  };
  const sessionMinutes: Record<Platform, number> = { web: 11.4, ios: 6.2, android: 5.7 };
  const stickiness: Record<Platform, [now: number, before: number]> = { web: [0.41, 0.4], ios: [0.48, 0.43], android: [0.44, 0.41] };
  return { days, hours, retention, adoption, sessionMinutes, stickiness };
}

type Usage = ReturnType<typeof buildUsage>;
type DayRow = Usage["days"][number];

const count = new Intl.NumberFormat("en-US");
const pctDelta = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });
const longDate = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
const pct0 = (v: number) => `${Math.round(v * 100)}%`;

/** The busiest run of `width` hours (no wrap past midnight). */
function busiestWindow(hours: readonly number[], width = 4): { from: number; to: number } {
  let best = 0;
  let at = 0;
  for (let h = 0; h + width <= 24; h++) {
    const sum = hours.slice(h, h + width).reduce((a, b) => a + b, 0);
    if (sum > best) {
      best = sum;
      at = h;
    }
  }
  return { from: at, to: at + width };
}

export default function ProductAnalytics() {
  const usage = useMemo(() => buildUsage(), []);
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [period, setPeriod] = useState<Period>("90d");
  const [day, setDay] = useState<string | null>(null);
  const active = platform ? PLATFORMS.filter((p) => p.id === platform) : PLATFORMS;
  const dauOf = (r: DayRow) => active.reduce((sum, p) => sum + r[p.id], 0);
  const span = period === "30d" ? 30 : 90;
  const rows = usage.days.slice(-span);
  const before = usage.days.slice(-span * 2, -span);
  const avg = (list: readonly DayRow[]) => list.reduce((sum, r) => sum + dauOf(r), 0) / Math.max(1, list.length);
  const dauNow = avg(rows);
  const dauBefore = avg(before);
  // Weighted by each platform's share of actives in the period.
  const weights = active.map((p) => rows.reduce((sum, r) => sum + r[p.id], 0));
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  const weighted = (pick: (p: Platform) => number) => active.reduce((sum, p, i) => sum + pick(p.id) * ((weights[i] ?? 0) / totalWeight), 0);
  const stickyNow = weighted((p) => usage.stickiness[p][0]);
  const stickyBefore = weighted((p) => usage.stickiness[p][1]);
  const minutes = weighted((p) => usage.sessionMinutes[p]);
  // The all-platforms curve is the benchmark line when one platform is picked.
  const allWeights = PLATFORMS.map((p) => rows.reduce((sum, r) => sum + r[p.id], 0));
  const allTotal = allWeights.reduce((a, b) => a + b, 0) || 1;
  const retention = Array.from({ length: 31 }, (_, d) => ({
    day: d,
    value: weighted((p) => usage.retention[p][d] ?? 0),
    all: PLATFORMS.reduce((sum, p, i) => sum + (usage.retention[p.id][d] ?? 0) * ((allWeights[i] ?? 0) / allTotal), 0),
  }));
  const hours = Array.from({ length: 24 }, (_, h) => active.reduce((sum, p) => sum + (usage.hours[p.id][h] ?? 0), 0));
  const send = busiestWindow(hours);
  const label = platform ? PLATFORMS.find((p) => p.id === platform)!.label : "All platforms";
  const scope = platform ? label : "all platforms";
  const color = platform ? PLATFORMS.find((p) => p.id === platform)!.color : "var(--pui-chart-1)";
  const firstDay = DAYS - span;
  const releases = RELEASES.filter((r) => r.day >= firstDay && active.some((p) => r.platforms.includes(p.id)));
  const lineRows = rows.map((r) => ({ date: new Date(r.t), dau: dauOf(r) }));
  const heatRows = usage.days.map((r) => ({ date: isoOf(r.t), value: dauOf(r) }));
  const picked = day ? usage.days.find((r) => isoOf(r.t) === day) : undefined;
  const weekBefore = picked ? usage.days.find((r) => r.t === picked.t - 7 * DAY) : undefined;
  const pickedInWindow = picked !== undefined && picked.t >= rows[0]!.t;
  const togglePlatform = (id: Platform) => setPlatform((cur) => (cur === id ? null : id));

  return (
    <div className="@container min-h-full bg-pui-background text-pui-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 p-4 @3xl:gap-5 @3xl:p-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs text-pui-muted-foreground">Product · {label}</p>
            <h1 className="text-xl font-semibold tracking-tight">Usage and retention</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl aria-label="Platform" size="sm" value={platform ?? "all"} onValueChange={(v) => setPlatform(v === "all" ? null : (v as Platform))}>
              <SegmentedControlItem value="all">All</SegmentedControlItem>
              {PLATFORMS.map((p) => (
                <SegmentedControlItem key={p.id} value={p.id}>
                  {p.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
            <SegmentedControl aria-label="Period" size="sm" value={period} onValueChange={(v) => setPeriod(v as Period)}>
              <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
              <SegmentedControlItem value="90d">90 days</SegmentedControlItem>
            </SegmentedControl>
          </div>
        </header>

        <section aria-label="Key metrics" className="grid gap-3 @xl:grid-cols-2 @5xl:grid-cols-4">
          <StatCard
            label="Daily active users"
            value={Math.round(dauNow)}
            previousValue={Math.round(dauBefore)}
            format={{ notation: "compact", maximumFractionDigits: 1 }}
            trend={rows.map(dauOf)}
            trendLabels={rows.map((r) => isoOf(r.t))}
            trendVariant="area"
            deltaCaption={`vs previous ${span} days`}
          />
          <StatCard
            label="Stickiness (DAU / MAU)"
            value={stickyNow}
            previousValue={stickyBefore}
            format={{ style: "percent", maximumFractionDigits: 0 }}
            deltaType="absolute"
            target={0.45}
            targetLabel="Goal"
            deltaCaption="vs previous period"
          />
          <StatCard
            label="Avg session"
            value={minutes}
            format={{ maximumFractionDigits: 1 }}
            footer={<span className="text-xs text-pui-muted-foreground">Minutes per session, {scope}</span>}
          />
          <StatCard
            label="Day 7 retention"
            value={retention[7]!.value}
            format={{ style: "percent", maximumFractionDigits: 1 }}
            target={0.35}
            targetLabel="Goal"
            footer={<span className="text-xs text-pui-muted-foreground">Of people who signed up in the period</span>}
          />
        </section>

        <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_21rem]">
          <section aria-label="Daily active users" className="min-w-0 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
            <LineChart
              title="Daily active users"
              description={`Last ${span} days, ${scope}. Releases come from the event log, outliers and peaks from the data. Click a day to inspect it.`}
              data={lineRows}
              x="date"
              height={240}
              legend="none"
              markers={false}
              yAxis={{ format: { notation: "compact", maximumFractionDigits: 1 } }}
              series={[{ id: "dau", y: "dau", label: "Active users", color, area: true, format: { maximumFractionDigits: 0 } }]}
              referenceLines={picked && pickedInWindow ? [{ x: new Date(picked.t), label: "Picked", tone: "primary" }] : []}
              annotations={releases.map((r) => ({ x: new Date(START + r.day * DAY), label: r.label, tone: "neutral" as const }))}
              onAxisClick={({ x }) => setDay(isoOf(+(x as Date)))}
            >
              <ChartInsights detect={["anomalies", "extrema"]} max={2} />
            </LineChart>
          </section>
          <section aria-labelledby="mix-heading" className="flex min-w-0 flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 id="mix-heading" className="text-sm font-semibold tracking-tight">
                  Platform mix
                </h2>
                <p className="text-xs text-pui-muted-foreground">Average actives. Pick a row to filter the page.</p>
              </div>
              {platform ? (
                <Button size="sm" variant="ghost" tone="neutral" onClick={() => setPlatform(null)}>
                  Show all
                </Button>
              ) : null}
            </div>
            <BarList
              listLabel="Average daily active users by platform"
              header={["Platform", "Avg DAU"]}
              items={PLATFORMS.map((p) => ({
                key: p.id,
                label: p.label,
                color: p.color,
                value: Math.round(rows.reduce((sum, r) => sum + r[p.id], 0) / rows.length),
                previous: Math.round(before.reduce((sum, r) => sum + r[p.id], 0) / Math.max(1, before.length)),
              }))}
              selected={platform}
              onItemClick={(item) => togglePlatform(item.key as Platform)}
              showShare
              sortBy="value"
              format={{ maximumFractionDigits: 0 }}
            />
            <div className="mt-auto rounded-pui-lg bg-pui-muted/60 p-3 text-xs text-pui-muted-foreground">
              <p>
                <span className="font-medium text-pui-foreground">Mobile v3</span> shipped Aug 18. iOS and Android actives stepped up about 18% and stayed there.
              </p>
            </div>
          </section>
        </div>

        <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_21rem]">
          <section aria-label="Daily activity calendar" className="flex min-w-0 flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
            <CalendarHeatmap
              title="Activity calendar"
              description="26 weeks of daily actives. Click a day to inspect it."
              data={heatRows}
              date="date"
              value="value"
              start={FIRST}
              end={LAST}
              weekStartsOn={1}
              unit={["active user", "active users"]}
              selectedDate={day}
              onDateClick={(d) => setDay((cur) => (cur === d.date ? null : d.date))}
              stats={false}
              maxCellSize={20}
              className="w-full"
            />
            <div aria-live="polite" className="flex min-h-14 flex-wrap items-center justify-between gap-3 rounded-pui-lg border border-pui-border bg-pui-background px-3 py-2.5 text-sm">
              {picked ? (
                <>
                  <div className="min-w-0">
                    <p className="font-medium">{longDate.format(picked.t)}</p>
                    <p className="text-xs text-pui-muted-foreground">
                      {count.format(dauOf(picked))} active users on {scope}
                      {weekBefore ? `, ${pctDelta.format(dauOf(picked) / dauOf(weekBefore) - 1)} vs the week before` : ""}
                      {pickedInWindow ? "" : ". Outside the chart period"}
                    </p>
                  </div>
                  <Button size="sm" variant="ghost" tone="neutral" onClick={() => setDay(null)}>
                    Clear day
                  </Button>
                </>
              ) : (
                <p className="text-xs text-pui-muted-foreground">Pick a day in the calendar or the chart to compare it with the week before.</p>
              )}
            </div>
          </section>
          <section aria-label="Sessions by hour" className="flex min-w-0 flex-col items-center rounded-pui-xl border border-pui-border bg-pui-surface p-4">
            <RadialClock
              title="When people use it"
              description={`Sessions by hour (UTC), ${scope}. Send notifications in the band.`}
              data={hours}
              unit="sessions"
              bands={[{ from: send.from, to: send.to, label: "Best send window", color: "var(--pui-chart-3)" }]}
              color={color}
              size={240}
              className="w-full"
            />
          </section>
        </div>

        <div className="grid gap-4 @4xl:grid-cols-2">
          <section aria-label="Retention curve" className="min-w-0 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
            <LineChart
              title="Retention curve"
              description={platform ? `${label} against all platforms, by day since signup` : "All platforms, by day since signup"}
              data={retention}
              x="day"
              xScale="linear"
              height={220}
              markers={false}
              legend={platform ? "top" : "none"}
              formatX={(v) => `Day ${String(v)}`}
              yAxis={{ min: 0, max: 1, format: { style: "percent", maximumFractionDigits: 0 } }}
              referenceLines={[{ x: 7, label: "D7", tone: "neutral" }]}
              series={[
                { id: "value", y: "value", label, color, format: pct0 },
                ...(platform ? [{ id: "all", y: "all" as const, label: "All platforms", color: "var(--pui-muted-foreground)", dashed: true, format: pct0 }] : []),
              ]}
            />
          </section>
          <section aria-labelledby="features-heading" className="min-w-0 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
            <h2 id="features-heading" className="mb-3 text-sm font-semibold tracking-tight">
              Feature adoption
            </h2>
            <BarList
              listLabel={`Share of active users who used each feature, ${scope}`}
              header={["Feature", "Of actives"]}
              items={FEATURES.flatMap((name, i) => {
                const share = weighted((p) => usage.adoption[p][i] ?? 0);
                return share > 0 ? [{ key: name, label: name, value: share, color }] : [];
              })}
              format={{ style: "percent", maximumFractionDigits: 0 }}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
