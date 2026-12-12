import { ExtrudeText, type ExtrudeTextProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { text: string; depth: number; angle: number; followPointer: boolean };
const defaults: DemoProps = { text: "LEVEL UP", depth: 8, angle: 135, followPointer: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 24 },
  { type: "number", prop: "depth", label: "Depth (px)", min: 1, max: 24, step: 1 },
  { type: "number", prop: "angle", label: "Resting angle (°)", min: 0, max: 360, step: 15 },
  { type: "boolean", prop: "followPointer", label: "Lean away from pointer" },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-background px-6 py-14 text-center">
      <ExtrudeText
        as="p"
        depth={props.depth}
        angle={props.angle}
        followPointer={props.followPointer}
        className="m-0 font-display text-7xl font-black tracking-tight text-pui-primary"
      >
        {props.text}
      </ExtrudeText>
      <p className="m-0 text-sm text-pui-muted-foreground">Move the pointer around the page.</p>
    </div>
  );
}

function Mini() {
  return (
    <ExtrudeText trigger="mount" depth={4} followPointer={false} className="text-3xl font-black text-pui-primary">
      3D
    </ExtrudeText>
  );
}

/** Year-in-review stat with a deep, warm extrusion. */
function StatDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-1 rounded-pui-xl border border-pui-border bg-pui-surface px-6 py-8 text-center">
      <span className="text-sm font-medium text-pui-muted-foreground">You listened for</span>
      <ExtrudeText as="strong" depth={12} className="text-6xl font-black tabular-nums text-pui-chart-4">
        48,210
      </ExtrudeText>
      <span className="text-sm font-medium text-pui-muted-foreground">minutes this year</span>
    </div>
  );
}

/** Event poster title with a fixed extrusion and a custom side color. */
function PosterDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-2 rounded-pui-xl bg-pui-foreground px-6 py-8">
      <span className="text-xs font-semibold uppercase tracking-[0.25em] text-pui-background/70">Fri 21 Mar · Warehouse 9</span>
      <ExtrudeText as="h3" depth={6} angle={120} followPointer={false} color="var(--pui-primary)" className="m-0 text-5xl font-black leading-none text-pui-background">
        NIGHT SHIFT
      </ExtrudeText>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ExtrudeText as="h1"${p.depth !== 8 ? ` depth={${p.depth}}` : ""}${p.angle !== 135 ? ` angle={${p.angle}}` : ""}${p.followPointer ? "" : " followPointer={false}"}>\n  ${p.text}\n</ExtrudeText>`,
  propsTable: propDocs<ExtrudeTextProps>()([
    { name: "children", type: "ReactNode", description: "The text." },
    { name: "depth", type: "number", default: "8", description: "Extrusion depth in px, 1-24." },
    { name: "color", type: "string", default: "text color blended into the background", description: "Side color of the letters." },
    { name: "angle", type: "number", default: "135", description: "Resting extrusion direction in degrees (0 = right, 90 = down)." },
    { name: "followPointer", type: "boolean", default: "true", description: "Extrude away from the pointer as it moves around the page." },
    { name: "duration", type: "number", default: "0.6", description: "Entrance seconds." },
    { name: "delay", type: "number", default: "0", description: "Entrance delay in seconds." },
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "trigger", type: '"mount" | "inView"', default: '"inView"', description: "When the entrance starts." },
    { name: "once", type: "boolean", default: "true", description: "Enter once, or every time it enters the viewport." },
  ]),
  a11y: ["The depth is a text-shadow, so the text stays one plain string for screen readers and copy-paste.", "Nothing depends on the pointer; it only changes the shadow direction."],
  reducedMotion: "The extrusion stays still at the resting angle and the text appears at once.",
  examples: [
    { title: "Year-in-review stat", description: "A deep extrusion on a big number.", Demo: StatDemo },
    { title: "Event poster", description: "Fixed angle and a brand-colored side on a dark panel.", Demo: PosterDemo },
  ],
};
export default item;
