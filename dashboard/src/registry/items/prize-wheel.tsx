import { PrizeWheel, type PrizeWheelProps, type PrizeWheelSegment } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { duration: number; turns: number; size: number; spinLabel: string };
const defaults: DemoProps = { duration: 4.5, turns: 5, size: 300, spinLabel: "Spin" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "duration", label: "Duration (s)", min: 1, max: 8, step: 0.5 },
  { type: "number", prop: "turns", label: "Turns", min: 1, max: 10, step: 1 },
  { type: "number", prop: "size", label: "Size (px)", min: 200, max: 400, step: 20 },
  { type: "text", prop: "spinLabel", label: "Button", maxLength: 8 },
];

const PROMO: PrizeWheelSegment[] = [
  { label: "10% off", weight: 3 },
  { label: "Free shipping", weight: 3 },
  { label: "15% off", weight: 2 },
  { label: "Gift card", weight: 1 },
  { label: "Free sample", weight: 2 },
  { label: "25% off", weight: 1 },
];

function Preview({ props }: { props: DemoProps }) {
  const [won, setWon] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-2">
      <PrizeWheel
        segments={PROMO}
        duration={props.duration}
        turns={props.turns}
        size={props.size}
        spinLabel={props.spinLabel || undefined}
        onSpinStart={() => setWon(null)}
        onResult={(_, s) => setWon(s.label)}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">
        {won ? `Code ${won.replace(/[^A-Za-z0-9]/g, "").toUpperCase()}-7Q2 copied to your bag.` : "Bigger slices are likelier: the wheel shows the real odds."}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <PrizeWheel segments={PROMO.slice(0, 5)} size={120} spinLabel="Go" />
    </div>
  );
}

/** One spin per visitor, outcome decided by the server and passed as `result`. */
function OneSpinDemo() {
  const [used, setUsed] = useState(false);
  const segments: PrizeWheelSegment[] = [
    { label: "Pro trial", tone: "primary" },
    { label: "2 seats", tone: "info" },
    { label: "Templates", tone: "success" },
    { label: "Swag pack", tone: "warning" },
  ];
  return (
    <div className="flex flex-col items-center gap-3">
      <PrizeWheel
        segments={segments}
        result={0}
        size={240}
        disabled={used}
        onSpinStart={() => setUsed(true)}
        formatResult={(s) => `Unlocked: ${s.label}. It is already on your account.`}
      />
      <button
        type="button"
        onClick={() => setUsed(false)}
        className="h-8 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-3 text-xs font-medium text-pui-foreground hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-pui-ring"
      >
        Reset demo
      </button>
    </div>
  );
}

/** Team standup: who goes first, equal odds, quick spin. */
function StandupDemo() {
  const names = ["Maya", "Jonas", "Priya", "Leo", "Ama", "Kenji", "Sofia", "Omar"];
  return (
    <PrizeWheel
      segments={names.map((label) => ({ label }))}
      size={260}
      duration={2.5}
      turns={3}
      spinLabel="Who?"
      formatResult={(s) => `${s.label} goes first`}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<PrizeWheel\n  segments={[{ label: "10% off", weight: 3 }, { label: "Gift card", weight: 1 }]}\n  onResult={(index, prize) => claim(prize)}${props.duration !== 4.5 ? `\n  duration={${props.duration}}` : ""}${props.turns !== 5 ? `\n  turns={${props.turns}}` : ""}${props.size !== 280 ? `\n  size={${props.size}}` : ""}${props.spinLabel && props.spinLabel !== "Spin" ? `\n  spinLabel="${props.spinLabel}"` : ""}\n/>`,
  propsTable: propDocs<PrizeWheelProps>()([
    { name: "segments", type: "{ label: string; weight?: number; tone?: Tone }[]", required: true, description: "Prizes. Weight sets both the odds and the slice size." },
    { name: "result", type: "number", description: "Index the next spin lands on, for outcomes decided on the server." },
    { name: "onResult", type: "(index: number, segment) => void", description: "Called when a spin settles." },
    { name: "onSpinStart", type: "() => void", description: "Called when a spin starts." },
    { name: "spinLabel", type: "string", default: '"Spin"', description: "Center button text." },
    { name: "formatResult", type: "(segment) => string", description: "Live-region announcement; default \"You won: <label>\"." },
    { name: "duration", type: "number", default: "4.5", description: "Seconds a spin takes." },
    { name: "turns", type: "number", default: "5", description: "Full turns before settling." },
    { name: "size", type: "number", default: "280", description: "Diameter in px (shrinks to fit narrow containers)." },
    { name: "disabled", type: "boolean", default: "false", description: "Disable the spin button, for example after the one allowed spin." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Spin (on the center button)" }],
  a11y: [
    "The wheel is an img whose name lists every prize, so the odds are not visual-only.",
    "The spin button is disabled while spinning, and the result is announced in a status region.",
    "Losing slices dim after a spin so the winner stands out without relying on color.",
  ],
  reducedMotion: "The wheel turns straight to the result with no spin, and the result is announced at once.",
  examples: [
    { title: "One spin", description: "Server-chosen outcome, the button disables after use.", Demo: OneSpinDemo },
    { title: "Standup picker", description: "Equal odds and a short spin to pick who goes first.", Demo: StandupDemo },
  ],
};

export default item;
