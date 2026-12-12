import { SnoozePicker, defaultSnoozePresets, type SnoozePickerProps, type SnoozePreset } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { morningHour: number; allowCustom: boolean; frozen: boolean };
const defaults: DemoProps = { morningHour: 9, allowCustom: true, frozen: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "morningHour", label: "Morning hour", min: 5, max: 12, step: 1 },
  { type: "boolean", prop: "allowCustom", label: "Pick date & time" },
  { type: "boolean", prop: "frozen", label: "Sunday 10 pm (prunes presets)" },
];
const sundayNight = new Date(2026, 10, 15, 22, 0);
const fmt = new Intl.DateTimeFormat(undefined, { weekday: "long", hour: "numeric", minute: "2-digit" });

function InboxDemo({ props }: { props: DemoProps }) {
  const [until, setUntil] = useState<Date | null>(null);
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4 sm:flex-row sm:items-start">
      <div className="w-full max-w-xs rounded-pui-xl border border-pui-border bg-pui-surface p-4">
        <p className="text-xs font-medium text-pui-muted-foreground">Inbox</p>
        <p className="mt-1 text-sm font-semibold text-pui-surface-foreground">Q4 roadmap review</p>
        <p className="text-sm text-pui-muted-foreground">Can you look at the draft before Friday?</p>
        <p className="mt-3 text-xs text-pui-muted-foreground" aria-live="polite">
          {until ? `Snoozed until ${fmt.format(until)}` : "Not snoozed"}
        </p>
      </div>
      <SnoozePicker
        morningHour={props.morningHour}
        allowCustom={props.allowCustom}
        now={props.frozen ? sundayNight : undefined}
        value={until}
        onSnooze={(date) => setUntil(date)}
      />
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return <InboxDemo props={props} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-40 flex-col gap-1 rounded-pui-lg border border-pui-border bg-pui-surface p-1.5 text-[0.65rem] text-pui-surface-foreground">
      {[
        ["Later today", "1:00 PM"],
        ["Tomorrow", "Thu 9:00 AM"],
        ["Next week", "Mon 9:00 AM"],
      ].map(([a, b], i) => (
        <span key={a} className={i === 1 ? "flex justify-between rounded-pui-sm bg-pui-muted px-1.5 py-1" : "flex justify-between rounded-pui-sm px-1.5 py-1"}>
          <span className="font-medium">{a}</span>
          <span className="text-pui-muted-foreground">{b}</span>
        </span>
      ))}
    </div>
  );
}

const taskPresets: SnoozePreset[] = [
  { id: "in-1h", label: "In 1 hour", resolve: (now) => new Date(now.getTime() + 3_600_000) },
  ...defaultSnoozePresets.filter((p) => p.id !== "later-today"),
  {
    id: "next-month",
    label: "Next month",
    resolve: (now, hour) => new Date(now.getFullYear(), now.getMonth() + 1, 1, hour),
  },
];

function TaskDemo() {
  const [picked, setPicked] = useState("");
  return (
    <div className="mx-auto flex w-full max-w-xs flex-col gap-2">
      <SnoozePicker label="Remind me" labels={{ heading: "Remind me…", set: "Remind" }} presets={taskPresets} onSnooze={(d, id) => setPicked(`${id}: ${fmt.format(d)}`)} />
      <p className="text-xs text-pui-muted-foreground" aria-live="polite">
        {picked || "Custom presets: In 1 hour and Next month."}
      </p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<SnoozePicker\n  onSnooze={(date, presetId) => snooze(thread, date)}\n  value={snoozedUntil}${p.morningHour !== 9 ? `\n  morningHour={${p.morningHour}}` : ""}${p.allowCustom ? "" : "\n  allowCustom={false}"}\n/>`,
  propsTable: propDocs<SnoozePickerProps>()([
    { name: "onSnooze", type: "(date: Date, presetId: string) => void", description: 'Called with the resolved time; presetId is "custom" for the date-time field.' },
    { name: "presets", type: "SnoozePreset[]", default: "defaultSnoozePresets", description: "{ id, label, resolve(now, morningHour) => Date | null, icon? }; null hides the row." },
    { name: "morningHour", type: "number", default: "9", description: "Hour used by Tomorrow, This weekend and Next week." },
    { name: "allowCustom", type: "boolean", default: "true", description: "Shows the Pick date & time row." },
    { name: "value", type: "Date | null", description: "The current snooze; its row gets a check." },
    { name: "now", type: "Date", description: "Freeze the clock. Default: the live client clock (times appear after mount)." },
    { name: "locale", type: "string", description: "Locale for the resolved times." },
    { name: "label", type: "string", default: '"Snooze until"', description: "Accessible name of the menu." },
    { name: "labels", type: "Partial<Record<…, string>>", description: "Override any label (translations)." },
  ]),
  keyboard: [
    { keys: "↑ ↓ Home End", action: "Move between presets" },
    { keys: "1–9", action: "Pick the preset with that number" },
    { keys: "Enter / Space", action: "Pick the focused preset or open Pick date & time" },
  ],
  a11y: [
    'The picker is a named role="menu" of menuitem buttons; each one is labelled with its resolved time ("Tomorrow, Thu 9:00 AM").',
    "Number shortcuts are exposed with aria-keyshortcuts; the custom row reports aria-expanded and controls the date-time field.",
  ],
  reducedMotion: "Rows appear without the stagger and the hover highlight jumps instead of sliding; the custom field fades instead of growing.",
  examples: [{ title: "Custom presets for tasks", description: "Spread defaultSnoozePresets and add your own resolve functions.", Demo: TaskDemo }],
};
export default item;
