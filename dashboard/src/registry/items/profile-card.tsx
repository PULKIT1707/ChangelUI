import { ProfileCard, type ProfileCardProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  status: "online" | "away" | "busy" | "offline";
  timeZone: "Asia/Tokyo" | "Europe/Lisbon" | "America/New_York" | "Australia/Sydney";
  cover: "gradient" | "none";
  showStats: boolean;
  loading: boolean;
};

const defaults: DemoProps = { status: "online", timeZone: "Europe/Lisbon", cover: "gradient", showStats: true, loading: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "status", label: "Status", options: ["online", "away", "busy", "offline"] },
  { type: "select", prop: "timeZone", label: "Time zone", options: ["Asia/Tokyo", "Europe/Lisbon", "America/New_York", "Australia/Sydney"] },
  { type: "select", prop: "cover", label: "Cover", options: ["gradient", "none"] },
  { type: "boolean", prop: "showStats", label: "Stats" },
  { type: "boolean", prop: "loading", label: "Loading" },
];

const btn =
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-pui-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-pui-ring";

function Actions() {
  return (
    <>
      <button type="button" className={`${btn} bg-pui-primary text-pui-primary-foreground hover:bg-pui-primary/90`}>
        Message
      </button>
      <button type="button" className={`${btn} border border-pui-border bg-pui-surface text-pui-foreground hover:bg-pui-muted`}>
        View profile
      </button>
    </>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <ProfileCard
      name="Inês Duarte"
      subtitle="Product designer · Growth"
      status={props.status}
      statusText={props.status === "busy" ? "In a workshop until 4pm" : undefined}
      location="Lisbon, Portugal"
      timeZone={props.timeZone}
      cover={props.cover}
      loading={props.loading}
      stats={
        props.showStats
          ? [
              { label: "Projects", value: 14 },
              { label: "Reviews", value: 86 },
              { label: "Team", value: "Growth" },
            ]
          : undefined
      }
      actions={<Actions />}
    />
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none scale-90">
      <ProfileCard name="Kenji Mori" subtitle="Staff engineer" status="online" stats={[{ label: "PRs", value: 212 }, { label: "Teams", value: 3 }]} />
    </div>
  );
}

function TeamRow() {
  return (
    <div className="flex flex-wrap gap-4">
      <ProfileCard name="Kenji Mori" subtitle="Staff engineer" status="away" timeZone="Asia/Tokyo" location="Tokyo" cover="none" className="max-w-64" />
      <ProfileCard name="Ruth Okafor" subtitle="Support lead" status="online" timeZone="America/New_York" location="New York" cover="none" className="max-w-64" />
    </div>
  );
}

function LoadingState() {
  return <ProfileCard loading />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ProfileCard\n  name="Inês Duarte"\n  subtitle="Product designer · Growth"\n  status="${p.status}"\n  location="Lisbon, Portugal"\n  timeZone="${p.timeZone}"${p.cover !== "gradient" ? `\n  cover="${p.cover}"` : ""}${p.loading ? "\n  loading" : ""}${p.showStats ? '\n  stats={[{ label: "Projects", value: 14 }, { label: "Reviews", value: 86 }]}' : ""}\n  actions={<><Button>Message</Button><Button variant="outline">View profile</Button></>}\n/>`,
  propsTable: propDocs<ProfileCardProps>()([
    { name: "name", type: "string", description: "Heading and avatar initials." },
    { name: "subtitle", type: "ReactNode", description: "Role, handle or short bio." },
    { name: "avatarSrc", type: "string", description: "Photo; falls back to initials." },
    { name: "status", type: '"online" | "away" | "busy" | "offline"', description: "Presence dot." },
    { name: "statusText", type: "string", description: "Custom status line." },
    { name: "location", type: "string", description: "City or office." },
    { name: "timeZone", type: "string", description: "IANA zone: local time and offset from yours." },
    { name: "stats", type: "{ label, value }[]", description: "Small figures in a row." },
    { name: "actions", type: "ReactNode", description: "Buttons; they share the width." },
    { name: "cover", type: '"gradient" | "none" | string', default: '"gradient"', description: "Cover band or any CSS background." },
    { name: "loading", type: "boolean", default: "false", description: "Same-shape skeleton, aria-busy." },
    { name: "locale", type: "string", default: '"en-US"', description: "Local time format." },
  ]),
  a11y: [
    "An <article> named by the person's name; stats are a description list.",
    "Local time renders after hydration, so server and client markup match.",
    "While loading, the card is aria-busy with the name \"Loading profile\".",
  ],
  reducedMotion: "The avatar appears without the pop.",
  examples: [
    { title: "Across time zones", description: "Local time and how far ahead or behind you they are.", Demo: TeamRow, wide: true },
    { title: "Loading", description: "Skeleton with the same layout.", Demo: LoadingState },
  ],
};

export default item;
