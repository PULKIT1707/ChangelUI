import { RelativeTime, type RelativeTimeProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  format: NonNullable<RelativeTimeProps["format"]>;
  absoluteAfterDays: number;
  locale: string;
  animate: boolean;
};
const defaults: DemoProps = { format: "long", absoluteAfterDays: 7, locale: "en-US", animate: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "format", label: "Format", options: ["long", "short", "narrow"] },
  { type: "number", prop: "absoluteAfterDays", label: "Date after (days)", min: 1, max: 60, step: 1 },
  { type: "select", prop: "locale", label: "Locale", options: ["en-US", "en-GB", "de-DE", "fr-FR", "es-ES", "ja-JP"] },
  { type: "boolean", prop: "animate", label: "Cross-fade" },
];

// Offsets are relative to page load, so the feed is always fresh.
const LOADED = Date.now();
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const FEED = [
  { who: "Ana Ruiz", what: "pushed 3 commits to main", at: LOADED - 20_000 },
  { who: "Ben Okafor", what: "commented on the pricing PR", at: LOADED - 4 * MIN },
  { who: "Chen Wei", what: "closed issue #482", at: LOADED - 2 * HOUR },
  { who: "Dara Holm", what: "released v2.4.0", at: LOADED - 26 * HOUR },
  { who: "Eli Novak", what: "invited 2 people", at: LOADED - 3 * DAY },
  { who: "Fay Lund", what: "archived the Q2 board", at: LOADED - 40 * DAY },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <ul className="m-0 flex w-full max-w-md list-none flex-col divide-y divide-pui-border rounded-pui-xl border border-pui-border bg-pui-surface p-0">
      {FEED.map((row) => (
        <li key={row.who} className="flex items-baseline justify-between gap-4 px-4 py-3 text-sm">
          <span className="min-w-0 truncate text-pui-surface-foreground">
            <span className="font-medium">{row.who}</span> <span className="text-pui-muted-foreground">{row.what}</span>
          </span>
          <RelativeTime
            date={row.at}
            format={props.format}
            absoluteAfterDays={props.absoluteAfterDays}
            locale={props.locale}
            animate={props.animate}
            className="shrink-0 text-xs text-pui-muted-foreground"
          />
        </li>
      ))}
    </ul>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex flex-col items-center gap-1 text-sm">
      <span className="font-medium text-pui-foreground">Deployed</span>
      <RelativeTime date={LOADED - 4 * MIN} className="text-pui-muted-foreground" />
    </div>
  );
}

/** Seconds tick live, then the shared clock slows to minutes. */
function LiveDemo() {
  const [stamp, setStamp] = useState(() => Date.now());
  return (
    <div className="mx-auto flex w-full max-w-sm items-center justify-between gap-3 rounded-pui-xl border border-pui-border bg-pui-surface px-4 py-3 text-sm">
      <span className="text-pui-surface-foreground">
        Draft saved <RelativeTime date={stamp} nowWithinSeconds={5} className="font-medium" />
      </span>
      <button
        type="button"
        onClick={() => setStamp(Date.now())}
        className="rounded-pui-md border border-pui-border px-2.5 py-1 text-xs font-medium text-pui-foreground hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-pui-ring"
      >
        Save now
      </button>
    </div>
  );
}

/** Future moments read naturally too: due dates, scheduled sends, expiries. */
function FutureDemo() {
  const rows = [
    { label: "Invite link expires", at: LOADED + 45 * MIN },
    { label: "Scheduled post goes out", at: LOADED + 5 * HOUR },
    { label: "Trial ends", at: LOADED + 2 * DAY },
    { label: "Card on file expires", at: LOADED + 90 * DAY },
  ];
  return (
    <dl className="mx-auto m-0 grid w-full max-w-sm grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm">
      {rows.map((r) => (
        <div key={r.label} className="contents">
          <dt className="text-pui-muted-foreground">{r.label}</dt>
          <dd className="m-0 text-right font-medium text-pui-foreground">
            <RelativeTime date={r.at} absoluteAfterDays={30} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<RelativeTime\n  date={comment.createdAt}${p.format !== "long" ? `\n  format="${p.format}"` : ""}${p.absoluteAfterDays !== 7 ? `\n  absoluteAfterDays={${p.absoluteAfterDays}}` : ""}${p.locale !== "en-US" ? `\n  locale="${p.locale}"` : ""}${p.animate ? "" : "\n  animate={false}"}\n/>\n\n// Or format once, anywhere:\nformatRelativeTime(date, Date.now(), { format: "short" });`,
  propsTable: propDocs<RelativeTimeProps>()([
    { name: "date", type: "Date | string | number", required: true, description: "The moment to describe." },
    { name: "now", type: "Date | number", description: "Freeze the clock (tests, screenshots, server rendering)." },
    { name: "format", type: '"long" | "short" | "narrow"', default: '"long"', description: "Intl.RelativeTimeFormat style." },
    { name: "absoluteAfterDays", type: "number", default: "7", description: "Past this distance show a date; Infinity stays relative." },
    { name: "nowWithinSeconds", type: "number", default: "45", description: 'Under this, say "now".' },
    { name: "locale", type: "string", description: "BCP 47 locale. Default: the runtime locale." },
    { name: "timeZone", type: "string", description: "Zone for absolute dates and the tooltip." },
    { name: "showTitle", type: "boolean", default: "true", description: "Full date and time as a native tooltip." },
    { name: "animate", type: "boolean", default: "true", description: "Cross-fade the label when it changes." },
  ]),
  a11y: [
    "Renders a real <time> with a machine-readable dateTime, so assistive tech and crawlers get the exact moment.",
    "The tooltip uses the native title; the visible label is plain text, never an icon.",
  ],
  reducedMotion: "Label changes swap instantly without the blur cross-fade.",
  examples: [
    { title: "Live ticking", description: 'Seconds count up, then the shared clock slows to 15 s and 5 min steps. Press "Save now" to reset.', Demo: LiveDemo },
    { title: "Future moments", description: "Expiries and schedules read as in 45 minutes, tomorrow, or a date.", Demo: FutureDemo },
  ],
};
export default item;
