import { Button, CoverFlow, type CoverFlowItem, type CoverFlowProps } from "changelui";
import { useState } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { coverSize: number; angle: number; visible: number; reflection: boolean; images: boolean };
const defaults: DemoProps = { coverSize: 180, angle: 55, visible: 3, reflection: true, images: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "coverSize", label: "Cover size", min: 100, max: 240, step: 10 },
  { type: "number", prop: "angle", label: "Angle (deg)", min: 0, max: 80, step: 5 },
  { type: "number", prop: "visible", label: "Side covers", min: 1, max: 5, step: 1 },
  { type: "boolean", prop: "reflection", label: "Reflection" },
  { type: "boolean", prop: "images", label: "Images" },
];
const ALBUMS = [
  { title: "Low Tide", description: "Marina Ash" },
  { title: "Midday Bloom", description: "The Parallels" },
  { title: "Desert Radio", description: "Juno Vale" },
  { title: "Night Valley", description: "Kesh" },
  { title: "Lagoon Tapes", description: "Ola Brand" },
  { title: "Rose Hills", description: "Fen & Co." },
  { title: "Arctic Lines", description: "North Choir" },
  { title: "Aurora", description: "Sela Moon" },
];
function albums(images: boolean): CoverFlowItem[] {
  return ALBUMS.map((a, i) => ({ ...a, src: images ? landscape(SCENES[i % SCENES.length]!, i + 2, 400, 400) : undefined }));
}
function Preview({ props }: { props: DemoProps }) {
  const [playing, setPlaying] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-2">
      <CoverFlow
        aria-label="Albums"
        items={albums(props.images)}
        coverSize={props.coverSize}
        angle={props.angle}
        visible={props.visible}
        reflection={props.reflection}
        onSelect={(item) => setPlaying(item.title)}
      />
      <p className="m-0 text-sm text-pui-muted-foreground" aria-live="polite">
        {playing ? `Now playing: ${playing}` : "Use the arrow keys, drag, or click a side cover. Click the center to play."}
      </p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-full">
      <CoverFlow items={albums(true).slice(0, 5)} coverSize={70} visible={2} caption={false} />
    </div>
  );
}
/** Controlled index with external buttons, for a product picker. */
function ProductsDemo() {
  const products: CoverFlowItem[] = ["Trail runner", "Daily trainer", "Court classic", "Rain shell", "Field pack"].map((title, i) => ({
    title,
    description: `$${(89 + i * 20).toFixed(0)}`,
  }));
  const [index, setIndex] = useState(2);
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <CoverFlow aria-label="Products" items={products} index={index} onIndexChange={setIndex} coverSize={150} angle={40} reflection={false} />
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
          Previous
        </Button>
        <Button size="sm" variant="outline" onClick={() => setIndex((i) => Math.min(products.length - 1, i + 1))} disabled={index === products.length - 1}>
          Next
        </Button>
      </div>
    </div>
  );
}
/** A compact shelf of book covers with a steep angle. */
function BooksDemo() {
  const books: CoverFlowItem[] = ["Field Notes", "The Long Room", "Quiet Engines", "Salt & Signal", "Paper Moons", "Open Water"].map((title, i) => ({
    title,
    src: landscape(SCENES[(i + 3) % SCENES.length]!, i + 11, 300, 300),
  }));
  return <CoverFlow aria-label="Books" items={books} coverSize={120} angle={70} visible={2} defaultIndex={0} />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<CoverFlow\n  aria-label="Albums"\n  items={albums} // { title, src?, alt?, description? }[]${props.coverSize !== 180 ? `\n  coverSize={${props.coverSize}}` : ""}${props.angle !== 55 ? `\n  angle={${props.angle}}` : ""}${props.visible !== 3 ? `\n  visible={${props.visible}}` : ""}${props.reflection ? "" : "\n  reflection={false}"}\n  onSelect={(album) => play(album)}\n/>`,
  propsTable: propDocs<CoverFlowProps>()([
    { name: "items", type: "CoverFlowItem[]", description: "Covers: title, src, alt, description and an optional id." },
    { name: "index", type: "number", description: "Controlled centered index." },
    { name: "defaultIndex", type: "number", default: "middle item", description: "Uncontrolled starting index." },
    { name: "onIndexChange", type: "(index) => void", description: "Called when keys, clicks, drag or a swipe move the flow." },
    { name: "onSelect", type: "(item, index) => void", description: "Called when the centered cover is clicked or activated." },
    { name: "coverSize", type: "number", default: "180", description: "Square cover size in px." },
    { name: "angle", type: "number", default: "55", description: "Degrees the side covers turn away." },
    { name: "visible", type: "number", default: "3", description: "Covers shown on each side of the center." },
    { name: "reflection", type: "boolean", default: "true", description: "Mirror each cover on the floor." },
    { name: "caption", type: "boolean", default: "true", description: "Show the title and position of the centered cover." },
  ]),
  a11y: [
    "A region with aria-roledescription=\"carousel\" (name it with aria-label); each cover is a button named by its title.",
    "One tab stop: the centered cover. Arrow keys, Home and End move the flow and focus follows; Enter activates the centered cover.",
    "The caption is a polite live region announcing the title and position, such as \"3 of 8\".",
  ],
  reducedMotion: "Covers jump to their new positions without springing.",
  examples: [
    { title: "Products", description: "Controlled index with external Previous and Next buttons.", Demo: ProductsDemo },
    { title: "Books", description: "Smaller covers, a steep angle and two side covers.", Demo: BooksDemo },
  ],
};
export default item;
