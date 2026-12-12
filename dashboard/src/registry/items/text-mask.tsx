import { TextMask, type TextMaskProps } from "changelui";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { text: string; source: "gradient" | "image"; pan: boolean; panDuration: number };
const defaults: DemoProps = { text: "Explore", source: "image", pan: true, panDuration: 14 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 24 },
  { type: "select", prop: "source", label: "Fill", options: ["image", "gradient"] },
  { type: "boolean", prop: "pan", label: "Pan" },
  { type: "number", prop: "panDuration", label: "Pan sweep (s)", min: 4, max: 40, step: 1 },
];

const PHOTO = landscape(SCENES[2]!, 4, 1200, 800);
const FOREST = landscape(SCENES[4]!, 11, 1200, 800);

function Preview({ props }: { props: DemoProps }) {
  return (
    <TextMask
      as="h2"
      src={props.source === "image" ? PHOTO : undefined}
      pan={props.pan}
      panDuration={props.panDuration}
      className="text-center text-7xl font-black uppercase tracking-tight sm:text-9xl"
    >
      {props.text || "Explore"}
    </TextMask>
  );
}

function Mini() {
  return (
    <TextMask aria-hidden="true" trigger="mount" className="text-4xl font-black uppercase tracking-tight">
      Mask
    </TextMask>
  );
}

/** A travel hero: photo-filled headline with a plain subline and a button. */
function TravelDemo() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <TextMask as="h3" src={FOREST} panDuration={20} className="text-6xl font-black uppercase leading-none tracking-tight sm:text-8xl">
        Wild north
      </TextMask>
      <p className="m-0 max-w-sm text-sm text-pui-muted-foreground">
        Twelve days through fjords and forest. Try selecting the headline: it is real text.
      </p>
    </div>
  );
}

/** A still gradient for a pricing number, no pan. */
function StatDemo() {
  return (
    <div className="flex items-baseline gap-2">
      <TextMask
        pan={false}
        fill="linear-gradient(135deg,var(--pui-chart-3),var(--pui-chart-5))"
        className="text-6xl font-extrabold tabular-nums tracking-tight"
      >
        99.99%
      </TextMask>
      <span className="text-sm text-pui-muted-foreground">uptime last 90 days</span>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<TextMask as="h2"${props.source === "image" ? ' src="/hero.jpg"' : ""}${props.pan ? "" : " pan={false}"}${props.panDuration !== 14 ? ` panDuration={${props.panDuration}}` : ""} className="text-9xl font-black uppercase">\n  ${props.text || "Explore"}\n</TextMask>`,
  propsTable: propDocs<TextMaskProps>()([
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "src", type: "string", description: "Image URL painted inside the letters. Wins over fill." },
    { name: "fill", type: "string", default: "theme gradient", description: "CSS background used when there is no src." },
    { name: "pan", type: "boolean", default: "true", description: "Slowly pan the image or gradient behind the letters." },
    { name: "panDuration", type: "number", default: "14", description: "Seconds for one pan sweep (mirrors back and forth)." },
    { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "When the entrance fade starts." },
    { name: "duration", type: "number", default: "0.5", description: "Seconds for the entrance fade." },
  ]),
  a11y: [
    "The headline stays live text: selectable, searchable and read by screen readers.",
    "In forced-colors mode the fill is dropped and the text uses the system color.",
    "Pick an image with enough contrast against the page in both themes.",
  ],
  reducedMotion: "The fill holds still at the center and the entrance fade is skipped.",
  examples: [
    { title: "Travel hero", description: "Photo-filled headline that pans slowly.", Demo: TravelDemo },
    { title: "Stat", description: "A still gradient on a big number.", Demo: StatDemo },
  ],
};
export default item;
