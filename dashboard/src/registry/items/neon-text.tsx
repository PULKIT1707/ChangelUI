import { NeonText, type NeonTextProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { text: string; color: string; intensity: NonNullable<NeonTextProps["intensity"]>; flicker: boolean; duration: number };
const defaults: DemoProps = { text: "Open late", color: "chart-1", intensity: "normal", flicker: true, duration: 1.2 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 40 },
  { type: "select", prop: "color", label: "Color", options: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "primary"] },
  { type: "select", prop: "intensity", label: "Intensity", options: ["soft", "normal", "bright"] },
  { type: "boolean", prop: "flicker", label: "Flicker" },
  { type: "number", prop: "duration", label: "Ignition (s)", min: 0.4, max: 3, step: 0.2 },
];
const tokenOf = (c: string) => `var(--pui-${c})`;
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-xl items-center justify-center rounded-pui-xl border border-pui-border bg-pui-background px-6 py-14">
      <NeonText as="p" color={tokenOf(props.color)} intensity={props.intensity} flicker={props.flicker} duration={props.duration} className="font-display text-6xl font-bold tracking-tight">
        {props.text}
      </NeonText>
    </div>
  );
}
function Mini() {
  return (
    <NeonText trigger="mount" flicker={false} className="text-2xl font-bold">
      Neon
    </NeonText>
  );
}
/** Event hero with two tubes in different colors. */
function EventDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-2 rounded-pui-xl border border-pui-border bg-pui-surface px-6 py-10 text-center">
      <NeonText as="h3" color="var(--pui-chart-2)" className="text-4xl font-bold uppercase tracking-widest">
        Night market
      </NeonText>
      <NeonText as="p" color="var(--pui-chart-4)" intensity="soft" delay={0.6} className="text-lg font-semibold">
        Fri · 8pm till late
      </NeonText>
    </div>
  );
}
/** Status badge that glows steadily, no flicker. */
function StatusDemo() {
  return (
    <div className="flex items-center gap-3 rounded-pui-full border border-pui-border bg-pui-surface px-4 py-2">
      <NeonText color="var(--pui-success)" intensity="soft" flicker={false} className="text-sm font-semibold uppercase tracking-wider">
        On air
      </NeonText>
      <span className="text-sm text-pui-muted-foreground">Live stream running for 42 min</span>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<NeonText as="h1" color="${tokenOf(props.color)}"${props.intensity !== "normal" ? ` intensity="${props.intensity}"` : ""}${props.flicker ? "" : " flicker={false}"}${props.duration !== 1.2 ? ` duration={${props.duration}}` : ""}>\n  ${props.text}\n</NeonText>`,
  propsTable: propDocs<NeonTextProps>()([
    { name: "color", type: "string", default: '"var(--pui-chart-1)"', description: "Tube color; any CSS color or token." },
    { name: "intensity", type: '"soft" | "normal" | "bright"', default: '"normal"', description: "Glow strength." },
    { name: "flicker", type: "boolean", default: "true", description: "Stuttering ignition and an occasional flicker." },
    { name: "flickerEvery", type: "number", default: "5", description: "Seconds between ambient flickers." },
    { name: "duration", type: "number", default: "1.2", description: "Ignition duration in seconds." },
    { name: "delay", type: "number", default: "0", description: "Start delay in seconds." },
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "trigger", type: '"mount" | "inView"', default: '"inView"', description: "When it lights up." },
    { name: "once", type: "boolean", default: "true", description: "Light once, or every time it enters the viewport." },
  ]),
  a11y: ["Real, selectable text; the glow is a text-shadow.", "Flicker is a brief opacity dip every few seconds, well under the three-flashes-per-second limit."],
  reducedMotion: "Lit and steady, with no ignition or flicker.",
  examples: [
    { title: "Event hero", description: "Two tubes, the second lights after a delay.", Demo: EventDemo },
    { title: "Status", description: "Soft and steady for a live badge.", Demo: StatusDemo },
  ],
};
export default item;
