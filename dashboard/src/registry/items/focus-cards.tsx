import { FocusCards, type FocusCardItem, type FocusCardsProps } from "changelui";
import { useState } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  blur: number;
  dimOpacity: number;
  minCardWidth: number;
  images: boolean;
};

const defaults: DemoProps = { blur: 4, dimOpacity: 0.55, minCardWidth: 180, images: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "blur", label: "Blur (px)", min: 0, max: 12, step: 1 },
  { type: "number", prop: "dimOpacity", label: "Dim opacity", min: 0.2, max: 1, step: 0.05 },
  { type: "number", prop: "minCardWidth", label: "Min card width", min: 120, max: 320, step: 10 },
  { type: "boolean", prop: "images", label: "Images" },
];

const TRIPS = [
  { title: "Dawn ridge trek", description: "4 days · from $640", eyebrow: "Hiking" },
  { title: "Midday coastline", description: "6 days · from $980", eyebrow: "Road trip" },
  { title: "Desert dunes", description: "3 days · from $520", eyebrow: "Camping" },
  { title: "Night valley", description: "2 nights · from $310", eyebrow: "Stargazing" },
  { title: "Lagoon kayak", description: "5 days · from $870", eyebrow: "Water" },
  { title: "Rose hills", description: "Weekend · from $260", eyebrow: "Wine" },
];

function trips(images: boolean): FocusCardItem[] {
  return TRIPS.map((trip, i) => ({ ...trip, src: images ? landscape(SCENES[i]!, i + 2, 600, 750) : undefined }));
}

function Preview({ props }: { props: DemoProps }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <FocusCards
        items={trips(props.images)}
        blur={props.blur}
        dimOpacity={props.dimOpacity}
        minCardWidth={props.minCardWidth}
        onSelect={(item) => setPicked(item.title)}
      />
      <p className="text-sm text-pui-muted-foreground" aria-live="polite">
        {picked ? `Selected: ${picked}` : "Hover or Tab through the cards, then pick a trip."}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none grid w-60 grid-cols-3 gap-2">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={i === 1 ? "aspect-[4/5] overflow-hidden rounded-pui-lg shadow-pui-md" : "aspect-[4/5] scale-95 overflow-hidden rounded-pui-lg opacity-50 blur-[2px]"}
        >
          <img src={landscape(SCENES[i + 2]!, i, 200, 250)} alt="" className="size-full object-cover" />
        </div>
      ))}
    </div>
  );
}

/** A portfolio of case studies as links: Tab moves the focus effect card by card. */
function PortfolioDemo() {
  const items: FocusCardItem[] = [
    { title: "Northwind rebrand", description: "Identity · 2024", href: "#northwind" },
    { title: "Lumen checkout", description: "Product design · 2024", href: "#lumen" },
    { title: "Quanta onboarding", description: "Research · 2023", href: "#quanta" },
    { title: "Helix dashboard", description: "Data viz · 2023", href: "#helix" },
  ];
  return (
    <div className="mx-auto w-full max-w-3xl">
      <FocusCards items={items} aspectRatio={1} minCardWidth={150} />
    </div>
  );
}

/** Wide team cards with a stronger blur and an eyebrow for the role. */
function TeamDemo() {
  const items: FocusCardItem[] = [
    { title: "Ana Ruiz", description: "Leads design systems", eyebrow: "Design", src: landscape(SCENES[6]!, 3, 800, 500) },
    { title: "Kenji Mori", description: "Owns billing and payments", eyebrow: "Engineering", src: landscape(SCENES[7]!, 5, 800, 500) },
    { title: "Priya Shah", description: "Talks to every new customer", eyebrow: "Success", src: landscape(SCENES[1]!, 8, 800, 500) },
  ];
  return (
    <div className="mx-auto w-full max-w-3xl">
      <FocusCards items={items} aspectRatio={16 / 10} minCardWidth={200} blur={8} dimOpacity={0.4} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<FocusCards\n  items={trips} // { title, src?, description?, eyebrow?, href? }[]${props.blur !== 4 ? `\n  blur={${props.blur}}` : ""}${props.dimOpacity !== 0.55 ? `\n  dimOpacity={${props.dimOpacity}}` : ""}${props.minCardWidth !== 200 ? `\n  minCardWidth={${props.minCardWidth}}` : ""}\n  onSelect={(trip) => openTrip(trip)}\n/>`,
  propsTable: propDocs<FocusCardsProps>()([
    { name: "items", type: "FocusCardItem[]", description: "Cards: title, src, alt, description, eyebrow, href and an optional id." },
    { name: "onSelect", type: "(item, index) => void", description: "Makes cards without an href buttons." },
    { name: "blur", type: "number", default: "4", description: "Blur on the cards that are not in focus, in px." },
    { name: "dimOpacity", type: "number", default: "0.55", description: "Opacity of the cards that are not in focus." },
    { name: "aspectRatio", type: "number", default: "4 / 5", description: "Width-to-height ratio of each card." },
    { name: "minCardWidth", type: "number", default: "200", description: "Minimum card width in px before the grid wraps." },
  ]),
  a11y: [
    "The grid is a list; each card is a link (href), a button (onSelect) or static content, named by its title and caption.",
    "Keyboard focus drives the same effect as hover, and the focused card keeps a visible focus ring.",
    "Images are decorative by default because the title already names the card; pass alt when the image adds information.",
  ],
  reducedMotion: "Cards dim without blur, scale or image zoom, and captions appear without sliding.",
  examples: [
    { title: "Portfolio links", description: "Square case-study cards as links with the gradient fallback.", Demo: PortfolioDemo },
    { title: "Team", description: "Wide cards with a stronger blur and role eyebrows.", Demo: TeamDemo },
  ],
};

export default item;
