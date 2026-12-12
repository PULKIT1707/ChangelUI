import { Avatar, Button, StreakCounter, type StreakCounterProps } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  variant: NonNullable<StreakCounterProps["variant"]>;
  streak: number;
  freezes: number;
  weekStart: "Monday" | "Sunday";
};
const defaults: DemoProps = { variant: "card", streak: 6, freezes: 2, weekStart: "Monday" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["card", "compact"] },
  { type: "number", prop: "streak", label: "Streak so far (days)", min: 0, max: 60, step: 1 },
  { type: "number", prop: "freezes", label: "Freezes", min: 0, max: 5, step: 1 },
  { type: "select", prop: "weekStart", label: "Week starts", options: ["Monday", "Sunday"] },
];
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const shift = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
/** `length` consecutive days ending at `end`. */
const run = (end: string, length: number) => Array.from({ length }, (_, i) => shift(end, -i));
type Sim = { today: string; days: string[]; frozen: string[]; freezes: number; note: string };
function Simulator({ props }: { props: DemoProps }) {
  const { streak, freezes, weekStart, variant } = props;
  const start = (): Sim => {
    const today = localToday();
    return { today, days: run(shift(today, -1), streak), frozen: [], freezes, note: "Today is still open." };
  };
  const [sim, setSim] = useState(start);
  const done = sim.days.includes(sim.today);
  const practice = () => setSim((s) => (s.days.includes(s.today) ? s : { ...s, days: [...s.days, s.today], note: "Practiced today." }));
  const nextDay = () =>
    setSim((s) => {
      const missed = !s.days.includes(s.today);
      const useFreeze = missed && s.freezes > 0;
      return {
        ...s,
        today: shift(s.today, 1),
        frozen: useFreeze ? [...s.frozen, s.today] : s.frozen,
        freezes: useFreeze ? s.freezes - 1 : s.freezes,
        note: useFreeze ? "Missed a day: a freeze covered it." : missed ? "Missed a day without a freeze: the streak ended." : "A new day.",
      };
    });
  const day = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${sim.today}T00:00:00Z`));
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <StreakCounter
        days={sim.days}
        frozen={sim.frozen}
        today={sim.today}
        freezes={sim.freezes}
        variant={variant}
        weekStartsOn={weekStart === "Monday" ? 1 : 0}
      />
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" onClick={practice} disabled={done}>
          {done ? "Done for today" : "Finish today's lesson"}
        </Button>
        <Button size="sm" variant="outline" tone="neutral" onClick={nextDay}>
          Skip to tomorrow
        </Button>
        <Button size="sm" variant="ghost" tone="neutral" onClick={() => setSim(start())}>
          Reset
        </Button>
      </div>
      <p className="m-0 text-center text-xs text-pui-muted-foreground" aria-live="polite">
        {day}. {sim.note}
      </p>
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  return <Simulator key={`${props.streak}-${props.freezes}`} props={props} />;
}
function HeaderDemo() {
  const [today] = useState(localToday);
  return (
    <div className="flex w-full items-center justify-between rounded-pui-xl border border-pui-border bg-pui-surface px-4 py-3 shadow-pui-xs">
      <span className="text-sm font-semibold text-pui-foreground">Lingo</span>
      <div className="flex items-center gap-3">
        <StreakCounter variant="compact" days={run(today, 23)} today={today} />
        <StreakCounter variant="compact" days={run(shift(today, -1), 4)} today={today} label="Reading streak" />
        <Avatar name="Maya Chen" size="sm" />
      </div>
    </div>
  );
}
function FreezeDemo() {
  const [today] = useState(localToday);
  return (
    <StreakCounter
      days={[...run(today, 2), ...run(shift(today, -3), 9)]}
      frozen={[shift(today, -2)]}
      today={today}
      freezes={1}
      label="Workout streak"
    />
  );
}
function StatesDemo() {
  const [today] = useState(localToday);
  const states: { title: string; props: Pick<StreakCounterProps, "days" | "frozen"> }[] = [
    { title: "Done today", props: { days: run(today, 12) } },
    { title: "At risk", props: { days: run(shift(today, -1), 6) } },
    { title: "Frozen today", props: { days: run(shift(today, -1), 9), frozen: [today] } },
    { title: "Broken", props: { days: run(shift(today, -4), 15) } },
  ];
  return (
    <ul className="m-0 grid w-full list-none grid-cols-2 gap-3 p-0">
      {states.map((s) => (
        <li key={s.title} className="flex flex-col items-start gap-2 rounded-pui-lg border border-pui-border p-3">
          <span className="text-xs font-medium text-pui-muted-foreground">{s.title}</span>
          <StreakCounter variant="compact" today={today} {...s.props} />
        </li>
      ))}
    </ul>
  );
}
function Mini() {
  const [today] = useState(localToday);
  return (
    <div aria-hidden="true" inert className="pointer-events-none flex flex-col items-center gap-2">
      <StreakCounter variant="compact" days={run(today, 12)} today={today} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ variant, freezes, weekStart }) =>
    toJsx<Record<string, unknown>>(
      "StreakCounter",
      { variant, freezes, weekStartsOn: weekStart === "Monday" ? undefined : 0 },
      { variant: "card", freezes: 0 },
    ).replace("<StreakCounter", "<StreakCounter days={activeDays} frozen={frozenDays} today={todayISO}"),
  propsTable: propDocs<StreakCounterProps>()([
    { name: "days", type: "string[]", required: true, description: "ISO dates with activity, any order; days after today are ignored." },
    { name: "frozen", type: "string[]", description: "ISO dates a freeze covered: they bridge a gap without adding to the count." },
    { name: "today", type: "string", description: "The viewer's day (ISO). Pass it for SSR; default is the local date after mount." },
    { name: "freezes", type: "number", default: "0", description: "Freezes left to spend; shown as tokens." },
    { name: "milestones", type: "number[]", default: "[3, 7, 14, 30, 50, 100, 200, 365]", description: "Lengths worth a celebration; the ring fills toward the next one." },
    { name: "weekStartsOn", type: "0-6", default: "1", description: "First day of the week row (0 = Sunday)." },
    { name: "locale", type: "string", default: '"en-US"', description: "Weekday labels." },
    { name: "variant", type: '"card" | "compact"', default: '"card"', description: "Full card, or a pill for headers and nav bars." },
    { name: "label", type: "string", default: '"Daily streak"', description: "Accessible name." },
    { name: "messages", type: "Partial<Record<StreakStatus, string>>", description: "Hint per status (active, at-risk, frozen, broken)." },
    { name: "onMilestone", type: "(milestone: number) => void", description: "The streak reached a milestone while mounted." },
  ]),
  a11y: [
    "A labelled group with one readable summary: count, whether today is done, best streak, freezes and days to the next milestone.",
    'The week is a list named "This week" whose days read as "Wednesday: done" or "Friday: covered by a freeze".',
    "Count changes and milestones are announced politely; the count is not a live region of its own.",
  ],
  reducedMotion: "The flame stays still, the count changes in place, the ring jumps to its value and milestones skip the burst.",
  examples: [
    { title: "App header", description: "Compact pills next to the avatar; an open day shows a small amber dot.", Demo: HeaderDemo, wide: true },
    { title: "A freeze saved the streak", description: "A missed day covered by a freeze keeps the streak alive without adding to it.", Demo: FreezeDemo },
    { title: "States", description: "Done today, at risk, frozen today and broken.", Demo: StatesDemo },
  ],
};
export default item;
