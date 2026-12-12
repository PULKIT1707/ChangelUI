import { InstantPhoto, type InstantPhotoProps } from "changelui";
import { useState } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { developTime: number; tilt: number; width: number; caption: string };
const defaults: DemoProps = { developTime: 6, tilt: -3, width: 260, caption: "Lagoon, July" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "developTime", label: "Develop time (s)", min: 1, max: 20, step: 1 },
  { type: "number", prop: "tilt", label: "Tilt (deg)", min: -12, max: 12, step: 1 },
  { type: "number", prop: "width", label: "Width (px)", min: 140, max: 360, step: 10 },
  { type: "text", prop: "caption", label: "Caption", maxLength: 30 },
];

const LAGOON = landscape(SCENES[4]!, 11, 600, 600);
const DAWN = landscape(SCENES[0]!, 3, 600, 600);
const DUSK = landscape(SCENES[2]!, 8, 600, 600);

function Preview({ props }: { props: DemoProps }) {
  const [k, setK] = useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <InstantPhoto key={`${k}-${props.developTime}`} src={LAGOON} alt="A turquoise lagoon under a pale sky" caption={props.caption} developTime={props.developTime} tilt={props.tilt} width={props.width} />
      <button type="button" onClick={() => setK((v) => v + 1)} className="rounded-pui-md border border-pui-border bg-pui-surface px-3 py-1.5 text-sm text-pui-foreground hover:bg-pui-muted">
        Take another
      </button>
      <p className="m-0 text-xs text-pui-muted-foreground">Click the photo to shake it and develop it faster.</p>
    </div>
  );
}

function Mini() {
  return <InstantPhoto src={DAWN} alt="Dawn ridge" trigger="mount" developTime={1} width={110} caption="Dawn" />;
}

function WallDemo() {
  const [done, setDone] = useState(0);
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-start justify-center gap-4">
        <InstantPhoto src={DAWN} alt="Pink dawn over purple hills" caption="Day one" tilt={-5} width={150} developTime={4} onDeveloped={() => setDone((d) => d + 1)} />
        <InstantPhoto src={LAGOON} alt="Turquoise lagoon" caption="The swim" tilt={3} width={150} developTime={6} onDeveloped={() => setDone((d) => d + 1)} />
        <InstantPhoto src={DUSK} alt="Orange desert dusk" caption="Last night" tilt={-2} width={150} developTime={8} onDeveloped={() => setDone((d) => d + 1)} />
      </div>
      <p className="m-0 text-sm tabular-nums text-pui-muted-foreground">{done} of 3 developed</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<InstantPhoto\n  src="/photos/lagoon.jpg"\n  alt="A turquoise lagoon under a pale sky"\n  caption="${p.caption}"${p.developTime !== 6 ? `\n  developTime={${p.developTime}}` : ""}${p.tilt !== -3 ? `\n  tilt={${p.tilt}}` : ""}${p.width !== 240 ? `\n  width={${p.width}}` : ""}\n  onDeveloped={() => track("photo-seen")}\n/>`,
  propsTable: propDocs<InstantPhotoProps>()([
    { name: "alt", type: "string", description: "What the photo shows; names it for screen readers.", required: true },
    { name: "src", type: "string", description: "Image URL; leave it out to draw the photo with children." },
    { name: "children", type: "ReactNode", description: "Custom photo content when there is no src." },
    { name: "caption", type: "ReactNode", description: "Handwritten caption on the frame." },
    { name: "developTime", type: "number", default: "6", description: "Seconds to develop on its own." },
    { name: "trigger", type: '"mount" | "inView"', default: '"inView"', description: "When developing starts." },
    { name: "tilt", type: "number", default: "-3", description: "Frame tilt in degrees." },
    { name: "width", type: "number", default: "240", description: "Frame width in px." },
    { name: "onDeveloped", type: "() => void", description: "Fires once the photo is fully developed." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Shake the photo to develop it faster" }],
  a11y: [
    "The photo is a button named with the alt text and the develop progress in steps of 10%, so it never hides what the picture shows.",
    "A polite status says \"Photo developed\" when it is done.",
  ],
  reducedMotion: "The photo is shown fully developed, with no haze, slide or shake.",
  examples: [{ title: "Photo wall", description: "Three photos with different develop times and onDeveloped.", Demo: WallDemo, wide: true }],
};

export default item;
