/**
 * Status page. Built for the moment people actually open it: mid-incident. The banner says what
 * is broken and since when, the open incident shows its updates as a timeline with the affected
 * components, every component has 90 days of uptime as bars you can hover or step through with
 * the arrow keys, past days list what happened, and a subscribe box takes email, SMS or a webhook
 * per component.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace
 * `buildStatus` with your monitoring data. Wrap your app in <MotionConfig reducedMotion="user">;
 * the bars then render at full height and the live dot stops pulsing.
 */
import { Badge } from "changelui/badge";
import { Button } from "changelui/button";
import { Input } from "changelui/input";
import { durations, easings } from "changelui/motion-presets";
import { Timeline, TimelineItem } from "changelui/timeline";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion } from "motion/react";
import { useId, useMemo, useState, type KeyboardEvent } from "react";

type Level = "operational" | "degraded" | "partial" | "major";
type Tone = "success" | "warning" | "danger" | "info";
const LEVELS: Record<Level, { label: string; tone: Tone; fill: string; text: string }> = {
  operational: { label: "Operational", tone: "success", fill: "var(--pui-success)", text: "var(--pui-success-text)" },
  degraded: { label: "Degraded performance", tone: "warning", fill: "var(--pui-warning)", text: "var(--pui-warning-text)" },
  partial: { label: "Partial outage", tone: "warning", fill: "var(--pui-warning)", text: "var(--pui-warning-text)" },
  major: { label: "Major outage", tone: "danger", fill: "var(--pui-danger)", text: "var(--pui-danger-text)" },
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Fixed "today" so the server and the client render the same page. Use your clock instead. */
const TODAY = Date.UTC(2026, 10, 14);
const DAY = 86_400_000;
const dayLabel = (ms: number) => {
  const d = new Date(ms);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
};

interface Day {
  date: number;
  /** 0..100 */
  uptime: number;
  level: Level;
  note?: string;
}
interface Component {
  id: string;
  name: string;
  group: string;
  level: Level;
  days: Day[];
}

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

const COMPONENTS: { id: string; name: string; group: string; flaky: number; level: Level }[] = [
  { id: "api", name: "REST API", group: "Core", flaky: 0.05, level: "partial" },
  { id: "dashboard", name: "Dashboard", group: "Core", flaky: 0.02, level: "operational" },
  { id: "webhooks", name: "Webhooks", group: "Core", flaky: 0.04, level: "degraded" },
  { id: "database", name: "Managed Postgres", group: "Data", flaky: 0.02, level: "operational" },
  { id: "search", name: "Search", group: "Data", flaky: 0.03, level: "operational" },
  { id: "cdn", name: "Edge CDN", group: "Edge", flaky: 0.01, level: "operational" },
];

function buildStatus(): Component[] {
  const rand = seeded(7);
  return COMPONENTS.map((c) => {
    const days: Day[] = Array.from({ length: 90 }, (_, i) => {
      const date = TODAY - (89 - i) * DAY;
      const roll = rand();
      if (i === 89 && c.level !== "operational") return { date, uptime: c.level === "partial" ? 97.8 : 99.2, level: c.level, note: "Ongoing: elevated API latency in us-east" };
      if (roll < c.flaky * 0.25) return { date, uptime: 93 + rand() * 4, level: "major", note: "Regional outage, resolved within 2 hours" };
      if (roll < c.flaky) return { date, uptime: 98.5 + rand() * 1.2, level: "degraded", note: "Slower responses for part of the day" };
      return { date, uptime: 100, level: "operational" };
    });
    return { id: c.id, name: c.name, group: c.group, level: c.level, days };
  });
}

const INCIDENT = {
  title: "Elevated API latency in us-east",
  impact: "partial" as Level,
  started: "Nov 14, 08:12 UTC",
  affected: ["REST API", "Webhooks"],
  updates: [
    { status: "Monitoring", time: "09:41 UTC", body: "Latency is back under 300 ms at p95. We are watching the new connection pool before closing this." },
    { status: "Identified", time: "09:05 UTC", body: "A connection pool limit on one database proxy is queueing requests. Rolling out a higher limit now." },
    { status: "Investigating", time: "08:20 UTC", body: "Some API requests in us-east take 4 to 8 seconds. Webhook delivery is delayed by up to 5 minutes." },
  ],
};

const HISTORY = [
  { date: TODAY - DAY, items: [] as { title: string; level: Level; body: string }[] },
  { date: TODAY - 2 * DAY, items: [{ title: "Search indexing delayed", level: "degraded" as Level, body: "New documents took up to 12 minutes to appear. Resolved 16:40 UTC." }] },
  { date: TODAY - 3 * DAY, items: [] },
  { date: TODAY - 4 * DAY, items: [{ title: "Dashboard sign-in errors", level: "partial" as Level, body: "About 8% of sign-ins failed for 25 minutes after a certificate rotation. Resolved 11:05 UTC." }] },
];

function Dot({ level, pulse }: { level: Level; pulse?: boolean }) {
  const reduced = usePrefersReducedMotion();
  return (
    <span aria-hidden="true" className="relative grid size-2.5 shrink-0 place-items-center">
      {pulse && !reduced ? (
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ background: LEVELS[level].fill }}
          initial={{ opacity: 0.6, scale: 1 }}
          animate={{ opacity: 0, scale: 2.6 }}
          transition={{ duration: 1.8, repeat: Infinity, ease: easings.out }}
        />
      ) : null}
      <span className="relative size-2.5 rounded-full" style={{ background: LEVELS[level].fill }} />
    </span>
  );
}

