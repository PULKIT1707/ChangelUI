import { TimeTracker, type TimeEntry, type TimeTrackerProps } from "changelui";
import { useMemo } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { withProjects: boolean; dayStart: number; dayEnd: number };
const defaults: DemoProps = { withProjects: true, dayStart: 8, dayEnd: 20 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "withProjects", label: "Projects" },
  { type: "number", prop: "dayStart", label: "Day starts", min: 0, max: 12, step: 1 },
  { type: "number", prop: "dayEnd", label: "Day ends", min: 13, max: 24, step: 1 },
];
const PROJECTS = ["Client: Northwind", "Internal", "Design system"];
function at(h: number, m: number): number {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.getTime();
}
function useSampleEntries(withProjects: boolean): TimeEntry[] {
  return useMemo(
    () => [
      { id: "e3", task: "Review pricing page copy", project: withProjects ? PROJECTS[0] : undefined, start: at(13, 30), end: at(14, 45) },
      { id: "e2", task: "Team standup", project: withProjects ? PROJECTS[1] : undefined, start: at(10, 0), end: at(10, 20) },
      { id: "e1", task: "Button focus states", project: withProjects ? PROJECTS[2] : undefined, start: at(8, 45), end: at(9, 55) },
    ],
    [withProjects],
  );
}
function Preview({ props }: { props: DemoProps }) {
  const entries = useSampleEntries(props.withProjects);
  return (
    <TimeTracker
      key={String(props.withProjects)}
      defaultEntries={entries}
      projects={props.withProjects ? PROJECTS : []}
      defaultTask="Invoice export bug"
      dayHours={[props.dayStart, props.dayEnd]}
    />
  );
}
function Mini() {
  const entries = useSampleEntries(true);
  return (
    <div aria-hidden="true" className="pointer-events-none w-[28rem] scale-[0.7]">
      <TimeTracker defaultEntries={entries} projects={PROJECTS} defaultTask="Invoice export bug" />
    </div>
  );
}
/** Fresh day, no projects: the empty state and a single task field. */
function EmptyDemo() {
  return <TimeTracker placeholder="Name the task, then press Enter" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [entries, setEntries] = useState<TimeEntry[]>([]);\n\n<TimeTracker\n  entries={entries}\n  onEntriesChange={setEntries}${props.withProjects ? `\n  projects={["Client: Northwind", "Internal", "Design system"]}` : ""}${props.dayStart !== 8 || props.dayEnd !== 20 ? `\n  dayHours={[${props.dayStart}, ${props.dayEnd}]}` : ""}\n  onStop={(entry) => saveEntry(entry)}\n/>`,
  propsTable: propDocs<TimeTrackerProps>()([
    { name: "entries", type: "TimeEntry[]", description: "Controlled list of { id, task, project?, start, end } (epoch ms)." },
    { name: "defaultEntries", type: "TimeEntry[]", default: "[]", description: "Initial list when uncontrolled." },
    { name: "onEntriesChange", type: "(entries: TimeEntry[]) => void", description: "Fires on log and delete." },
    { name: "projects", type: "string[]", default: "[]", description: "Shows a project select; each gets a chart colour." },
    { name: "defaultTask", type: "string", default: "\"\"", description: "Task text at start." },
    { name: "placeholder", type: "string", default: "\"What are you working on?\"", description: "Task input placeholder." },
    { name: "onStart", type: "(task: string, project?: string) => void", description: "Fires when the timer starts." },
    { name: "onStop", type: "(entry: TimeEntry) => void", description: "Fires with the logged entry." },
    { name: "dayHours", type: "[number, number]", default: "[8, 20]", description: "Hours covered by the day strip." },
    { name: "minDuration", type: "number", default: "1000", description: "Shorter runs are discarded (ms)." },
  ]),
  keyboard: [
    { keys: "Enter (in the task field)", action: "Start or stop the timer" },
    { keys: "Tab", action: "Reach project, start / stop and delete buttons" },
  ],
  a11y: [
    "The clock is a timer role, not a live region, so it never chatters; start, stop and log are announced once in a status region.",
    "Buttons are named with the task (\"Stop timer for Invoice export bug\", \"Delete entry …\").",
    "Clock times render after mount, so server and client markup match in any time zone.",
  ],
  reducedMotion: "No pulse on the stop button, no grow-in on the strip and no slide on new entries.",
  examples: [{ title: "Empty day", description: "No projects and no entries yet.", Demo: EmptyDemo }],
};
export default item;
