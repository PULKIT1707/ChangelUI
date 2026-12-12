import { RingCarousel, type RingCarouselItem, type RingCarouselProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { count: number; cardWidth: number; cardHeight: number; gap: number; autoplay: number; controls: boolean; caption: boolean };
const defaults: DemoProps = { count: 8, cardWidth: 170, cardHeight: 220, gap: 24, autoplay: 0, controls: true, caption: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "count", label: "Cards", min: 3, max: 12, step: 1 },
  { type: "number", prop: "cardWidth", label: "Card width (px)", min: 120, max: 240, step: 10 },
  { type: "number", prop: "cardHeight", label: "Card height (px)", min: 140, max: 300, step: 10 },
  { type: "number", prop: "gap", label: "Gap (px)", min: 0, max: 80, step: 4 },
  { type: "number", prop: "autoplay", label: "Autoplay (s, 0 = off)", min: 0, max: 6, step: 0.5 },
  { type: "boolean", prop: "controls", label: "Buttons" },
  { type: "boolean", prop: "caption", label: "Caption" },
];

const WORK: RingCarouselItem[] = [
  { title: "Harbor Coffee", description: "Brand identity" },
  { title: "Northwind", description: "Mobile banking" },
  { title: "Lumen Labs", description: "Product site" },
  { title: "Fieldnote", description: "Journal app" },
  { title: "Okra Market", description: "Packaging" },
  { title: "Tidewater", description: "Annual report" },
  { title: "Pinecrest", description: "Wayfinding" },
  { title: "Solstice", description: "Festival poster" },
  { title: "Mesa Bikes", description: "E-commerce" },
  { title: "Quill", description: "Type family" },
  { title: "Atlas Air", description: "Booking flow" },
  { title: "Ember", description: "Restaurant menu" },
];

function Preview({ props }: { props: DemoProps }) {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-2">
      <RingCarousel
        aria-label="Selected work"
        items={WORK.slice(0, props.count)}
        cardWidth={props.cardWidth}
        cardHeight={props.cardHeight}
        gap={props.gap}
        autoplay={props.autoplay}
        controls={props.controls}
        caption={props.caption}
        onSelect={(it) => setOpened(it.title)}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">{opened ? `Opened case study: ${opened}` : "Drag, use the arrow keys, or click a side card. Click the front card to open it."}</p>
    </div>
  );
}

function Mini() {
  return (
    <div className="w-40">
      <RingCarousel items={WORK.slice(0, 6)} cardWidth={56} cardHeight={72} gap={10} controls={false} caption={false} />
    </div>
  );
}

const FINISHES: RingCarouselItem[] = [
  { title: "Graphite", description: "Matte aluminium" },
  { title: "Sand", description: "Recycled fabric" },
  { title: "Sage", description: "Recycled fabric" },
  { title: "Coral", description: "Limited edition" },
  { title: "Midnight", description: "Matte aluminium" },
];

/** Product finishes that turn on their own until the shopper takes over. */
function FinishesDemo() {
  return (
    <div className="w-full max-w-xl rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <RingCarousel aria-label="Finishes" items={FINISHES} cardWidth={140} cardHeight={160} gap={30} autoplay={2.5} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<RingCarousel\n  aria-label="Selected work"\n  items={work}${p.cardWidth !== 180 ? `\n  cardWidth={${p.cardWidth}}` : ""}${p.cardHeight !== 240 ? `\n  cardHeight={${p.cardHeight}}` : ""}${p.gap !== 24 ? `\n  gap={${p.gap}}` : ""}${p.autoplay ? `\n  autoplay={${p.autoplay}}` : ""}${p.controls ? "" : "\n  controls={false}"}${p.caption ? "" : "\n  caption={false}"}\n  onSelect={(item) => openCaseStudy(item)}\n/>`,
  propsTable: propDocs<RingCarouselProps>()([
    { name: "items", type: "RingCarouselItem[]", description: "{ id?, title, description?, src?, alt? } per card." },
    { name: "defaultIndex", type: "number", default: "0", description: "Starting front card." },
    { name: "onIndexChange", type: "(index: number) => void", description: "Called when the front card changes." },
    { name: "onSelect", type: "(item, index) => void", description: "Front card clicked or activated with Enter." },
    { name: "cardWidth", type: "number", default: "180", description: "Card width in px." },
    { name: "cardHeight", type: "number", default: "240", description: "Card height in px." },
    { name: "gap", type: "number", default: "24", description: "Space between cards on the ring." },
    { name: "autoplay", type: "number", default: "0", description: "Seconds between turns; pauses on hover and focus." },
    { name: "controls", type: "boolean", default: "true", description: "Prev/next buttons." },
    { name: "caption", type: "boolean", default: "true", description: "Caption of the front card." },
  ]),
  a11y: [
    'A region with aria-roledescription="carousel"; only the front card is in the tab order and the caption is a polite live region.',
    "ArrowLeft and ArrowRight turn the ring and keep focus on the new front card; Home and End jump to the ends.",
    "Autoplay pauses while the pointer or focus is inside.",
  ],
  reducedMotion: "Snaps between cards and never autoplays.",
  examples: [{ title: "Product finishes", description: "Autoplay that pauses when the shopper hovers or tabs in.", Demo: FinishesDemo }],
};
export default item;
