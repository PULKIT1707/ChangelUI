import { MonthPicker, type MonthPickerProps, type MonthRange } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { mode: "single" | "range"; locale: string; limited: boolean };
const defaults: DemoProps = { mode: "range", locale: "en-US", limited: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "mode", label: "Mode", options: ["single", "range"] },
  { type: "select", prop: "locale", label: "Locale", options: ["en-US", "fr-FR", "de-DE", "ja-JP"] },
  { type: "boolean", prop: "limited", label: "Limit to 2024-03 … 2026-02" },
];
function Preview({ props }: { props: DemoProps }) {
  const [month, setMonth] = useState<string | null>("2025-09");
  const [range, setRange] = useState<MonthRange>({ start: "2025-03", end: "2025-08" });
  const limits = props.limited ? { min: "2024-03", max: "2026-02" } : {};
  return props.mode === "range" ? (
    <MonthPicker mode="range" range={range} onRangeChange={setRange} locale={props.locale} {...limits} />
  ) : (
    <MonthPicker value={month} onValueChange={setMonth} locale={props.locale} {...limits} />
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none scale-[0.8]">
      <MonthPicker mode="range" defaultRange={{ start: "2025-02", end: "2025-06" }} />
    </div>
  );
}
/** Card expiry: only this month through ten years out. */
function ExpiryDemo() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="text-sm text-pui-muted-foreground">Expiry: {value ? `${value.slice(5)}/${value.slice(2, 4)}` : "MM/YY"}</span>
      <MonthPicker label="Card expiry" value={value} onValueChange={setValue} defaultYear={2026} min="2026-01" max="2035-12" />
    </div>
  );
}
/** Report filter with preset buttons next to the picker. */
function ReportDemo() {
  const [range, setRange] = useState<MonthRange>({ start: "2025-01", end: "2025-03" });
  const presets: Array<[string, MonthRange]> = [
    ["Q1", { start: "2025-01", end: "2025-03" }],
    ["Q2", { start: "2025-04", end: "2025-06" }],
    ["H2", { start: "2025-07", end: "2025-12" }],
    ["FY", { start: "2025-01", end: "2025-12" }],
  ];
  return (
    <div className="flex items-start gap-3">
      <div className="flex flex-col gap-1">
        {presets.map(([name, r]) => (
          <button key={name} type="button" onClick={() => setRange(r)} className="h-8 rounded-pui-md px-3 text-left text-sm text-pui-foreground hover:bg-pui-muted">
            {name} 2025
          </button>
        ))}
      </div>
      <MonthPicker mode="range" label="Report period" range={range} onRangeChange={setRange} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    props.mode === "range"
      ? `const [range, setRange] = useState({ start: "2025-03", end: "2025-08" });\n\n<MonthPicker mode="range" range={range} onRangeChange={setRange}${props.locale !== "en-US" ? ` locale="${props.locale}"` : ""}${props.limited ? ` min="2024-03" max="2026-02"` : ""} />`
      : `const [month, setMonth] = useState<string | null>("2025-09");\n\n<MonthPicker value={month} onValueChange={setMonth}${props.locale !== "en-US" ? ` locale="${props.locale}"` : ""}${props.limited ? ` min="2024-03" max="2026-02"` : ""} />`,
  propsTable: propDocs<MonthPickerProps>()([
    { name: "mode", type: "\"single\" | \"range\"", default: "\"single\"", description: "One month or a start / end range." },
    { name: "value", type: "string | null", description: "Single mode: controlled \"YYYY-MM\"." },
    { name: "defaultValue", type: "string | null", default: "null", description: "Single mode: initial month." },
    { name: "onValueChange", type: "(month: string) => void", description: "Single mode: fires on pick." },
    { name: "range", type: "{ start: string | null; end: string | null }", description: "Range mode: controlled months." },
    { name: "defaultRange", type: "MonthRange", description: "Range mode: initial months." },
    { name: "onRangeChange", type: "(range: MonthRange) => void", description: "Fires on each click; end is null until the second." },
    { name: "min", type: "string", description: "Earliest \"YYYY-MM\"; earlier months and years are disabled." },
    { name: "max", type: "string", description: "Latest \"YYYY-MM\"." },
    { name: "defaultYear", type: "number", default: "current year", description: "Year shown when nothing is selected." },
    { name: "locale", type: "string", default: "\"en-US\"", description: "Locale of the month names." },
    { name: "label", type: "string", default: "\"Choose a month\"", description: "Accessible name of the group." },
  ]),
  keyboard: [
    { keys: "← → ↑ ↓", action: "Move by a month or a row, crossing into the next or previous year" },
    { keys: "Page Up / Page Down", action: "Previous or next year" },
    { keys: "Home / End", action: "January or December" },
    { keys: "Enter / Space", action: "Pick the focused month" },
  ],
  a11y: [
    "Months are toggle buttons with aria-pressed and full names (\"March 2025, current month\").",
    "The month grid has one tab stop; the year and the selection summary are announced politely.",
    "Out-of-range months and year buttons are disabled.",
  ],
  reducedMotion: "The year swaps without the slide and picked months without the pop.",
  examples: [
    { title: "Card expiry", description: "Single mode limited to the next ten years.", Demo: ExpiryDemo },
    { title: "Report period", description: "Range mode driven by preset buttons.", Demo: ReportDemo },
  ],
};
export default item;
