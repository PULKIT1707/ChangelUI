import { type CalendarEvent, EventCalendar, type EventCalendarProps } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { maxPerDay: number; locale: string; weekStartsOn: string };
const defaults: DemoProps = { maxPerDay: 3, locale: "en-US", weekStartsOn: "auto" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "maxPerDay", label: "Chips per day", min: 1, max: 5, step: 1 },
  { type: "select", prop: "locale", label: "Locale", options: ["en-US", "en-GB", "de-DE", "fr-FR", "ja-JP"] },
  { type: "select", prop: "weekStartsOn", label: "Week starts", options: ["auto", "0", "1", "6"] },
];

const team: CalendarEvent[] = [
  { id: "1", title: "Q2 planning offsite", date: "2026-03-02", end: "2026-03-04", tone: "info" },
  { id: "2", title: "Standup", date: "2026-03-09", time: "09:30" },
  { id: "3", title: "Design review", date: "2026-03-09", time: "11:00", tone: "warning" },
  { id: "4", title: "1:1 with Mara", date: "2026-03-09", time: "14:00", tone: "success" },
  { id: "5", title: "Customer call", date: "2026-03-09", time: "16:30", tone: "danger" },
  { id: "6", title: "Launch: Billing v2", date: "2026-03-12", tone: "success" },
  { id: "7", title: "Interview", date: "2026-03-13", time: "10:00" },
  { id: "8", title: "Spring break", date: "2026-03-20", end: "2026-03-24", tone: "warning" },
  { id: "9", title: "Sprint demo", date: "2026-03-26", time: "15:00" },
  { id: "10", title: "Board deck due", date: "2026-03-31", tone: "danger" },
  { id: "11", title: "Retro", date: "2026-03-27", time: "11:00", tone: "info" },
];

function Preview({ props }: { props: DemoProps }) {
  const [picked, setPicked] = React.useState<string>("Pick an event or a day");
  return (
    <div className="flex w-full max-w-4xl flex-col gap-2">
      <EventCalendar
        events={team}
        defaultMonth="2026-03"
        today="2026-03-11"
        maxPerDay={props.maxPerDay}
        locale={props.locale}
        weekStartsOn={props.weekStartsOn === "auto" ? undefined : (Number(props.weekStartsOn) as 0 | 1 | 6)}
        onEventClick={(e) => setPicked(`${e.title}${e.time ? ` at ${e.time}` : ""}`)}
        onDayClick={(d) => setPicked(`New event on ${d}`)}
      />
      <p aria-live="polite" className="m-0 text-sm text-pui-muted-foreground">
        {picked}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72 origin-top scale-[0.8]">
      <EventCalendar events={team.slice(0, 6)} defaultMonth="2026-03" today="2026-03-11" maxPerDay={2} />
    </div>
  );
}

/** Content calendar with a create-on-click flow. */
function ContentDemo() {
  const [events, setEvents] = React.useState<CalendarEvent[]>([
    { id: "a", title: "Blog: pricing update", date: "2026-05-05", tone: "info" },
    { id: "b", title: "Newsletter", date: "2026-05-07", time: "08:00" },
    { id: "c", title: "Webinar", date: "2026-05-14", time: "17:00", tone: "success" },
  ]);
  return (
    <EventCalendar
      label="Content calendar"
      events={events}
      defaultMonth="2026-05"
      maxPerDay={2}
      weekStartsOn={1}
      onDayClick={(date) => setEvents((list) => [...list, { id: `${date}-${list.length}`, title: "Draft post", date, tone: "warning" }])}
    />
  );
}

/** On-call rotation: week-long blocks span the grid. */
function RotationDemo() {
  return (
    <EventCalendar
      label="On-call rotation"
      locale="en-GB"
      defaultMonth="2026-06"
      events={[
        { id: "r1", title: "On call: Priya", date: "2026-06-01", end: "2026-06-07", tone: "info" },
        { id: "r2", title: "On call: Tom", date: "2026-06-08", end: "2026-06-14", tone: "success" },
        { id: "r3", title: "On call: Lee", date: "2026-06-15", end: "2026-06-21", tone: "warning" },
        { id: "r4", title: "On call: Sam", date: "2026-06-22", end: "2026-06-28", tone: "danger" },
        { id: "r5", title: "Handover", date: "2026-06-15", time: "10:00" },
      ]}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<EventCalendar\n  events={events}\n  defaultMonth="2026-03"${props.maxPerDay !== 3 ? `\n  maxPerDay={${props.maxPerDay}}` : ""}${props.locale !== "en-US" ? `\n  locale="${props.locale}"` : ""}${props.weekStartsOn !== "auto" ? `\n  weekStartsOn={${props.weekStartsOn}}` : ""}\n  onEventClick={(event) => openEvent(event.id)}\n  onDayClick={(date) => createEvent(date)}\n/>`,
  propsTable: propDocs<EventCalendarProps>()([
    { name: "events", type: "CalendarEvent[]", required: true, description: "{ id, title, date, end?, time?, tone? } with ISO dates." },
    { name: "month", type: "string", description: 'Visible month "YYYY-MM" (controlled).' },
    { name: "defaultMonth", type: "string", description: "Initial month when uncontrolled." },
    { name: "onMonthChange", type: "(month: string) => void", description: "Called when the month changes." },
    { name: "onEventClick", type: "(event: CalendarEvent) => void", description: "Called when a chip is activated." },
    { name: "onDayClick", type: "(date: string) => void", description: "Called on Enter or a click on empty day space." },
    { name: "maxPerDay", type: "number", default: "3", description: 'Chips per day before "+N more".' },
    { name: "locale", type: "string", default: '"en-US"', description: "Locale for month and weekday names." },
    { name: "weekStartsOn", type: "0-6", description: "First weekday; default from the locale." },
    { name: "today", type: "string", description: "ISO today; default the client date after mount." },
    { name: "label", type: "string", default: '"Calendar"', description: "Accessible name of the grid." },
  ]),
  keyboard: [
    { keys: "Arrow keys", action: "Move between days (crosses months)" },
    { keys: "Home / End", action: "First or last day of the week" },
    { keys: "PageUp / PageDown", action: "Previous or next month" },
    { keys: "Enter / Space", action: "onDayClick for the focused day" },
    { keys: "Escape", action: "Close the open day" },
  ],
  a11y: [
    "A grid with one tab stop: arrow keys move a roving focus and each day announces its date and event count.",
    "Today carries aria-current=date; the month title is a polite live region.",
    '"+N more" is a disclosure button that opens the full day as a labelled dialog and focuses its close button.',
  ],
  reducedMotion: "Months and the day panel swap instantly instead of sliding and scaling.",
  examples: [
    { title: "Content calendar", description: "Click a day to add a draft. Week starts Monday.", Demo: ContentDemo, wide: true },
    { title: "On-call rotation", description: "Week-long blocks run across cells.", Demo: RotationDemo, wide: true },
  ],
};

export default item;