/** 90 days as bars. Hover a bar, or focus the row and use the arrow keys, to read a day. */
function UptimeBars({ component }: { component: Component }) {
  const reduced = usePrefersReducedMotion();
  const [picked, setPicked] = useState<number | null>(null);
  const days = component.days;
  const average = days.reduce((sum, d) => sum + d.uptime, 0) / days.length;
  const day = picked === null ? null : days[picked]!;
  const focusDay = day ?? days[days.length - 1]!;
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = days.length - 1;
    const at = picked ?? last;
    const next = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setPicked(Math.min(last, Math.max(0, next)));
  };
  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${component.name} uptime by day, ${average.toFixed(2)}% over 90 days`}
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={(picked ?? days.length - 1) + 1}
        aria-valuetext={`${dayLabel(focusDay.date)}: ${focusDay.uptime.toFixed(2)}% uptime, ${focusDay.note ?? "no incidents"}`}
        onKeyDown={onKeyDown}
        onBlur={() => setPicked(null)}
        onPointerLeave={() => setPicked(null)}
        className="rounded-pui-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
      >
        <svg viewBox="0 0 450 32" preserveAspectRatio="none" className="block h-8 w-full" aria-hidden="true">
          {days.map((d, i) => (
            <motion.rect
              key={d.date}
              x={i * 5 + 0.5}
              y={0}
              width={4}
              height={32}
              rx={1.2}
              fill={LEVELS[d.level].fill}
              opacity={picked === null || picked === i ? 1 : 0.45}
              onPointerEnter={() => setPicked(i)}
              style={{ originY: 1, transformBox: "fill-box" }}
              initial={reduced ? false : { scaleY: 0.2 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: durations.slow, ease: easings.out, delay: reduced ? 0 : i * 0.004 }}
            />
          ))}
        </svg>
      </div>
      <div aria-hidden="true" className="flex min-h-5 items-center justify-between gap-3 text-xs text-pui-muted-foreground">
        {day ? (
          <>
            <span className="truncate">
              <span className="font-medium text-pui-foreground">{dayLabel(day.date)}</span>
              {day.note ? ` · ${day.note}` : " · No incidents"}
            </span>
            <span className="shrink-0 tabular-nums">{day.uptime.toFixed(2)}%</span>
          </>
        ) : (
          <>
            <span>90 days ago</span>
            <span className="tabular-nums">{average.toFixed(2)}% uptime</span>
            <span>Today</span>
          </>
        )}
      </div>
    </div>
  );
}

function Subscribe({ components }: { components: Component[] }) {
  const id = useId();
  const [channel, setChannel] = useState<"email" | "sms" | "webhook">("email");
  const [value, setValue] = useState("");
  const [only, setOnly] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const placeholder = { email: "you@company.com", sms: "+1 555 0100", webhook: "https://example.com/hooks/status" }[channel];
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground">
      <h2 id={`${id}-title`} className="m-0 text-sm font-semibold">
        Get updates
      </h2>
      <AnimatePresence initial={false} mode="popLayout">
        {done ? (
          <motion.p key="done" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="m-0 text-sm text-pui-muted-foreground" role="status">
            Subscribed. We'll send {only.length ? `updates for ${only.length} component${only.length === 1 ? "" : "s"}` : "every update"} to <span className="font-medium text-pui-foreground">{value}</span>.{" "}
            <button type="button" onClick={() => setDone(false)} className="cursor-pointer text-pui-primary-text underline underline-offset-2">
              Change
            </button>
          </motion.p>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={(event) => {
              event.preventDefault();
              if (value.trim()) setDone(true);
            }}
            className="flex flex-col gap-3"
          >
            <div role="radiogroup" aria-label="Channel" className="flex gap-1 rounded-pui-md bg-pui-muted p-1">
              {(["email", "sms", "webhook"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={channel === c}
                  onClick={() => setChannel(c)}
                  className={
                    channel === c
                      ? "flex-1 cursor-pointer rounded-pui-sm bg-pui-surface px-2 py-1 text-xs font-medium text-pui-foreground shadow-pui-sm focus-visible:outline-2 focus-visible:outline-pui-ring"
                      : "flex-1 cursor-pointer rounded-pui-sm px-2 py-1 text-xs text-pui-muted-foreground hover:text-pui-foreground focus-visible:outline-2 focus-visible:outline-pui-ring"
                  }
                >
                  {c === "sms" ? "SMS" : c === "email" ? "Email" : "Webhook"}
                </button>
              ))}
            </div>
            <label htmlFor={`${id}-value`} className="sr-only">
              {channel === "webhook" ? "Webhook URL" : channel === "sms" ? "Phone number" : "Email"}
            </label>
            <Input
              id={`${id}-value`}
              size="sm"
              type={channel === "email" ? "email" : channel === "sms" ? "tel" : "url"}
              placeholder={placeholder}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              required
            />
            <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
              <legend className="mb-1.5 p-0 text-xs text-pui-muted-foreground">Only these components (optional)</legend>
              <div className="flex flex-wrap gap-1.5">
                {components.map((c) => {
                  const on = only.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setOnly((list) => (on ? list.filter((x) => x !== c.id) : [...list, c.id]))}
                      className={
                        on
                          ? "cursor-pointer rounded-pui-full border border-pui-primary bg-pui-primary/10 px-2.5 py-0.5 text-xs font-medium text-pui-primary-text focus-visible:outline-2 focus-visible:outline-pui-ring"
                          : "cursor-pointer rounded-pui-full border border-pui-border px-2.5 py-0.5 text-xs text-pui-muted-foreground hover:text-pui-foreground focus-visible:outline-2 focus-visible:outline-pui-ring"
                      }
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <Button type="submit" size="sm">
              Subscribe
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}

export default function StatusPage() {
  const components = useMemo(() => buildStatus(), []);
  const worst = components.reduce<Level>((w, c) => {
    const order: Level[] = ["operational", "degraded", "partial", "major"];
    return order.indexOf(c.level) > order.indexOf(w) ? c.level : w;
  }, "operational");
  const groups = [...new Set(components.map((c) => c.group))];
  const banner = LEVELS[worst];
  return (
    <div className="@container min-h-full bg-pui-background text-pui-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 p-4 @3xl:p-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-pui-md bg-pui-primary text-sm font-bold text-pui-primary-foreground">
              L
            </span>
            <div>
              <p className="m-0 text-xs text-pui-muted-foreground">Lumen Cloud</p>
              <h1 className="m-0 text-lg font-semibold tracking-tight">System status</h1>
            </div>
          </div>
          <p className="m-0 text-xs text-pui-muted-foreground">Updated 09:41 UTC · refreshes every minute</p>
        </header>

        <section
          aria-label="Current status"
          className="flex flex-wrap items-center gap-3 rounded-pui-xl border p-4"
          style={{ borderColor: `color-mix(in oklab, ${banner.fill} 40%, transparent)`, background: `color-mix(in oklab, ${banner.fill} 9%, var(--pui-surface))` }}
        >
          <Dot level={worst} pulse={worst !== "operational"} />
          <div className="min-w-0 flex-1">
            <p className="m-0 text-sm font-semibold">{worst === "operational" ? "All systems operational" : `${banner.label}: ${INCIDENT.title}`}</p>
            <p className="m-0 text-xs text-pui-muted-foreground">
              {worst === "operational" ? "No known issues." : `Since ${INCIDENT.started} · affects ${INCIDENT.affected.join(" and ")}`}
            </p>
          </div>
          <Badge tone={banner.tone} variant="soft">
            {INCIDENT.updates[0]!.status}
          </Badge>
        </section>

        <div className="grid gap-5 @3xl:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="flex min-w-0 flex-col gap-5">
            <section aria-labelledby="incident-title" className="rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground @3xl:p-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 id="incident-title" className="m-0 text-base font-semibold">
                    {INCIDENT.title}
                  </h2>
                  <p className="m-0 mt-0.5 text-xs text-pui-muted-foreground">Started {INCIDENT.started}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {INCIDENT.affected.map((name) => (
                    <Badge key={name} tone="neutral" variant="outline" size="sm">
                      {name}
                    </Badge>
                  ))}
                </div>
              </div>
              <Timeline animate="none">
                {INCIDENT.updates.map((u, i) => (
                  <TimelineItem key={u.status} title={u.status} time={u.time} status={i === 0 ? "current" : "complete"} tone={i === 0 ? "warning" : "neutral"}>
                    <p className="m-0 text-sm text-pui-muted-foreground">{u.body}</p>
                  </TimelineItem>
                ))}
              </Timeline>
            </section>

            <section aria-labelledby="components-title" className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between">
                <h2 id="components-title" className="m-0 text-base font-semibold">
                  Components
                </h2>
                <span className="flex gap-3 text-xs text-pui-muted-foreground">
                  {(["operational", "degraded", "major"] as const).map((l) => (
                    <span key={l} className="inline-flex items-center gap-1.5">
                      <Dot level={l} />
                      {l === "operational" ? "Up" : l === "degraded" ? "Degraded" : "Outage"}
                    </span>
                  ))}
                </span>
              </div>
              {groups.map((group) => (
                <div key={group} className="overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground">
                  <h3 className="m-0 border-b border-pui-border bg-pui-muted/40 px-4 py-2 text-xs font-semibold tracking-wide text-pui-muted-foreground uppercase">{group}</h3>
                  <ul className="m-0 flex list-none flex-col divide-y divide-pui-border p-0">
                    {components
                      .filter((c) => c.group === group)
                      .map((c) => (
                        <li key={c.id} className="flex flex-col gap-2 px-4 py-3">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-medium">{c.name}</span>
                            <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: c.level === "operational" ? undefined : LEVELS[c.level].text }}>
                              <Dot level={c.level} pulse={c.level !== "operational"} />
                              <span className={c.level === "operational" ? "text-pui-muted-foreground" : "font-medium"}>{LEVELS[c.level].label}</span>
                            </span>
                          </div>
                          <UptimeBars component={c} />
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </section>

            <section aria-labelledby="history-title" className="flex flex-col gap-3">
              <h2 id="history-title" className="m-0 text-base font-semibold">
                Past incidents
              </h2>
              <ol className="m-0 flex list-none flex-col gap-3 p-0">
                {HISTORY.map((h) => (
                  <li key={h.date} className="border-b border-pui-border pb-3">
                    <p className="m-0 text-sm font-medium">{dayLabel(h.date)}</p>
                    {h.items.length === 0 ? (
                      <p className="m-0 mt-1 text-sm text-pui-muted-foreground">No incidents reported.</p>
                    ) : (
                      h.items.map((item) => (
                        <div key={item.title} className="mt-1.5 flex gap-2.5">
                          <span className="mt-1.5">
                            <Dot level={item.level} />
                          </span>
                          <div>
                            <p className="m-0 text-sm font-medium">{item.title}</p>
                            <p className="m-0 text-sm text-pui-muted-foreground">{item.body}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <aside className="flex flex-col gap-4 @3xl:sticky @3xl:top-4 @3xl:self-start">
            <Subscribe components={components} />
            <div className="rounded-pui-xl border border-pui-border p-4 text-xs text-pui-muted-foreground">
              <p className="m-0 mb-1 font-medium text-pui-foreground">Uptime, last 90 days</p>
              {components.map((c) => (
                <p key={c.id} className="m-0 flex justify-between py-0.5">
                  <span>{c.name}</span>
                  <span className="tabular-nums">{(c.days.reduce((s, d) => s + d.uptime, 0) / c.days.length).toFixed(2)}%</span>
                </p>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
