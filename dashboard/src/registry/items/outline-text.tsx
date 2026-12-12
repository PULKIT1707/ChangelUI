import { OutlineText, type OutlineTextProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { text: string; radius: number; strokeWidth: number; filled: boolean };
const defaults: DemoProps = { text: "Make it yours", radius: 140, strokeWidth: 1.5, filled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 40 },
  { type: "number", prop: "radius", label: "Spotlight radius (px)", min: 40, max: 320, step: 10 },
  { type: "number", prop: "strokeWidth", label: "Outline (px)", min: 0.5, max: 4, step: 0.5 },
  { type: "boolean", prop: "filled", label: "Filled" },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <OutlineText
      as="h2"
      radius={props.radius}
      strokeWidth={props.strokeWidth}
      filled={props.filled}
      className="text-center text-6xl font-black tracking-tight text-pui-foreground sm:text-8xl"
    >
      {props.text || "Make it yours"}
    </OutlineText>
  );
}
function Mini() {
  return (
    <OutlineText aria-hidden="true" filled className="text-4xl font-black tracking-tight text-pui-foreground">
      Outline
    </OutlineText>
  );
}
/** A hero headline with a warm custom fill and a supporting line. */
function HeroDemo() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <OutlineText
        as="h3"
        radius={180}
        fill="linear-gradient(90deg,var(--pui-chart-3),var(--pui-chart-4),var(--pui-chart-6))"
        className="text-5xl font-black tracking-tight text-pui-muted-foreground sm:text-7xl"
      >
        Summer drop
      </OutlineText>
      <p className="m-0 text-sm text-pui-muted-foreground">Move the pointer across the headline.</p>
    </div>
  );
}
/** A link wrapped in outline type: keyboard focus fills it completely. */
function LinkDemo() {
  return (
    <a href="#/text/outline-text" className="rounded-pui-md no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pui-ring">
      <OutlineText strokeWidth={1} className="text-4xl font-extrabold text-pui-foreground">
        Read the story →
      </OutlineText>
    </a>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<OutlineText as="h2"${props.radius !== 140 ? ` radius={${props.radius}}` : ""}${props.strokeWidth !== 1.5 ? ` strokeWidth={${props.strokeWidth}}` : ""}${props.filled ? " filled" : ""} className="text-8xl font-black">\n  ${props.text || "Make it yours"}\n</OutlineText>`,
  propsTable: propDocs<OutlineTextProps>()([
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "radius", type: "number", default: "140", description: "Radius of the pointer spotlight in px." },
    { name: "strokeWidth", type: "number", default: "1.5", description: "Outline width in px; the outline uses the current text color." },
    { name: "fill", type: "string", default: "theme gradient", description: "CSS background painted inside the letters under the spotlight." },
    { name: "filled", type: "boolean", default: "false", description: "Show the fill everywhere, with no spotlight." },
    { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "When the entrance fade starts." },
    { name: "duration", type: "number", default: "0.5", description: "Seconds for the entrance fade." },
  ]),
  a11y: [
    "The outlined layer is the real, selectable text; the gradient copy on top is aria-hidden.",
    "Keyboard focus inside the text (for example a wrapping link) reveals the fill completely.",
  ],
  reducedMotion: "The text is filled from the start with no spotlight or entrance fade.",
  examples: [
    { title: "Hero headline", description: "Custom warm fill on muted outline type.", Demo: HeroDemo },
    { title: "Inside a link", description: "Focus fills the whole phrase.", Demo: LinkDemo },
  ],
};
export default item;
