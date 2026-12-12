import { TimeRangePicker, type RelativeTimeRange, type TimeRangePickerProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  locale: string;
  presets: "default" | "short";
};
const defaults: DemoProps = { locale: "en-US", presets: "default" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "locale", label: "Locale", options: ["en-US", "en-GB", "de-DE", "ja-JP"] },
  { type: "select", prop: "presets", label: "Presets", options: ["default", "short"] },
];

const NOW = new Date(2026, 10, 16, 14, 30);
const SHORT = [
  { label: "Last 5 minutes", from: "now-5m" },
  { label: "Last 30 minutes", from: "now-30m" },
  { label: "Last 3 hours", from: "now-3h" },
];

function Preview({ props }: { props: DemoProps }) {
  const [range, setRange] = useState<RelativeTimeRange>({ from: "now-1h", to: "now" });
  const [resolved, setResolved] = useState<string | null>(null);
  const fmt = new Intl.DateTimeFormat(props.locale, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  return (
    <div className="flex min-h-[26rem] w-full max-w-2xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-pui-lg border border-pui-border bg-pui-surface px-4 py-3 shadow-pui-sm">
        <span className="font-semibold text-pui-foreground">API latency</span>
        <TimeRangePicker
          value={range}
          onValueChange={(r, { from, to }) => {
            setRange(r);
            setResolved(`${fmt.format(from)} → ${fmt.format(to)}`);
          }}
          now={NOW}
          locale={props.locale}
          presets={props.presets === "short" ? SHORT : undefined}
        />
      </div>
      <p className="m-0 text-xs text-pui-muted-foreground">
        {resolved ? `Querying ${resolved}` : "Pick a preset, or type now-6h, now-1d/d or 2026-11-01 09:00 into From and To."}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <TimeRangePicker defaultValue={{ from: "now-24h", to: "now" }} />
    </div>
  );
}

/** A custom range shows its expressions in the trigger. */
function CustomDemo() {
  return (
    <div className="min-h-[24rem]">
      <TimeRangePicker aria-label="Incident window" now={NOW} defaultValue={{ from: "2026-11-14 09:00", to: "now-1d/d" }} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<TimeRangePicker\n  value={range}\n  onValueChange={(range, { from, to }) => query(from, to)}${props.locale === "en-US" ? "" : `\n  locale="${props.locale}"`}${props.presets === "short" ? "\n  presets={[{ label: \"Last 5 minutes\", from: \"now-5m\" }, ...]}" : ""}\n/>`,
  propsTable: propDocs<TimeRangePickerProps>()([
    { name: "value", type: "{ from: string; to: string }", description: "Controlled range as expressions." },
    { name: "defaultValue", type: "RelativeTimeRange", default: '{ from: "now-1h", to: "now" }', description: "Initial range when uncontrolled." },
    { name: "onValueChange", type: "(range, { from: Date; to: Date }) => void", description: "Called with the expressions and the resolved dates." },
    { name: "presets", type: "TimeRangePreset[]", default: "defaultTimeRangePresets", description: "Quick ranges: { label, from, to? }." },
    { name: "now", type: "Date", description: "Reference time; defaults to the moment the panel opens." },
    { name: "locale", type: "string", default: '"en-US"', description: "Formats the resolved dates." },
    { name: "aria-label", type: "string", default: '"Time range"', description: "Name of the trigger and the panel." },
    { name: "disabled", type: "boolean", description: "Disables the trigger." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Open the panel (focus moves to From)" },
    { keys: "Enter", action: "Apply the typed range" },
    { keys: "Escape", action: "Close and return focus to the trigger" },
  ],
  a11y: [
    "The trigger names the current range and reports aria-expanded; the panel is a labelled dialog.",
    "From and To are labelled and described by the resolved date or the error.",
    "The active preset uses aria-current.",
  ],
  reducedMotion: "The panel appears without sliding or scaling.",
  examples: [{ title: "Custom window", description: "Absolute start, relative end, and a recently used list after you apply.", Demo: CustomDemo }],
};
export default item;
