import { ElectricBorder, type ElectricBorderProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { color: string; chaos: number; speed: number; thickness: number; active: boolean };
const defaults: DemoProps = { color: "primary", chaos: 6, speed: 1, thickness: 2, active: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "color", label: "Color", options: ["primary", "chart-2", "chart-4", "warning", "danger", "success"] },
  { type: "number", prop: "chaos", label: "Chaos (px)", min: 0, max: 24, step: 1 },
  { type: "number", prop: "speed", label: "Speed", min: 0.25, max: 4, step: 0.25 },
  { type: "number", prop: "thickness", label: "Thickness (px)", min: 1, max: 6, step: 1 },
  { type: "boolean", prop: "active", label: "Active" },
];
const tokenOf = (c: string) => `var(--pui-${c})`;

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl justify-center py-8">
      <ElectricBorder
        color={tokenOf(props.color)}
        chaos={props.chaos}
        speed={props.speed}
        thickness={props.thickness}
        active={props.active}
        className="w-full max-w-xs rounded-pui-xl"
      >
        <div className="flex flex-col gap-3 rounded-pui-xl bg-pui-surface p-6">
          <span className="w-fit rounded-pui-full bg-pui-primary/15 px-2.5 py-0.5 text-xs font-semibold text-pui-primary">Most popular</span>
          <h3 className="m-0 text-lg font-semibold text-pui-foreground">Pro</h3>
          <p className="m-0 text-4xl font-bold tabular-nums text-pui-foreground">
            $24<span className="text-base font-medium text-pui-muted-foreground">/mo</span>
          </p>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm text-pui-muted-foreground">
            <li>Unlimited projects</li>
            <li>Priority support</li>
            <li>Advanced analytics</li>
          </ul>
          <button type="button" className="mt-2 rounded-pui-md bg-pui-primary px-4 py-2 text-sm font-semibold text-pui-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-pui-ring focus-visible:ring-offset-2">
            Upgrade to Pro
          </button>
        </div>
      </ElectricBorder>
    </div>
  );
}

function Mini() {
  return (
    <ElectricBorder className="rounded-pui-lg" chaos={4}>
      <div className="h-14 w-24 rounded-pui-lg bg-pui-surface" />
    </ElectricBorder>
  );
}

const streams = [
  { id: "a", title: "Launch keynote", meta: "12.4k watching", live: true },
  { id: "b", title: "Design office hours", meta: "Starts 3:00 PM", live: false },
  { id: "c", title: "API deep dive", meta: "Starts 4:30 PM", live: false },
];

/** Only the live session crackles; the rest keep a calm border. */
function LiveDemo() {
  return (
    <ul className="m-0 grid w-full max-w-2xl list-none grid-cols-3 gap-4 p-4">
      {streams.map((s) => (
        <li key={s.id}>
          <ElectricBorder active={s.live} color="var(--pui-danger)" chaos={5} speed={1.5} className="rounded-pui-lg">
            <div className="flex flex-col gap-1 rounded-pui-lg border border-pui-border bg-pui-surface p-4">
              <span className={`text-xs font-semibold ${s.live ? "text-pui-danger" : "text-pui-muted-foreground"}`}>{s.live ? "● LIVE" : "Upcoming"}</span>
              <span className="text-sm font-medium text-pui-foreground">{s.title}</span>
              <span className="text-xs text-pui-muted-foreground">{s.meta}</span>
            </div>
          </ElectricBorder>
        </li>
      ))}
    </ul>
  );
}

/** Selected option gets the arc; arrow through the radio group to move it. */
function SelectDemo() {
  const [pick, setPick] = useState("team");
  const options = [
    { id: "solo", label: "Solo", note: "1 seat" },
    { id: "team", label: "Team", note: "Up to 10 seats" },
    { id: "org", label: "Organization", note: "Unlimited seats" },
  ];
  return (
    <div role="radiogroup" aria-label="Plan size" className="flex w-full max-w-xl gap-3 p-3">
      {options.map((o) => (
        <ElectricBorder key={o.id} active={pick === o.id} chaos={4} speed={0.75} color="var(--pui-chart-2)" className="flex-1 rounded-pui-lg">
          <label className="flex cursor-pointer flex-col gap-0.5 rounded-pui-lg border border-pui-border bg-pui-surface p-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pui-ring">
            <input type="radio" name="plan-size" value={o.id} checked={pick === o.id} onChange={() => setPick(o.id)} className="sr-only" />
            <span className="text-sm font-semibold text-pui-foreground">{o.label}</span>
            <span className="text-xs text-pui-muted-foreground">{o.note}</span>
          </label>
        </ElectricBorder>
      ))}
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ElectricBorder className="rounded-xl"${p.color !== "primary" ? ` color="var(--pui-${p.color})"` : ""}${p.chaos !== 6 ? ` chaos={${p.chaos}}` : ""}${p.speed !== 1 ? ` speed={${p.speed}}` : ""}${p.thickness !== 2 ? ` thickness={${p.thickness}}` : ""}${p.active ? "" : " active={false}"}>\n  <PlanCard />\n</ElectricBorder>`,
  propsTable: propDocs<ElectricBorderProps>()([
    { name: "color", type: "string", default: '"var(--pui-primary)"', description: "Arc color." },
    { name: "chaos", type: "number", default: "6", description: "How far the arc jitters off the edge, in px (0-24)." },
    { name: "speed", type: "number", default: "1", description: "Crackle speed multiplier." },
    { name: "thickness", type: "number", default: "2", description: "Line thickness in px." },
    { name: "active", type: "boolean", default: "true", description: "Show the arc; false keeps the layout with no effect." },
  ]),
  a11y: [
    "All arc and glow layers are aria-hidden and ignore pointer events; the wrapped content keeps its roles and focus.",
    "Pair the arc with a text cue (\"Most popular\", \"LIVE\", a checked radio) so the meaning never relies on the effect alone.",
  ],
  reducedMotion: "The arc is drawn once and stays still.",
  examples: [
    { title: "Live session", description: "Only the stream that is on air crackles.", Demo: LiveDemo },
    { title: "Selected option", description: "The arc follows the checked radio.", Demo: SelectDemo },
  ],
};
export default item;
