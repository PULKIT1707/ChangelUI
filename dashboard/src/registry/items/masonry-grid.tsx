import { MasonryGrid, ProgressiveImage, SegmentedControl, SegmentedControlItem, type MasonryGridProps } from "changelui";
import { useState } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  minColumnWidth: number;
  gap: number;
  animate: boolean;
};

const defaults: DemoProps = { minColumnWidth: 180, gap: 14, animate: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "minColumnWidth", label: "Min column width", min: 120, max: 360, step: 20 },
  { type: "number", prop: "gap", label: "Gap", min: 0, max: 32, step: 2 },
  { type: "boolean", prop: "animate", label: "Glide on change" },
];

type Pin = { id: number; title: string; ratio: number; scene: number; kind: "photo" | "note"; tag: "Travel" | "Home" | "Food" };

const RATIOS = [1.35, 0.8, 1, 1.5, 0.7, 1.2, 0.9, 1.6, 0.75, 1.1, 1.4, 0.85];
const TITLES = [
  "Morning hike above the clouds",
  "Linen and oak reading nook",
  "Citrus olive oil cake",
  "Ferry to the outer islands",
  "Terracotta balcony herbs",
  "Slow-roasted tomato tart",
  "Desert road at golden hour",
  "Plaster wall, warm lamp",
  "Charred corn salad",
  "Night market lanterns",
  "Pale blue tiled bathroom",
  "Midnight ramen",
];
const TAGS: Pin["tag"][] = ["Travel", "Home", "Food"];
const PINS: Pin[] = TITLES.map((title, i) => ({
  id: i,
  title,
  ratio: RATIOS[i]!,
  scene: i % SCENES.length,
  kind: i % 5 === 3 ? "note" : "photo",
  tag: TAGS[i % 3]!,
}));

function PinCard({ pin, index }: { pin: Pin; index: number }) {
  const scene = SCENES[pin.scene]!;
  return (
    <article className="overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface shadow-pui-xs">
      {pin.kind === "photo" ? (
        <ProgressiveImage src={landscape(scene, pin.id + 2, 600, Math.round(600 * pin.ratio))} alt={pin.title} width={600} height={Math.round(600 * pin.ratio)} radius="none" color={scene.sky[1]} loading="eager" />
      ) : (
        <p className="m-0 bg-pui-primary/8 px-4 py-6 text-lg leading-snug font-semibold text-pui-foreground">“Pack half the clothes and twice the snacks.”</p>
      )}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <h3 className="m-0 truncate text-sm font-medium text-pui-foreground">
          <span className="sr-only">{index + 1}. </span>
          {pin.title}
        </h3>
        <span className="shrink-0 rounded-pui-full bg-pui-muted px-2 py-0.5 text-[11px] font-medium text-pui-muted-foreground">{pin.tag}</span>
      </div>
    </article>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [tag, setTag] = useState<"All" | Pin["tag"]>("All");
  const pins = tag === "All" ? PINS : PINS.filter((p) => p.tag === tag);
  return (
    <div className="flex w-full max-w-4xl flex-col gap-4">
      <SegmentedControl
        aria-label="Filter boards"
        size="sm"
        className="self-start"
        value={tag}
        onValueChange={(v) => setTag(v as typeof tag)}
      >
        {["All", ...TAGS].map((t) => (
          <SegmentedControlItem key={t} value={t}>
            {t}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <MasonryGrid aria-label="Saved ideas" minColumnWidth={props.minColumnWidth} gap={props.gap} animate={props.animate}>
        {pins.map((pin, i) => (
          <PinCard key={pin.id} pin={pin} index={i} />
        ))}
      </MasonryGrid>
    </div>
  );
}

function Mini() {
  const heights = [56, 36, 72, 44, 64, 30, 48, 40];
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <MasonryGrid columns={3} gap={6} animate={false} list={false}>
        {heights.map((h, i) => (
          <div key={i} className="rounded-pui-md bg-pui-primary/15" style={{ height: h, opacity: 0.5 + (i % 3) * 0.2 }} />
        ))}
      </MasonryGrid>
    </div>
  );
}

/** Cards that grow: expanding one re-flows only what is below it. */
function ResizeDemo() {
  const [open, setOpen] = useState<number | null>(1);
  const notes = [
    { t: "Release checklist", body: "Bump the version, write the changelog, tag the release and post in #launches." },
    { t: "Interview loop", body: "Ana: system design. Leo: product sense. Mia: culture add. Debrief Friday at 4." },
    { t: "Groceries", body: "Oat milk, lemons, basil, parmesan, sourdough, coffee beans." },
    { t: "Trip ideas", body: "Lisbon in May, the Dolomites in September, Kyoto when the maples turn." },
    { t: "Reading list", body: "The Design of Everyday Things, Shape Up, A Pattern Language." },
    { t: "Gift ideas", body: "A good chef's knife, a film camera, concert tickets." },
  ];
  return (
    <MasonryGrid aria-label="Notes" columns={3} gap={10} className="mx-auto w-full max-w-xl">
      {notes.map((n, i) => (
        <button
          key={n.t}
          type="button"
          aria-expanded={open === i}
          onClick={() => setOpen(open === i ? null : i)}
          className="w-full cursor-pointer rounded-pui-lg border border-pui-border bg-pui-surface p-3 text-left text-sm text-pui-foreground shadow-pui-xs transition-colors hover:bg-pui-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
        >
          <span className="block font-semibold">{n.t}</span>
          <span className={open === i ? "mt-1 block text-pui-muted-foreground" : "mt-1 line-clamp-1 block text-pui-muted-foreground"}>{n.body}</span>
        </button>
      ))}
    </MasonryGrid>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<MasonryGrid aria-label="Saved ideas" minColumnWidth={${props.minColumnWidth}} gap={${props.gap}}${props.animate ? "" : " animate={false}"}>\n  {pins.map((pin) => (\n    <PinCard key={pin.id} pin={pin} />\n  ))}\n</MasonryGrid>`,
  propsTable: propDocs<MasonryGridProps>()([
    { name: "minColumnWidth", type: "number", default: "220", description: "Narrowest column in px; the count follows the width." },
    { name: "columns", type: "number", description: "Fixed column count, overrides minColumnWidth." },
    { name: "maxColumns", type: "number", default: "6", description: "Most columns at any width." },
    { name: "gap", type: "number", default: "16", description: "Space between items in px." },
    { name: "animate", type: "boolean", default: "true", description: "Items glide to their new spot on resize, filter or growth." },
    { name: "list", type: "boolean", default: "true", description: "Root is a list and each item a listitem." },
  ]),
  a11y: [
    "Items are placed into the shortest column in source order, so Tab order and screen readers follow the order people see (CSS columns read down each column instead).",
    'The root is role="list" with your aria-label and every item a listitem; pass list={false} when the children bring their own semantics.',
  ],
  reducedMotion: "Items jump to their new spot instead of gliding.",
  examples: [
    { title: "Growing cards", description: "Expand a note: only the items below it move.", Demo: ResizeDemo },
  ],
};

export default item;
