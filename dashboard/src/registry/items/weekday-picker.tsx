import { WeekdayPicker, type WeekdayIndex, type WeekdayPickerProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  weekStartsOn: "Monday" | "Sunday";
  size: "sm" | "md" | "lg";
  presets: boolean;
  showSummary: boolean;
  locale: "en-US" | "fr-FR" | "de-DE" | "ja-JP";
  disabled: boolean;
};

const defaults: DemoProps = { weekStartsOn: "Monday", size: "md", presets: true, showSummary: true, locale: "en-US", disabled: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "weekStartsOn", label: "Week starts", options: ["Monday", "Sunday"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "select", prop: "locale", label: "Locale", options: ["en-US", "fr-FR", "de-DE", "ja-JP"] },
  { type: "boolean", prop: "presets", label: "Presets" },
  { type: "boolean", prop: "showSummary", label: "Summary" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <WeekdayPicker
      defaultValue={[1, 3, 5]}
      weekStartsOn={props.weekStartsOn === "Monday" ? 1 : 0}
      size={props.size}
      presets={props.presets}
      showSummary={props.showSummary}
      locale={props.locale}
      disabled={props.disabled}
    />
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <WeekdayPicker defaultValue={[1, 2, 3, 4, 5]} size="sm" presets={false} showSummary={false} />
    </div>
  );
}

function AlarmRow() {
  const [days, setDays] = useState<WeekdayIndex[]>([1, 2, 3, 4, 5]);
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-3xl font-semibold tabular-nums text-pui-foreground">6:45</span>
        <span className="text-xs text-pui-muted-foreground">Alarm · {days.length === 0 ? "Once" : `${days.length} days`}</span>
      </div>
      <WeekdayPicker value={days} onValueChange={setDays} size="sm" label="Alarm repeats on" />
    </div>
  );
}

function OpeningHours() {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-pui-foreground">Store open on</span>
      <WeekdayPicker defaultValue={[0, 6]} weekStartsOn={0} presets={false} label="Store open on" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `const [days, setDays] = useState<WeekdayIndex[]>([1, 3, 5]);\n\n<WeekdayPicker\n  value={days}\n  onValueChange={setDays}${p.weekStartsOn === "Sunday" ? "\n  weekStartsOn={0}" : ""}${p.size !== "md" ? `\n  size="${p.size}"` : ""}${p.locale !== "en-US" ? `\n  locale="${p.locale}"` : ""}${p.presets ? "" : "\n  presets={false}"}${p.showSummary ? "" : "\n  showSummary={false}"}\n/>`,
  propsTable: propDocs<WeekdayPickerProps>()([
    { name: "value", type: "WeekdayIndex[]", description: "Selected days, 0 = Sunday ... 6 = Saturday." },
    { name: "defaultValue", type: "WeekdayIndex[]", default: "[]", description: "Uncontrolled start value." },
    { name: "onValueChange", type: "(days) => void", description: "Sorted from Sunday." },
    { name: "weekStartsOn", type: "WeekdayIndex", default: "1", description: "First column (Monday)." },
    { name: "locale", type: "string", default: '"en-US"', description: "Day names and summary." },
    { name: "presets", type: "boolean", default: "true", description: "Weekdays / Weekends / Every day." },
    { name: "showSummary", type: "boolean", default: "true", description: "Plain-language summary line." },
    { name: "formatSummary", type: "(days) => string", description: "Custom summary text." },
    { name: "label", type: "string", default: '"Repeat on"', description: "Group label." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "32 / 40 / 48 px days." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables every control." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Into the days (one tab stop), then the presets" },
    { keys: "← → ↑ ↓", action: "Move between days" },
    { keys: "Home / End", action: "First / last day" },
    { keys: "Space / Enter", action: "Toggle the focused day" },
  ],
  a11y: [
    "Each day is a toggle button with aria-pressed and the full day name as its label.",
    "The summary is linked to the group and announced politely when it changes.",
  ],
  reducedMotion: "Days toggle without the press scale.",
  examples: [
    { title: "Alarm repeat", description: "Controlled, inside an alarm row.", Demo: AlarmRow },
    { title: "Week starting Sunday", description: "weekStartsOn={0}, no presets.", Demo: OpeningHours },
  ],
};

export default item;
