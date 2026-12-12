import { LanyardBadge, type LanyardBadgeProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { name: string; role: string; strapText: string; strapLength: number; dropIn: boolean; maxAngle: number };
const defaults: DemoProps = { name: "Maya Okafor", role: "Speaker", strapText: "Craft Conf 26", strapLength: 120, dropIn: true, maxAngle: 55 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "name", label: "Name", maxLength: 24 },
  { type: "text", prop: "role", label: "Role", maxLength: 16 },
  { type: "text", prop: "strapText", label: "Strap text", maxLength: 20 },
  { type: "number", prop: "strapLength", label: "Strap (px)", min: 40, max: 200, step: 10 },
  { type: "number", prop: "maxAngle", label: "Max angle", min: 10, max: 80, step: 5 },
  { type: "boolean", prop: "dropIn", label: "Drop in" },
];

function Card({ name, job, accent = "bg-pui-primary text-pui-primary-foreground", code = "A-0142" }: { name: string; job: string; accent?: string; code?: string }) {
  return (
    <div className="flex flex-col">
      <div className={`flex h-20 items-end px-4 pb-2 ${accent}`}>
        <span className="text-[10px] font-bold tracking-[0.25em] uppercase">Nov 18–19 · Lisbon</span>
      </div>
      <div className="flex flex-col gap-1 px-4 pt-3 pb-4">
        <span className="text-lg leading-tight font-semibold">{name}</span>
        <span className="text-sm text-pui-muted-foreground">{job}</span>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-mono text-xs text-pui-muted-foreground">{code}</span>
          <span aria-hidden="true" className="grid size-10 grid-cols-4 gap-px rounded-pui-sm bg-pui-border p-0.5">
            {Array.from({ length: 16 }, (_, i) => (
              <span key={i} className={(i * 7) % 3 === 0 ? "bg-pui-foreground" : "bg-pui-surface"} />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <LanyardBadge
        key={`${props.dropIn}-${props.strapLength}`}
        label={`${props.name || "Guest"}, ${props.role || "Attendee"}`}
        strapText={props.strapText || undefined}
        strapLength={props.strapLength}
        dropIn={props.dropIn}
        maxAngle={props.maxAngle}
      >
        <Card name={props.name || "Guest"} job={props.role || "Attendee"} />
      </LanyardBadge>
      <p className="m-0 text-xs text-pui-muted-foreground">Drag the badge, or focus it and press the arrow keys.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none origin-top scale-50">
      <LanyardBadge strapLength={50} dropIn={false}>
        <Card name="Maya Okafor" job="Speaker" />
      </LanyardBadge>
    </div>
  );
}

/** Registration confirmation: the ticket arrives as a badge. */
function ConfirmationDemo() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-8 rounded-pui-xl border border-pui-border bg-pui-background p-6">
      <div className="flex max-w-56 flex-col gap-2 pt-8">
        <p className="m-0 text-xs font-semibold tracking-widest text-pui-success-text uppercase">You are in</p>
        <p className="m-0 text-xl font-semibold text-pui-foreground">See you in Lisbon, Jonas.</p>
        <p className="m-0 text-sm text-pui-muted-foreground">Show this badge at the door. It is also in your wallet.</p>
      </div>
      <LanyardBadge label="Jonas Berg, attendee badge" strapText="Craft Conf" strapLength={90} strapClassName="bg-pui-success text-pui-success-foreground">
        <Card name="Jonas Berg" job="Attendee" accent="bg-pui-success text-pui-success-foreground" code="B-2210" />
      </LanyardBadge>
    </div>
  );
}

/** Team page: several staff badges hanging side by side. */
function TeamDemo() {
  const people = [
    ["Priya Nair", "Organizer", "bg-pui-info text-pui-info-foreground"],
    ["Leo Duarte", "Volunteer", "bg-pui-warning text-pui-warning-foreground"],
  ] as const;
  return (
    <div className="flex flex-wrap justify-center gap-6">
      {people.map(([name, role, accent]) => (
        <LanyardBadge key={name} label={`${name}, ${role}`} strapLength={60} strapClassName={accent} dropIn={false}>
          <Card name={name} job={role} accent={accent} code="STAFF" />
        </LanyardBadge>
      ))}
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<LanyardBadge label="${props.name}, ${props.role}"${props.strapText ? ` strapText="${props.strapText}"` : ""}${props.strapLength !== 140 ? ` strapLength={${props.strapLength}}` : ""}${props.dropIn ? "" : " dropIn={false}"}>\n  <BadgeCard />\n</LanyardBadge>`,
  propsTable: propDocs<LanyardBadgeProps>()([
    { name: "label", type: "string", default: '"Badge"', description: "Accessible name of the badge card." },
    { name: "strapLength", type: "number", default: "140", description: "Strap length in px." },
    { name: "strapText", type: "string", description: "Text printed down the strap, repeated." },
    { name: "strapClassName", type: "string", description: "Strap color or texture; primary by default." },
    { name: "cardClassName", type: "string", description: "Class for the card." },
    { name: "dropIn", type: "boolean", default: "true", description: "Drop in from above on first view." },
    { name: "maxAngle", type: "number", default: "55", description: "Largest swing in degrees." },
  ]),
  keyboard: [{ keys: "← / →", action: "Nudge the badge so it swings" }],
  a11y: [
    "The card is a focusable group with its own name; the strap and clip are decorative.",
    "Dragging is optional decoration: nothing is hidden behind it.",
  ],
  reducedMotion: "The badge hangs still: no drop, swing or glare.",
  examples: [
    { title: "Confirmation", description: "A registration page where the ticket arrives as a badge.", Demo: ConfirmationDemo },
    { title: "Team", description: "Staff badges side by side with short straps.", Demo: TeamDemo },
  ],
};

export default item;
