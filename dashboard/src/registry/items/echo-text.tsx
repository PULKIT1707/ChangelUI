import { EchoText, type EchoDirection, type EchoTextProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { text: string; layers: number; offset: number; direction: EchoDirection; outline: boolean; spreadOnHover: boolean };
const defaults: DemoProps = { text: "Loud & clear", layers: 4, offset: 6, direction: "down-right", outline: true, spreadOnHover: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 32 },
  { type: "number", prop: "layers", label: "Layers", min: 1, max: 8, step: 1 },
  { type: "number", prop: "offset", label: "Offset (px)", min: 1, max: 20, step: 1 },
  { type: "select", prop: "direction", label: "Direction", options: ["down-right", "down-left", "down", "up", "left", "right"] },
  { type: "boolean", prop: "outline", label: "Outline echoes" },
  { type: "boolean", prop: "spreadOnHover", label: "Spread on hover" },
];
function Preview({ props }: { props: DemoProps }) {
  const { text, ...rest } = props;
  return (
    <EchoText as="h2" {...rest} className="text-center text-6xl font-black uppercase tracking-tight text-pui-foreground sm:text-7xl">
      {text || "Loud & clear"}
    </EchoText>
  );
}
function Mini() {
  return (
    <EchoText aria-hidden="true" layers={3} offset={4} className="text-4xl font-black uppercase text-pui-foreground">
      Echo
    </EchoText>
  );
}
function PosterDemo() {
  return (
    <div className="grid w-full place-items-center rounded-pui-xl bg-pui-primary px-6 py-12">
      <EchoText as="h3" layers={6} offset={5} direction="down" color="var(--pui-primary-foreground)" className="text-5xl font-black uppercase italic text-pui-primary-foreground">
        Live tonight
      </EchoText>
    </div>
  );
}
function LinkDemo() {
  return (
    <a href="#/text/echo-text" className="rounded-pui-md text-pui-foreground no-underline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-pui-ring">
      <EchoText outline={false} layers={3} offset={4} direction="right" color="var(--pui-chart-5)" className="text-4xl font-extrabold">
        Get tickets →
      </EchoText>
    </a>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<EchoText as="h2"${p.layers !== 4 ? ` layers={${p.layers}}` : ""}${p.offset !== 6 ? ` offset={${p.offset}}` : ""}${p.direction !== "down-right" ? ` direction="${p.direction}"` : ""}${p.outline ? "" : " outline={false}"}${p.spreadOnHover ? "" : " spreadOnHover={false}"} className="text-7xl font-black uppercase">\n  ${p.text || "Loud & clear"}\n</EchoText>`,
  propsTable: propDocs<EchoTextProps>()([
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "layers", type: "number", default: "4", description: "Echo copies behind the text (1..8)." },
    { name: "offset", type: "number", default: "6", description: "Distance between echoes in px." },
    { name: "direction", type: '"down" | "up" | "left" | "right" | "down-right" | "down-left"', default: '"down-right"', description: "Where the echoes trail." },
    { name: "outline", type: "boolean", default: "true", description: "Outlined echoes, or solid fading copies." },
    { name: "color", type: "string", default: "currentColor", description: "Echo color." },
    { name: "spreadOnHover", type: "boolean", default: "true", description: "Fan the echoes further on hover and focus." },
    { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "When the entrance starts." },
    { name: "duration", type: "number", default: "0.6", description: "Seconds for the entrance." },
  ]),
  a11y: ["Only the front layer is read; every echo is aria-hidden and unselectable.", "Focus inside (a wrapping link) spreads the echoes the same way hover does."],
  reducedMotion: "Echoes appear in place with no fan-out or hover spread.",
  examples: [
    { title: "Gig poster", description: "Six echoes trailing straight down.", Demo: PosterDemo },
    { title: "Solid echoes in a link", description: "Fading solid copies to the right.", Demo: LinkDemo },
  ],
};
export default item;
