import { PhotoPile, type PhotoPileLayout, type PhotoPileProps } from "changelui";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { cardWidth: number; layout: PhotoPileLayout; showToggle: boolean };
const defaults: DemoProps = { cardWidth: 168, layout: "pile", showToggle: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "cardWidth", label: "Photo width (px)", min: 100, max: 240, step: 4 },
  { type: "select", prop: "layout", label: "Starting layout", options: ["pile", "grid"] },
  { type: "boolean", prop: "showToggle", label: "Tidy button" },
];
const CAPTIONS = ["Dawn hike", "Lunch break", "Road trip", "Late night", "Lagoon day", "Rose garden"];
const PHOTOS = CAPTIONS.map((caption, i) => ({
  src: landscape(SCENES[i % SCENES.length]!, i + 7, 400, 400),
  alt: `${SCENES[i % SCENES.length]!.name} landscape`,
  caption,
}));
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-4xl">
      <PhotoPile key={props.layout} photos={PHOTOS} cardWidth={props.cardWidth} defaultLayout={props.layout} showToggle={props.showToggle} />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-full">
      <PhotoPile photos={PHOTOS.slice(0, 4)} cardWidth={84} height="8rem" showToggle={false} />
    </div>
  );
}
/** An event recap: three photos on a team page, no toggle. */
function RecapDemo() {
  return (
    <div className="w-full max-w-xl">
      <PhotoPile photos={PHOTOS.slice(2, 5)} cardWidth={150} height="18rem" showToggle={false} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<PhotoPile\n  photos={[{ src, alt, caption }]}${props.cardWidth !== 168 ? `\n  cardWidth={${props.cardWidth}}` : ""}${props.layout !== "pile" ? `\n  defaultLayout="${props.layout}"` : ""}${props.showToggle ? "" : "\n  showToggle={false}"}\n/>`,
  propsTable: propDocs<PhotoPileProps>()([
    { name: "photos", type: "PhotoPilePhoto[]", description: "src, alt and an optional caption for each photo." },
    { name: "layout", type: '"pile" | "grid"', description: "Controlled layout." },
    { name: "defaultLayout", type: '"pile" | "grid"', default: '"pile"', description: "Starting layout when uncontrolled." },
    { name: "onLayoutChange", type: "(layout) => void", description: "Called when the Tidy / Scatter button switches layouts." },
    { name: "cardWidth", type: "number", default: "168", description: "Photo width in px." },
    { name: "height", type: "string", default: '"24rem"', description: "Height of the pile area; a grid grows past it when needed." },
    { name: "showToggle", type: "boolean", default: "true", description: "Show the Tidy / Scatter button." },
  ]),
  a11y: [
    "Each photo is a focusable list item named by its alt text, with a hint describing the keys.",
    "Arrow keys move the focused photo (Shift for bigger steps); Enter or Space brings it to the front.",
  ],
  reducedMotion: "The pile starts as a tidy grid and every move is instant.",
  examples: [{ title: "Event recap", description: "Three photos, no toggle, a shorter area.", Demo: RecapDemo }],
};
export default item;
