import { StoreHours, type StoreHoursProps, type StoreHoursRange } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { scenario: "live" | "open" | "closing soon" | "closed"; expanded: boolean; closingSoonMinutes: number };
const defaults: DemoProps = { scenario: "open", expanded: true, closingSoonMinutes: 60 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "scenario", label: "Time", options: ["live", "open", "closing soon", "closed"] },
  { type: "boolean", prop: "expanded", label: "Expanded" },
  { type: "number", prop: "closingSoonMinutes", label: "Closes soon (min)", min: 15, max: 120, step: 15 },
];
const weekdays = (open: string, close: string, days: number[]): StoreHoursRange[] => days.map((day) => ({ day, open, close }));
const cafe: StoreHoursRange[] = [...weekdays("07:00", "18:00", [1, 2, 3, 4, 5]), { day: 6, open: "08:00", close: "16:00" }];
// Wednesday 2024-01-03 at the given local hour, expressed for the UTC zone the demo uses.
const at = (h: number, m = 0) => new Date(Date.UTC(2024, 0, 3, h, m));
const times = { open: at(11, 20), "closing soon": at(17, 25), closed: at(19, 40) } as const;
function Preview({ props }: { props: DemoProps }) {
  const now = props.scenario === "live" ? undefined : times[props.scenario];
  return (
    <div className="w-full max-w-sm">
      <StoreHours
        key={`${props.scenario}-${props.expanded}`}
        hours={cafe}
        timeZone={props.scenario === "live" ? undefined : "UTC"}
        now={now}
        defaultExpanded={props.expanded}
        closingSoonMinutes={props.closingSoonMinutes}
      />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-60">
      <StoreHours hours={cafe} timeZone="UTC" now={at(11)} />
    </div>
  );
}
const bar: StoreHoursRange[] = weekdays("17:00", "02:00", [3, 4, 5, 6]);
function Overnight() {
  return (
    <div className="w-full max-w-sm">
      <StoreHours hours={bar} timeZone="UTC" now={new Date(Date.UTC(2024, 0, 4, 1, 30))} defaultExpanded />
    </div>
  );
}
function Split() {
  return (
    <div className="w-full max-w-sm">
      <StoreHours
        hours={[...weekdays("11:30", "14:30", [2, 3, 4, 5, 6]), ...weekdays("18:00", "22:00", [2, 3, 4, 5, 6])]}
        timeZone="UTC"
        now={at(15, 10)}
        defaultExpanded
      />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<StoreHours\n  hours={[\n    { day: 1, open: "07:00", close: "18:00" },\n    // …\n    { day: 6, open: "08:00", close: "16:00" },\n  ]}\n  timeZone="Europe/Paris"${p.expanded ? "\n  defaultExpanded" : ""}${p.closingSoonMinutes !== 60 ? `\n  closingSoonMinutes={${p.closingSoonMinutes}}` : ""}\n/>`,
  propsTable: propDocs<StoreHoursProps>()([
    { name: "hours", type: "StoreHoursRange[]", required: true, description: "{ day 0-6, open, close } in 24-hour HH:MM. Missing days are closed." },
    { name: "timeZone", type: "string", description: "IANA zone of the store. Default: the visitor's zone." },
    { name: "closingSoonMinutes", type: "number", default: "60", description: "Minutes before close that show Closes soon." },
    { name: "locale", type: "string", description: "Locale for day and time labels." },
    { name: "defaultExpanded", type: "boolean", default: "false", description: "Opens the week table." },
    { name: "now", type: "Date", description: "Fixed time for demos and tests." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Show or hide the weekly hours" }],
  a11y: ["The header is a disclosure button with aria-expanded.", "Today's row has aria-current=\"date\".", "Status is shown in words beside the coloured dot."],
  reducedMotion: "The week table and chevron change without animation.",
  examples: [
    { title: "Open past midnight", description: "A bar open 17:00–02:00, checked at 01:30 on Thursday.", Demo: Overnight },
    { title: "Split lunch and dinner", description: "Closed between services, so it shows the evening opening.", Demo: Split },
  ],
};
export default item;
