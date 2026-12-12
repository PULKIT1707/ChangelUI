import { AvailabilityEditor, findAvailabilityIssues, type AvailabilityEditorProps, type WeeklyAvailability } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  hourCycle: "auto" | "12" | "24";
  weekStartsOn: NonNullable<AvailabilityEditorProps["weekStartsOn"]>;
  step: number;
  preview: boolean;
};

const defaults: DemoProps = { hourCycle: "auto", weekStartsOn: "mon", step: 15, preview: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "hourCycle", label: "Hours", options: ["auto", "12", "24"] },
  { type: "select", prop: "weekStartsOn", label: "Week starts", options: ["mon", "sun"] },
  { type: "number", prop: "step", label: "Step (min)", min: 5, max: 60, step: 5 },
  { type: "boolean", prop: "preview", label: "Week strip" },
];

const nineToFive = [{ start: "09:00", end: "12:30" }, { start: "13:30", end: "17:30" }];

const WEEK: WeeklyAvailability = {
  mon: nineToFive,
  tue: nineToFive,
  wed: [{ start: "09:00", end: "17:30" }],
  thu: nineToFive,
  fri: [{ start: "09:00", end: "13:00" }],
  sat: [],
  sun: [],
};

const cycle = (h: DemoProps["hourCycle"]) => (h === "auto" ? "auto" : (Number(h) as 12 | 24));

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<WeeklyAvailability>(WEEK);
  const issues = findAvailabilityIssues(value).length;
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <AvailabilityEditor
        value={value}
        onValueChange={setValue}
        timezone="America/New_York"
        hourCycle={cycle(props.hourCycle)}
        weekStartsOn={props.weekStartsOn}
        step={props.step}
        preview={props.preview}
      />
      <div className="flex items-center justify-between gap-3 text-xs text-pui-muted-foreground">
        <span>{issues ? `${issues} range${issues === 1 ? "" : "s"} to fix before saving` : "Ready to save: bookings follow these hours."}</span>
        <button
          type="button"
          disabled={issues > 0}
          className="h-8 cursor-pointer rounded-pui-md bg-pui-primary px-3 text-xs font-semibold text-pui-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          Save hours
        </button>
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-[34rem] origin-top scale-[0.56]">
      <AvailabilityEditor defaultValue={WEEK} timezone="Europe/Lisbon" hourCycle={24} />
    </div>
  );
}

/** Imported from an old calendar: one range runs backwards and two overlap. */
function NeedsFixingDemo() {
  return (
    <AvailabilityEditor
      title="Imported hours"
      timezone="Europe/Berlin"
      hourCycle={24}
      preview={false}
      defaultValue={{
        mon: [
          { start: "08:00", end: "12:00" },
          { start: "11:00", end: "16:00" },
        ],
        tue: [{ start: "18:00", end: "09:00" }],
        wed: [{ start: "08:00", end: "16:00" }],
      }}
    />
  );
}

const ZONES = ["Asia/Tokyo", "Europe/London", "America/Los_Angeles"];

/** A support rota in 24-hour time with a zone chip that cycles zones. */
function RotaDemo() {
  const [zone, setZone] = useState(0);
  return (
    <AvailabilityEditor
      title="Support rota"
      hourCycle={24}
      step={30}
      timezone={ZONES[zone]}
      onTimezoneClick={() => setZone((z) => (z + 1) % ZONES.length)}
      defaultValue={{
        mon: [{ start: "00:00", end: "08:00" }],
        tue: [{ start: "00:00", end: "08:00" }],
        wed: [{ start: "16:00", end: "24:00" }],
        thu: [{ start: "16:00", end: "24:00" }],
        sat: [{ start: "08:00", end: "16:00" }],
      }}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [hours, setHours] = useState<WeeklyAvailability>({\n  mon: [{ start: "09:00", end: "17:00" }],\n  // …tue to sun; [] = unavailable\n});\n\n<AvailabilityEditor\n  value={hours}\n  onValueChange={setHours}\n  timezone="America/New_York"${props.hourCycle !== "auto" ? `\n  hourCycle={${props.hourCycle}}` : ""}${props.weekStartsOn !== "mon" ? `\n  weekStartsOn="${props.weekStartsOn}"` : ""}${props.step !== 15 ? `\n  step={${props.step}}` : ""}${props.preview ? "" : "\n  preview={false}"}\n/>\n\nconst canSave = findAvailabilityIssues(hours).length === 0;`,
  propsTable: propDocs<AvailabilityEditorProps>()([
    { name: "value", type: "WeeklyAvailability", description: '{ mon: [{ start: "09:00", end: "17:00" }], … } in 24-hour time (or defaultValue). Empty days are unavailable.' },
    { name: "onValueChange", type: "(week) => void", description: "The full week (all seven days) after each edit." },
    { name: "step", type: "number", default: "15", description: "Minutes between time choices." },
    { name: "timezone", type: "string", description: "IANA zone for the header chip; default the browser's zone after mount." },
    { name: "onTimezoneClick", type: "() => void", description: "Makes the zone chip a button (open your zone picker)." },
    { name: "hourCycle", type: '12 | 24 | "auto"', default: '"auto"', description: "9:00am or 09:00 labels." },
    { name: "weekStartsOn", type: '"mon" | "sun"', default: '"mon"', description: "Row and strip order." },
    { name: "defaultRange", type: "TimeRange", default: "09:00–17:00", description: "First range when a day is switched on." },
    { name: "dayLabels", type: "Partial<Record<Weekday, string>>", description: "Localized day names." },
    { name: "preview", type: "boolean", default: "true", description: "Show the week strip." },
    { name: "title", type: "ReactNode", default: '"Weekly hours"', description: "Heading." },
    { name: "disabled", type: "boolean", default: "false", description: "Read-only." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Day switch, start and end times, remove, add and copy" },
    { keys: "Space (switch)", action: "Turn a day on or off; its hours come back when you turn it on" },
    { keys: "↑ / ↓ (time)", action: "Change a time by one step" },
    { keys: "Enter (copy menu)", action: "Pick days or Weekdays / Every day, then Copy" },
  ],
  a11y: [
    "Each day is a labelled group; time selects are named by day, start / end and range number.",
    "Invalid times are aria-invalid and described by the message that explains them.",
    "Toggles, added ranges, copies and merges are announced in a polite status region.",
  ],
  reducedMotion: "Ranges fade in and out without collapsing, and the strip blocks jump to their new size.",
  examples: [
    { title: "Needs fixing", description: "A backwards range and an overlap are flagged inline; Merge fixes the overlap in one click.", Demo: NeedsFixingDemo },
    { title: "Support rota", description: "24-hour times, 30-minute steps and a zone chip that cycles zones.", Demo: RotaDemo },
  ],
};

export default item;
