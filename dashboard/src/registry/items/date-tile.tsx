import { DateTile, type DateTileProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  variant: "calendar" | "outline" | "soft";
  tone: "danger" | "primary" | "success" | "warning" | "info" | "neutral";
  size: "sm" | "md" | "lg";
  showWeekday: boolean;
};
const defaults: DemoProps = { variant: "calendar", tone: "danger", size: "md", showWeekday: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["calendar", "outline", "soft"] },
  { type: "select", prop: "tone", label: "Tone", options: ["danger", "primary", "success", "warning", "info", "neutral"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "boolean", prop: "showWeekday", label: "Weekday" },
];

const pad = (n: number) => String(n).padStart(2, "0");
function day(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const EVENTS = [
  { offset: -3, end: undefined, title: "Design critique", meta: "Room 4B · 10:00" },
  { offset: 0, end: undefined, title: "Sprint planning", meta: "Video call · 14:30" },
  { offset: 6, end: 8, title: "Offsite in Lisbon", meta: "Whole team · 3 days" },
  { offset: 21, end: undefined, title: "Quarterly review", meta: "All hands · 16:00" },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <ul className="m-0 flex w-full max-w-sm list-none flex-col gap-1 rounded-pui-xl border border-pui-border bg-pui-surface p-2">
      {EVENTS.map((e) => (
        <li key={e.title} className="flex items-center gap-3 rounded-pui-lg px-2 py-2 hover:bg-pui-muted">
          <DateTile
            date={day(e.offset)}
            endDate={e.end !== undefined ? day(e.end) : undefined}
            variant={props.variant}
            tone={props.tone}
            size={props.size}
            showWeekday={props.showWeekday}
          />
          <div className="min-w-0">
            <p className="m-0 truncate text-sm font-medium text-pui-foreground">{e.title}</p>
            <p className="m-0 truncate text-xs text-pui-muted-foreground">{e.meta}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex gap-2">
      <DateTile date="2026-12-14" relative={false} />
      <DateTile date="2026-12-18" endDate="2026-12-20" relative={false} tone="primary" />
    </div>
  );
}

function Variants() {
  return (
    <div className="flex flex-wrap items-start gap-3">
      <DateTile date="2026-06-05" relative={false} size="lg" showWeekday />
      <DateTile date="2026-06-05" relative={false} variant="outline" tone="primary" size="lg" showWeekday />
      <DateTile date="2026-06-05" relative={false} variant="soft" tone="success" size="lg" showWeekday />
      <DateTile date="2026-06-29" endDate="2026-07-02" relative={false} variant="soft" tone="info" size="lg" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<DateTile date={event.start} endDate={event.end}${p.variant !== "calendar" ? ` variant="${p.variant}"` : ""}${p.tone !== "danger" ? ` tone="${p.tone}"` : ""}${p.size !== "md" ? ` size="${p.size}"` : ""}${p.showWeekday ? " showWeekday" : ""} />`,
  propsTable: propDocs<DateTileProps>()([
    { name: "date", type: "Date | string", required: true, description: "\"2026-12-14\" is that local day." },
    { name: "endDate", type: "Date | string", description: "Multi-day range end." },
    { name: "locale", type: "string", default: '"en-US"', description: "Month and weekday names." },
    { name: "variant", type: '"calendar" | "outline" | "soft"', default: '"calendar"', description: "Look." },
    { name: "tone", type: "Tone", default: '"danger"', description: "Band color." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "48, 56 or 72 px wide." },
    { name: "showWeekday", type: "boolean", default: "false", description: "Weekday under the day." },
    { name: "relative", type: "boolean", default: "true", description: "Dot on today, dimmed past dates (after mount)." },
  ]),
  a11y: [
    "A <time> element with a machine-readable datetime (a range uses start/end).",
    "Screen readers hear the full date, such as \"Monday, December 14, 2026 (today)\".",
  ],
  reducedMotion: "The today dot does not pulse.",
  examples: [{ title: "Variants", description: "Calendar, outline, soft and a range.", Demo: Variants }],
};
export default item;
