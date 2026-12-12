import { StretchText, type StretchTextProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { text: string; stretch: number; stretchOnHover: boolean; rise: boolean; maxSize: number };
const defaults: DemoProps = { text: "SUMMER SALE", stretch: 1.45, stretchOnHover: true, rise: true, maxSize: 320 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 40 },
  { type: "number", prop: "stretch", label: "Hover stretch", min: 1, max: 2.5, step: 0.05 },
  { type: "boolean", prop: "stretchOnHover", label: "Stretch on hover" },
  { type: "boolean", prop: "rise", label: "Rise on entrance" },
  { type: "number", prop: "maxSize", label: "Max size (px)", min: 40, max: 400, step: 10 },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-3xl px-2">
      <StretchText stretch={props.stretch} stretchOnHover={props.stretchOnHover} rise={props.rise} maxSize={props.maxSize} className="text-pui-foreground">
        {props.text || "Stretch"}
      </StretchText>
      <p className="m-0 mt-3 text-sm text-pui-muted-foreground">Resize the window: the line always fills the width. Move the pointer across the letters.</p>
    </div>
  );
}
function Mini() {
  return (
    <div className="w-40">
      <StretchText trigger="mount" stretchOnHover={false} className="text-pui-foreground">
        STRETCH
      </StretchText>
    </div>
  );
}
function PosterDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-1 rounded-pui-xl bg-pui-foreground p-6 text-pui-background">
      <StretchText as="p">NIGHT</StretchText>
      <StretchText as="p" delay={0.2} className="text-pui-primary">
        MARKET
      </StretchText>
      <StretchText as="p" delay={0.4} className="font-semibold">
        FRI 21:00 · PIER 4
      </StretchText>
    </div>
  );
}
function NarrowDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-3 gap-3">
      {["Plan", "Build", "Ship"].map((w) => (
        <div key={w} className="rounded-pui-lg border border-pui-border bg-pui-surface p-3">
          <StretchText as="p" className="text-pui-foreground">
            {w}
          </StretchText>
        </div>
      ))}
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ text, ...props }) =>
    toJsx<Record<string, unknown>>("StretchText", props, { stretch: 1.45, stretchOnHover: true, rise: true, maxSize: 320 }, text, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<StretchTextProps>()([
    { name: "children", type: "string", description: "The headline (plain text)." },
    { name: "as", type: "TextTag", default: '"p"', description: "Rendered tag." },
    { name: "minSize", type: "number", default: "16", description: "Smallest font size in px when fitting." },
    { name: "maxSize", type: "number", default: "320", description: "Largest font size in px when fitting." },
    { name: "initialSize", type: "number", default: "64", description: "Font size before the first measurement (server render)." },
    { name: "stretchOnHover", type: "boolean", default: "true", description: "Letters near the pointer grow taller." },
    { name: "stretch", type: "number", default: "1.45", description: "Height of the letter under the pointer (1 to 2.5)." },
    { name: "rise", type: "boolean", default: "true", description: "Letters rise from the baseline on entrance." },
    { name: "stagger", type: "number", default: "0.03", description: "Seconds between letters on entrance." },
    { name: "delay", type: "number", default: "0", description: "Start delay in seconds." },
    { name: "trigger", type: '"mount" | "inView"', default: '"inView"', description: "When the entrance starts." },
  ]),
  a11y: ["The element is labelled with the plain text; the per-letter spans are aria-hidden, so it reads as one word, not letters.", "The hover stretch is decoration only and is skipped for touch."],
  reducedMotion: "The text fits the width at once with no rise and no hover stretch.",
  examples: [
    { title: "Poster stack", description: "Every line fills the same width, whatever its length.", Demo: PosterDemo },
    { title: "Narrow cards", description: "Each card fits its own word.", Demo: NarrowDemo },
  ],
};
export default item;
