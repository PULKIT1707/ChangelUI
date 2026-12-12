import { SlicedText, type SlicedTextProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { text: string; split: number; shift: number; angle: number; open: boolean; entrance: boolean };
const defaults: DemoProps = { text: "Cut through", split: 52, shift: 14, angle: 0, open: false, entrance: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 28 },
  { type: "number", prop: "split", label: "Cut position (%)", min: 20, max: 80, step: 1 },
  { type: "number", prop: "shift", label: "Shift (px)", min: 0, max: 60, step: 1 },
  { type: "number", prop: "angle", label: "Cut angle", min: -12, max: 12, step: 1 },
  { type: "boolean", prop: "open", label: "Keep open" },
  { type: "boolean", prop: "entrance", label: "Entrance" },
];
function Preview({ props }: { props: DemoProps }) {
  const { text, ...rest } = props;
  return (
    <SlicedText as="h2" {...rest} className="text-6xl font-black uppercase tracking-tight text-pui-foreground sm:text-8xl">
      {text || "Cut through"}
    </SlicedText>
  );
}
function Mini() {
  return (
    <SlicedText aria-hidden="true" open entrance={false} shift={8} className="text-4xl font-black uppercase text-pui-foreground">
      Slice
    </SlicedText>
  );
}
function NavDemo() {
  return (
    <nav aria-label="Sections" className="flex flex-col items-start gap-1">
      {["Work", "Studio", "Journal", "Contact"].map((label) => (
        <a key={label} href={`#/text/sliced-text?s=${label}`} className="rounded-pui-sm text-pui-foreground no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pui-ring">
          <SlicedText shift={18} angle={-6} lineColor="var(--pui-chart-5)" className="text-4xl font-extrabold uppercase">
            {label}
          </SlicedText>
        </a>
      ))}
    </nav>
  );
}
function OpenDemo() {
  return (
    <div className="grid w-full place-items-center rounded-pui-xl bg-pui-foreground px-6 py-10">
      <SlicedText as="h3" open shift={22} angle={4} lineColor="var(--pui-chart-4)" className="text-5xl font-black uppercase text-pui-background">
        Final sale
      </SlicedText>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<SlicedText as="h2"${p.split !== 52 ? ` split={${p.split}}` : ""}${p.shift !== 14 ? ` shift={${p.shift}}` : ""}${p.angle ? ` angle={${p.angle}}` : ""}${p.open ? " open" : ""}${p.entrance ? "" : " entrance={false}"} className="text-8xl font-black uppercase">\n  ${p.text || "Cut through"}\n</SlicedText>`,
  propsTable: propDocs<SlicedTextProps>()([
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "split", type: "number", default: "52", description: "Where the cut runs, as a percentage of the line height." },
    { name: "shift", type: "number", default: "14", description: "How far the halves slide apart on hover or focus, in px." },
    { name: "angle", type: "number", default: "0", description: "Tilt of the cut in degrees (-12..12)." },
    { name: "lineColor", type: "string", default: '"var(--pui-primary)"', description: "Accent line shown in the cut." },
    { name: "open", type: "boolean", default: "false", description: "Keep the halves apart." },
    { name: "entrance", type: "boolean", default: "true", description: "Halves slide in from opposite sides and join." },
    { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "When the entrance starts." },
    { name: "duration", type: "number", default: "0.7", description: "Seconds for the entrance." },
  ]),
  a11y: ["The real text sits underneath and is read once; both halves are aria-hidden copies.", "Keyboard focus inside (a wrapping link) opens the cut like hover."],
  reducedMotion: "The text shows joined with no entrance and no hover shear.",
  examples: [
    { title: "Menu links", description: "Tilted cuts that open on hover and focus.", Demo: NavDemo },
    { title: "Held open", description: "A sale banner with the cut kept open.", Demo: OpenDemo },
  ],
};
export default item;
