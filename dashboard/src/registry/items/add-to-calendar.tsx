import { AddToCalendar, type AddToCalendarProps, type AddToCalendarEvent, type CalendarProvider } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { variant: NonNullable<AddToCalendarProps["variant"]>; label: string; allDay: boolean; office365: boolean };
const defaults: DemoProps = { variant: "outline", label: "Add to calendar", allDay: false, office365: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["outline", "solid"] },
  { type: "text", prop: "label", label: "Label", maxLength: 30 },
  { type: "boolean", prop: "allDay", label: "All-day event" },
  { type: "boolean", prop: "office365", label: "Microsoft 365 entry" },
];
/** Next Tuesday at 17:00 local time, so the demo never shows a past date. */
function nextTuesday(hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + ((9 - d.getDay()) % 7 || 7));
  d.setHours(hour, 0, 0, 0);
  return d;
}
function Preview({ props }: { props: DemoProps }) {
  const [start] = useState(() => nextTuesday(17));
  const [last, setLast] = useState<CalendarProvider | null>(null);
  const event: AddToCalendarEvent = {
    title: "Design systems meetup: motion in product UI",
    start,
    end: new Date(start.getTime() + 90 * 60_000),
    allDay: props.allDay,
    location: "Hall B, 500 Market St",
    description: "Talks on motion tokens and reduced-motion fallbacks, then demos.",
    url: "https://example.com/events/motion-meetup",
  };
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-pui-primary-text">Meetup</p>
        <h3 className="mt-1 text-lg font-semibold text-pui-foreground">{event.title}</h3>
        <p className="mt-1 text-sm text-pui-muted-foreground">{event.location}</p>
      </div>
      <div className="flex items-center gap-3">
        <AddToCalendar
          event={event}
          variant={props.variant}
          label={props.label}
          providers={props.office365 ? ["google", "outlook", "office365", "apple", "ics"] : undefined}
          onSelect={setLast}
        />
        <span className="text-xs text-pui-muted-foreground" aria-live="polite">
          {last ? `Last choice: ${last}` : "Pick a calendar"}
        </span>
      </div>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <AddToCalendar event={{ title: "Launch", start: "2026-12-09T15:00:00Z" }} />
    </div>
  );
}
/** A webinar confirmation with only Google and the .ics file. */
function ConfirmationDemo() {
  const [start] = useState(() => nextTuesday(10));
  return (
    <div className="flex flex-col items-start gap-3 rounded-pui-lg border border-pui-border p-4">
      <p className="text-sm text-pui-foreground">You're registered for the onboarding webinar.</p>
      <AddToCalendar variant="solid" label="Save the date" providers={["google", "ics"]} event={{ title: "Onboarding webinar", start, end: new Date(start.getTime() + 45 * 60_000), url: "https://example.com/webinar" }} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<AddToCalendar\n  event={{\n    title: "Design systems meetup",\n    start: "2026-12-09T17:00:00-08:00",\n    end: "2026-12-09T18:30:00-08:00",${props.allDay ? "\n    allDay: true," : ""}\n    location: "Hall B, 500 Market St",\n  }}${props.variant === "solid" ? '\n  variant="solid"' : ""}${props.label !== "Add to calendar" ? `\n  label=${JSON.stringify(props.label)}` : ""}${props.office365 ? '\n  providers={["google", "outlook", "office365", "apple", "ics"]}' : ""}\n/>`,
  propsTable: propDocs<AddToCalendarProps>()([
    { name: "event", type: "AddToCalendarEvent", required: true, description: "{ title, start, end?, allDay?, location?, description?, url? }; dates as Date or ISO string." },
    { name: "providers", type: "CalendarProvider[]", default: '["google", "outlook", "apple", "ics"]', description: "Menu entries in order; office365 is also available." },
    { name: "label", type: "string", default: '"Add to calendar"', description: "Trigger text and menu name." },
    { name: "filename", type: "string", default: "event title", description: "Base name of the downloaded .ics file." },
    { name: "onSelect", type: "(provider) => void", description: "Fires before the link opens or the file downloads." },
    { name: "variant", type: '"outline" | "solid"', default: '"outline"', description: "Trigger style." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables the trigger." },
  ]),
  keyboard: [
    { keys: "Enter / Space / ↓", action: "Open the menu and focus the first entry" },
    { keys: "↑ / ↓ / Home / End", action: "Move between entries" },
    { keys: "Esc", action: "Close and return focus to the trigger" },
  ],
  a11y: [
    "The trigger exposes aria-haspopup=menu and aria-expanded; entries are menuitems with roving focus.",
    "Links say they open in a new tab; a status region confirms the download.",
    "Dates are formatted only when the menu opens, so server and client markup match.",
  ],
  reducedMotion: "The menu and the check icon appear without the spring.",
  examples: [{ title: "Registration confirmation", description: "Solid trigger with two providers.", Demo: ConfirmationDemo }],
};
export default item;
