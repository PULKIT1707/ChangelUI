import { CardSpread, type CardSpreadItem, type CardSpreadProps } from "changelui";
import { useState } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  layout: NonNullable<CardSpreadProps["layout"]>;
  cardWidth: number;
  spread: number;
  count: number;
  images: boolean;
};

const defaults: DemoProps = { layout: "fan", cardWidth: 150, spread: 10, count: 5, images: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "layout", label: "Layout", options: ["fan", "row"] },
  { type: "number", prop: "cardWidth", label: "Card width", min: 100, max: 220, step: 10 },
  { type: "number", prop: "spread", label: "Spread (deg)", min: 0, max: 24, step: 1 },
  { type: "number", prop: "count", label: "Cards", min: 2, max: 6, step: 1 },
  { type: "boolean", prop: "images", label: "Images" },
];

const TEMPLATES = [
  { title: "Launch email", description: "Marketing" },
  { title: "Weekly report", description: "Analytics" },
  { title: "Onboarding", description: "Product" },
  { title: "Invoice", description: "Billing" },
  { title: "Release notes", description: "Engineering" },
  { title: "Team update", description: "Internal" },
];

function templates(count: number, images: boolean): CardSpreadItem[] {
  return TEMPLATES.slice(0, count).map((t, i) => ({ ...t, src: images ? landscape(SCENES[i]!, i + 4, 450, 600) : undefined }));
}

function Preview({ props }: { props: DemoProps }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-4">
      <CardSpread
        aria-label="Templates"
        items={templates(props.count, props.images)}
        layout={props.layout}
        cardWidth={props.cardWidth}
        spread={props.spread}
        onSelect={(item) => setPicked(item.title)}
      />
      <p className="text-sm text-pui-muted-foreground" aria-live="polite">
        {picked ? `Picked: ${picked}` : "Hover or Tab into the deck to spread it, then pick a template."}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <CardSpread items={templates(4, true)} cardWidth={70} open />
    </div>
  );
}

/** Recent uploads in a chat composer: a closed stack that deals into a row. */
function AttachmentsDemo() {
  const items: CardSpreadItem[] = [0, 1, 2, 3].map((i) => ({
    title: `IMG_04${12 + i}.jpg`,
    description: `${(1.2 + i * 0.4).toFixed(1)} MB`,
    src: landscape(SCENES[(i + 3) % SCENES.length]!, i + 9, 400, 300),
  }));
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <p className="m-0 self-start text-sm font-medium text-pui-surface-foreground">4 photos attached</p>
      <CardSpread aria-label="Attached photos" items={items} layout="row" cardWidth={96} aspectRatio={4 / 3} />
    </div>
  );
}

/** Case studies as links, with the gradient fallback and a wide fan. */
function LinksDemo() {
  const items: CardSpreadItem[] = [
    { title: "Northwind", description: "Rebrand", href: "#northwind" },
    { title: "Lumen", description: "Checkout", href: "#lumen" },
    { title: "Quanta", description: "Onboarding", href: "#quanta" },
  ];
  return <CardSpread aria-label="Case studies" items={items} cardWidth={170} spread={16} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<CardSpread\n  aria-label="Templates"\n  items={templates} // { title, src?, description?, href? }[]${props.layout !== "fan" ? `\n  layout="${props.layout}"` : ""}${props.cardWidth !== 150 ? `\n  cardWidth={${props.cardWidth}}` : ""}${props.spread !== 10 ? `\n  spread={${props.spread}}` : ""}\n  onSelect={(template) => useTemplate(template)}\n/>`,
  propsTable: propDocs<CardSpreadProps>()([
    { name: "items", type: "CardSpreadItem[]", description: "Cards: title, src, alt, description, href and an optional id." },
    { name: "onSelect", type: "(item, index) => void", description: "Makes cards without an href buttons." },
    { name: "layout", type: '"fan" | "row"', default: '"fan"', description: "Open like a hand of cards, or deal side by side." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "onOpenChange", type: "(open) => void", description: "Called when hover, focus or a tap would open or close the deck." },
    { name: "cardWidth", type: "number", default: "150", description: "Card width in px." },
    { name: "aspectRatio", type: "number", default: "3 / 4", description: "Width-to-height ratio of each card." },
    { name: "spread", type: "number", default: "10", description: "Degrees between neighbouring cards in the fan." },
  ]),
  a11y: [
    "The deck is a list (name it with aria-label); each card is a link, a button or static content, named by its title and caption.",
    "Keyboard focus opens the deck and Escape closes it; Tab moves through the cards in order and the focused card lifts.",
    "On touch screens the first tap opens the deck, so the top card isn't picked by accident.",
  ],
  reducedMotion: "Cards jump to their spread or stacked positions without springing.",
  examples: [
    { title: "Attachments", description: "A row layout for photos in a composer.", Demo: AttachmentsDemo },
    { title: "Links", description: "Case-study links with gradient fallbacks and a wider fan.", Demo: LinksDemo },
  ],
};

export default item;
