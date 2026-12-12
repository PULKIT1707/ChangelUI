import { RansomText, type RansomTextProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { text: string; seed: number; tilt: number; mixFonts: boolean; wiggle: boolean; stagger: number };
const defaults: DemoProps = { text: "Read the fine print", seed: 7, tilt: 8, mixFonts: true, wiggle: true, stagger: 0.045 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 40 },
  { type: "number", prop: "seed", label: "Seed", min: 1, max: 99, step: 1 },
  { type: "number", prop: "tilt", label: "Tilt (deg)", min: 0, max: 20, step: 1 },
  { type: "number", prop: "stagger", label: "Stagger (s)", min: 0, max: 0.2, step: 0.005 },
  { type: "boolean", prop: "mixFonts", label: "Mix fonts" },
  { type: "boolean", prop: "wiggle", label: "Wiggle on hover" },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4 text-center">
      <RansomText as="p" seed={props.seed} tilt={props.tilt} mixFonts={props.mixFonts} wiggle={props.wiggle} stagger={props.stagger} className="justify-center text-5xl">
        {props.text || "Type something"}
      </RansomText>
      <p className="m-0 text-sm text-pui-muted-foreground">Every letter is cut from a different paper. Change the seed for a new collage.</p>
    </div>
  );
}

function Mini() {
  return (
    <RansomText trigger="mount" seed={3} className="justify-center text-xl">
      Zine
    </RansomText>
  );
}

const SALE = [
  { paper: "var(--pui-foreground)", ink: "var(--pui-background)" },
  { paper: "var(--pui-warning)", ink: "var(--pui-warning-foreground)" },
];

function PosterDemo() {
  return (
    <div className="flex w-full flex-col items-start gap-3 rounded-pui-xl border border-pui-border bg-pui-muted p-6">
      <RansomText as="p" seed={21} swatches={SALE} tilt={5} className="text-3xl">
        Garage sale
      </RansomText>
      <p className="m-0 text-sm text-pui-foreground">Saturday, 9am till late. Records, plants and a very good lamp.</p>
    </div>
  );
}

function BadgeDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-pui-muted-foreground">Issue</span>
      <RansomText as="span" seed={4} tilt={12} mixFonts={false} className="text-lg">
        No. 12
      </RansomText>
      <span className="text-sm text-pui-muted-foreground">of the club newsletter</span>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<RansomText as="h1"${p.seed !== 7 ? ` seed={${p.seed}}` : ""}${p.tilt !== 8 ? ` tilt={${p.tilt}}` : ""}${p.mixFonts ? "" : " mixFonts={false}"}${p.wiggle ? "" : " wiggle={false}"}${p.stagger !== 0.045 ? ` stagger={${p.stagger}}` : ""} className="text-5xl">\n  ${p.text || "Type something"}\n</RansomText>`,
  propsTable: propDocs<RansomTextProps>()([
    { name: "children", type: "string", description: "The words; every letter gets its own cut-out.", required: true },
    { name: "seed", type: "number", default: "7", description: "Same seed, same collage (server and client)." },
    { name: "swatches", type: "readonly { paper: string; ink: string }[]", default: "theme pairs", description: "Paper and ink pairs to pick from." },
    { name: "tilt", type: "number", default: "8", description: "Largest tilt in degrees (0 to 20)." },
    { name: "mixFonts", type: "boolean", default: "true", description: "Mix serif, sans and mono letters." },
    { name: "stagger", type: "number", default: "0.045", description: "Seconds between letters on entrance." },
    { name: "wiggle", type: "boolean", default: "true", description: "Cut-outs wiggle on hover." },
    { name: "as", type: "TextTag", default: '"p"', description: "Rendered tag." },
    { name: "trigger", type: '"mount" | "inView"', default: '"inView"', description: "When the letters are pasted in." },
    { name: "once", type: "boolean", default: "true", description: "Run once or on every entry." },
    { name: "delay", type: "number", default: "0", description: "Start delay in seconds." },
  ]),
  a11y: [
    "The element is labelled with the plain text, and the cut-outs are aria-hidden, so it reads as normal words instead of letter by letter.",
    "Every default swatch pairs a paper token with its matching foreground token, so each letter keeps its contrast in light and dark.",
  ],
  reducedMotion: "Letters appear at once, already tilted; no wiggle.",
  examples: [
    { title: "Two-color poster", description: "A custom swatches pair for a flyer.", Demo: PosterDemo },
    { title: "Inline badge", description: "One font, stronger tilt, inside a sentence.", Demo: BadgeDemo },
  ],
};

export default item;
