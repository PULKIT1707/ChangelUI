import { TeamClocks, type TeamClocksPerson, type TeamClocksProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { rangeHours: number; step: "15" | "30" | "60"; hour24: boolean };

const defaults: DemoProps = { rangeHours: 12, step: "15", hour24: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "rangeHours", label: "Range (hours)", min: 4, max: 24, step: 1 },
  { type: "select", prop: "step", label: "Step (minutes)", options: ["15", "30", "60"] },
  { type: "boolean", prop: "hour24", label: "24-hour clock" },
];

const TEAM: TeamClocksPerson[] = [
  { id: "maya", name: "Maya Chen", timeZone: "America/Los_Angeles", location: "San Francisco" },
  { id: "jonas", name: "Jonas Weber", timeZone: "Europe/Berlin", workHours: [8, 16] },
  { id: "priya", name: "Priya Nair", timeZone: "Asia/Kolkata", location: "Bengaluru", workHours: [10, 19] },
  { id: "tom", name: "Tom Okafor", timeZone: "Africa/Lagos", workHours: [9, 17] },
];

const ON_CALL: TeamClocksPerson[] = [
  { id: "sara", name: "Sara Lind", timeZone: "Europe/Stockholm", workHours: [7, 15] },
  { id: "liam", name: "Liam Walsh", timeZone: "America/New_York", workHours: [15, 23] },
  { id: "aiko", name: "Aiko Mori", timeZone: "Asia/Tokyo", workHours: [23, 7] },
];

function Preview({ props }: { props: DemoProps }) {
  return <TeamClocks people={TEAM} rangeHours={props.rangeHours} step={Number(props.step)} hour12={props.hour24 ? false : undefined} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-[36rem] scale-[0.6]">
      <TeamClocks people={TEAM} />
    </div>
  );
}

/** Follow-the-sun on-call rotation, including a shift that wraps past midnight. */
function OnCallDemo() {
  return <TeamClocks people={ON_CALL} rangeHours={24} step={60} scrubLabel="Check coverage" />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [offset, setOffset] = useState(0);\n\n<TeamClocks\n  people={[\n    { name: "Maya Chen", timeZone: "America/Los_Angeles" },\n    { name: "Jonas Weber", timeZone: "Europe/Berlin", workHours: [8, 16] },\n    { name: "Priya Nair", timeZone: "Asia/Kolkata", workHours: [10, 19] },\n  ]}\n  value={offset}\n  onValueChange={setOffset}${props.rangeHours !== 12 ? `\n  rangeHours={${props.rangeHours}}` : ""}${props.step !== "15" ? `\n  step={${props.step}}` : ""}${props.hour24 ? "\n  hour12={false}" : ""}\n/>`,
  propsTable: propDocs<TeamClocksProps>()([
    { name: "people", type: "TeamClocksPerson[]", description: "{ id?, name, timeZone, workHours?, location? }; workHours default [9, 17] and may wrap midnight." },
    { name: "value", type: "number", description: "Controlled preview offset from now, in minutes." },
    { name: "defaultValue", type: "number", default: "0", description: "Initial offset when uncontrolled." },
    { name: "onValueChange", type: "(minutes: number) => void", description: "Fires on scrub, best overlap and reset." },
    { name: "rangeHours", type: "number", default: "12", description: "Scrubber reach either side of now." },
    { name: "step", type: "number", default: "15", description: "Scrubber step in minutes." },
    { name: "hour12", type: "boolean", description: "Force a 12- or 24-hour clock; defaults to the locale." },
    { name: "scrubLabel", type: "string", default: "\"Preview a time\"", description: "Label for the scrubber." },
  ]),
  keyboard: [
    { keys: "← / →", action: "Move the preview time by one step" },
    { keys: "Home / End", action: "Jump to the start or end of the range" },
    { keys: "Tab", action: "Reach Best overlap and Now" },
  ],
  a11y: [
    "Each clock is a list item named with the person, place, local time and phase, so a screen reader hears one sentence per teammate.",
    "The scrubber is a native range input with aria-valuetext such as \"3:30 PM your time, in 2h\".",
    "The working-hours count is a status region; times render after mount, so server and client markup match in any zone.",
  ],
  reducedMotion: "The time marker on each day bar jumps instead of gliding.",
  examples: [{ title: "On-call coverage", description: "A follow-the-sun rotation with a night shift that wraps midnight.", Demo: OnCallDemo }],
};

export default item;
