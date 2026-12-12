import { MeetingCard, type MeetingCardProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  phase: "in 4 min" | "live" | "in 2 hours" | "ended";
  joinWindow: number;
  showAttendees: boolean;
  link: boolean;
};

const defaults: DemoProps = { phase: "in 4 min", joinWindow: 10, showAttendees: true, link: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "phase", label: "Starts", options: ["in 4 min", "live", "in 2 hours", "ended"] },
  { type: "number", prop: "joinWindow", label: "Join window (min)", min: 0, max: 30, step: 1 },
  { type: "boolean", prop: "showAttendees", label: "Attendees" },
  { type: "boolean", prop: "link", label: "Join is a link" },
];

const MIN = 60_000;
const offsets: Record<DemoProps["phase"], number> = { "in 4 min": 4, live: -12, "in 2 hours": 120, ended: -90 };
const guests = ["Maya Lin", "Omar Haddad", "Sofia Rossi", "Jun Park", "Lena Vogel", "Theo Martin"].map((name) => ({ name }));

function useAnchor() {
  const [anchor] = useState(() => Math.floor(Date.now() / MIN) * MIN);
  return anchor;
}

function Preview({ props }: { props: DemoProps }) {
  const anchor = useAnchor();
  const [joined, setJoined] = useState(false);
  const start = anchor + offsets[props.phase] * MIN;
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <MeetingCard
        title="Design review: checkout v2"
        start={start}
        end={start + 45 * MIN}
        location="Video call · Room 4B"
        attendees={props.showAttendees ? guests : undefined}
        joinWindow={props.joinWindow}
        joinUrl={props.link ? "#join" : undefined}
        onJoin={() => setJoined(true)}
      />
      {joined ? <p className="text-xs text-pui-muted-foreground">Joining the call…</p> : null}
    </div>
  );
}

function Mini() {
  const anchor = useAnchor();
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <MeetingCard title="Weekly sync" start={anchor - 10 * MIN} end={anchor + 20 * MIN} attendees={guests.slice(0, 3)} onJoin={() => {}} />
    </div>
  );
}

function Agenda() {
  const anchor = useAnchor();
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <MeetingCard title="Standup" start={anchor - 60 * MIN} end={anchor - 45 * MIN} location="Huddle" onJoin={() => {}} />
      <MeetingCard title="1:1 with Ruth" start={anchor - 5 * MIN} end={anchor + 25 * MIN} location="Video call" attendees={guests.slice(0, 2)} onJoin={() => {}} />
      <MeetingCard title="Roadmap planning" start={anchor + 180 * MIN} end={anchor + 240 * MIN} location="Room 2A" attendees={guests} onJoin={() => {}} />
    </div>
  );
}

function OtherZone() {
  const anchor = useAnchor();
  return (
    <MeetingCard
      title="Partner call (Tokyo)"
      start={anchor + 8 * MIN}
      end={anchor + 38 * MIN}
      timeZone="Asia/Tokyo"
      location="Times shown in Tokyo time"
      onJoin={() => {}}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<MeetingCard\n  title="Design review: checkout v2"\n  start="2026-12-14T15:00:00Z"\n  end="2026-12-14T15:45:00Z"\n  location="Video call · Room 4B"${p.showAttendees ? "\n  attendees={guests}" : ""}${p.joinWindow !== 10 ? `\n  joinWindow={${p.joinWindow}}` : ""}${p.link ? '\n  joinUrl="https://meet.example.com/abc"' : "\n  onJoin={joinCall}"}\n/>`,
  propsTable: propDocs<MeetingCardProps>()([
    { name: "title", type: "ReactNode", required: true, description: "Meeting name; names the card." },
    { name: "start", type: "Date | number | string", required: true, description: "Epoch ms, Date or ISO with offset." },
    { name: "end", type: "Date | number | string", required: true, description: "Same formats as start." },
    { name: "location", type: "ReactNode", description: "Room, address or app." },
    { name: "attendees", type: "{ name, src? }[]", description: "Avatar stack and guest count." },
    { name: "joinUrl", type: "string", description: "Join opens this link in a new tab." },
    { name: "onJoin", type: "() => void", description: "Join pressed." },
    { name: "joinWindow", type: "number", default: "10", description: "Minutes before start when Join turns primary." },
    { name: "joinLabel", type: "string", default: '"Join"', description: "Button text." },
    { name: "timeZone", type: "string", description: "IANA zone for the times. Default: the viewer's." },
    { name: "locale", type: "string", default: '"en-US"', description: "Time format." },
  ]),
  a11y: [
    "An <article> named by the title; the time range is a <time> element.",
    "While live, a progressbar named \"Meeting progress\" shows how far along it is.",
    "Times and the status line render after hydration, so server markup never disagrees with the viewer's clock.",
  ],
  reducedMotion: "The live dot does not pulse and the progress bar does not animate.",
  examples: [
    { title: "Today's agenda", description: "Ended, live and later meetings together.", Demo: Agenda, wide: true },
    { title: "Another time zone", description: "timeZone=\"Asia/Tokyo\".", Demo: OtherZone },
  ],
};

export default item;
