import { DateStepper, type DateStepperPeriod, type DateStepperProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  period: DateStepperPeriod;
  locale: string;
  weekStartsOn: "locale" | "sunday" | "monday";
  bounded: boolean;
};

const defaults: DemoProps = { period: "week", locale: "en-US", weekStartsOn: "locale", bounded: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "period", label: "Period", options: ["day", "week", "month"] },
  { type: "select", prop: "locale", label: "Locale", options: ["en-US", "en-GB", "de-DE", "fr-FR", "ja-JP"] },
  { type: "select", prop: "weekStartsOn", label: "Week starts on", options: ["locale", "sunday", "monday"] },
  { type: "boolean", prop: "bounded", label: "Limit to this year" },
];

const TODAY = "2026-11-16";
const starts = { locale: undefined, sunday: 0, monday: 1 } as const;

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState(TODAY);
  const [period, setPeriod] = useState<DateStepperPeriod>(props.period);
  const [range, setRange] = useState<{ start: string; end: string } | null>(null);
  const [shown, setShown] = useState(props.period);
  if (shown !== props.period) {
    setShown(props.period);
    setPeriod(props.period);
  }
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <DateStepper
        aria-label="Report range"
        value={value}
        onValueChange={(v, r) => {
          setValue(v);
          setRange(r);
        }}
        period={period}
        onPeriodChange={setPeriod}
        locale={props.locale}
        weekStartsOn={starts[props.weekStartsOn]}
        today={TODAY}
        min={props.bounded ? "2026-01-01" : undefined}
        max={props.bounded ? "2026-12-31" : undefined}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">
        {range ? `Fetching revenue for ${range.start} → ${range.end}` : "Use ‹ › or the arrow keys; Home jumps back to today."}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none scale-90">
      <DateStepper today={TODAY} periods={["week"]} />
    </div>
  );
}

/** A day-only stepper for a schedule header. */
function DayDemo() {
  return <DateStepper aria-label="Schedule day" today={TODAY} defaultPeriod="day" periods={["day"]} />;
}

/** Monthly statements can't go past the current month. */
function StatementsDemo() {
  return <DateStepper aria-label="Statement month" today={TODAY} defaultPeriod="month" periods={["month"]} min="2025-06-01" max="2026-11-30" />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<DateStepper\n  value={date}\n  onValueChange={(date, range) => load(range)}\n  period={period}\n  onPeriodChange={setPeriod}${props.locale === "en-US" ? "" : `\n  locale="${props.locale}"`}${props.weekStartsOn === "locale" ? "" : `\n  weekStartsOn={${starts[props.weekStartsOn]}}`}${props.bounded ? '\n  min="2026-01-01"\n  max="2026-12-31"' : ""}\n/>`,
  propsTable: propDocs<DateStepperProps>()([
    { name: "value", type: "string", description: "Controlled ISO date inside the shown period." },
    { name: "defaultValue", type: "string", default: "today", description: "Initial date when uncontrolled." },
    { name: "onValueChange", type: "(value, { start, end }) => void", description: "Called with the new date and the period's range." },
    { name: "period", type: '"day" | "week" | "month"', description: "Controlled period." },
    { name: "defaultPeriod", type: '"day" | "week" | "month"', default: '"week"', description: "Initial period when uncontrolled." },
    { name: "onPeriodChange", type: "(period) => void", description: "Called when the switcher changes." },
    { name: "periods", type: "DateStepperPeriod[]", default: '["day", "week", "month"]', description: "Periods in the switcher; one entry hides it." },
    { name: "locale", type: "string", default: '"en-US"', description: "Formatting locale." },
    { name: "weekStartsOn", type: "0–6", default: "locale's first day", description: "First day of the week." },
    { name: "today", type: "string", description: "Today's ISO date, for deterministic server rendering." },
    { name: "min", type: "string", description: "Earliest ISO date that may be shown." },
    { name: "max", type: "string", description: "Latest ISO date that may be shown." },
  ]),
  keyboard: [
    { keys: "ArrowLeft / ArrowRight", action: "Previous or next period (focus on an arrow or Today)" },
    { keys: "Home", action: "Jump back to the period containing today" },
    { keys: "Tab", action: "Move between the arrows, Today and the period buttons" },
  ],
  a11y: [
    "The stepper is a labelled group; the arrows are named \"Previous week\", \"Next month\" and so on.",
    "A status region announces the new range after each step.",
    "Period buttons use aria-pressed, and the Today button is aria-disabled while today is already shown.",
  ],
  reducedMotion: "The label swaps in place and the period highlight jumps instead of sliding.",
  examples: [
    { title: "Day only", description: "One period hides the switcher.", Demo: DayDemo },
    { title: "Bounded months", description: "min and max disable the arrows at the edges.", Demo: StatementsDemo },
  ],
};

export default item;
