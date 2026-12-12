import { Flipbook, type FlipbookProps } from "changelui";
import type { ReactNode } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { pageWidth: number; pageHeight: number; duration: number; controls: boolean };
const defaults: DemoProps = { pageWidth: 220, pageHeight: 300, duration: 0.7, controls: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "pageWidth", label: "Page width (px)", min: 160, max: 300, step: 10 },
  { type: "number", prop: "pageHeight", label: "Page height (px)", min: 200, max: 400, step: 10 },
  { type: "number", prop: "duration", label: "Turn (s)", min: 0.3, max: 1.5, step: 0.1 },
  { type: "boolean", prop: "controls", label: "Buttons and readout" },
];

function Page({ kicker, title, children, n }: { kicker: string; title: string; children: ReactNode; n: number }) {
  return (
    <div className="flex size-full flex-col gap-2 p-5">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-pui-muted-foreground">{kicker}</span>
      <h4 className="m-0 text-lg font-semibold leading-tight text-pui-foreground">{title}</h4>
      <div className="flex-1 text-xs leading-relaxed text-pui-muted-foreground">{children}</div>
      <span className="self-end text-[10px] tabular-nums text-pui-muted-foreground">{n}</span>
    </div>
  );
}

function Swatch({ from, to }: { from: string; to: string }) {
  return <div className="mb-2 h-24 rounded-pui-md" style={{ backgroundImage: `linear-gradient(135deg, var(--pui-${from}), var(--pui-${to}))` }} />;
}

const LOOKBOOK: ReactNode[] = [
  <div key="cover" className="flex size-full flex-col justify-end gap-1 bg-linear-to-br from-pui-primary to-pui-chart-3 p-5 text-pui-primary-foreground">
    <span className="text-[10px] font-semibold uppercase tracking-widest opacity-80">Autumn / Winter</span>
    <span className="text-3xl font-bold leading-none">Lookbook</span>
    <span className="text-xs opacity-80">Click the page edge to open</span>
  </div>,
  <Page key="p2" n={2} kicker="Contents" title="Inside">
    <ol className="m-0 flex list-inside list-decimal flex-col gap-1 p-0">
      <li>Outerwear</li>
      <li>Knitwear</li>
      <li>Footwear</li>
      <li>Care guide</li>
    </ol>
  </Page>,
  <Page key="p3" n={3} kicker="01 · Outerwear" title="The field coat">
    <Swatch from="chart-1" to="chart-2" />
    Waxed cotton, a corduroy collar and a removable wool liner for the coldest weeks.
  </Page>,
  <Page key="p4" n={4} kicker="01 · Outerwear" title="Quilted vest">
    <Swatch from="chart-4" to="chart-5" />
    Recycled fill, packs into its own pocket. Four colors.
  </Page>,
  <Page key="p5" n={5} kicker="02 · Knitwear" title="Fisherman rib">
    <Swatch from="chart-2" to="chart-6" />
    Undyed merino from a single farm, knit in Portugal.
  </Page>,
  <Page key="p6" n={6} kicker="03 · Footwear" title="Trail boot">
    <Swatch from="chart-7" to="chart-3" />
    Resoleable rubber outsole and a waterproof lining.
  </Page>,
  <Page key="p7" n={7} kicker="04 · Care" title="Make it last">
    Rewax once a season. Wash knits cold and dry them flat. Free repairs for life.
  </Page>,
  <div key="back" className="flex size-full items-center justify-center bg-pui-muted p-5 text-center text-xs text-pui-muted-foreground">
    Shop the collection at your nearest store.
  </div>,
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full justify-center overflow-x-auto py-4">
      <Flipbook label="Autumn lookbook" pages={LOOKBOOK} pageWidth={props.pageWidth} pageHeight={props.pageHeight} duration={props.duration} controls={props.controls} />
    </div>
  );
}

function Mini() {
  return (
    <Flipbook
      pages={[<div key="a" className="size-full bg-linear-to-br from-pui-primary to-pui-chart-3" />, <div key="b" className="size-full bg-pui-surface" />]}
      pageWidth={80}
      pageHeight={96}
      controls={false}
    />
  );
}

const MENU: ReactNode[] = [
  <Page key="m1" n={1} kicker="Ember" title="Small plates">
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      <li>Charred leeks, romesco · 9</li>
      <li>Smoked burrata, plums · 12</li>
      <li>Crispy squid, lime aioli · 11</li>
    </ul>
  </Page>,
  <Page key="m2" n={2} kicker="Ember" title="From the fire">
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      <li>Half chicken, salsa verde · 22</li>
      <li>Hanger steak, chimichurri · 28</li>
      <li>Whole trout, brown butter · 24</li>
    </ul>
  </Page>,
  <Page key="m3" n={3} kicker="Ember" title="Desserts">
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      <li>Burnt basque cheesecake · 9</li>
      <li>Olive oil cake, figs · 8</li>
    </ul>
  </Page>,
];

/** Restaurant menu opened at its first spread. */
function MenuDemo() {
  return (
    <div className="flex w-full justify-center overflow-x-auto">
      <Flipbook label="Dinner menu" pages={MENU} defaultSpread={1} pageWidth={190} pageHeight={240} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<Flipbook\n  label="Autumn lookbook"\n  pages={[<Cover key="cover" />, <Contents key="toc" />, …]}${p.pageWidth !== 220 ? `\n  pageWidth={${p.pageWidth}}` : ""}${p.pageHeight !== 300 ? `\n  pageHeight={${p.pageHeight}}` : ""}${p.duration !== 0.7 ? `\n  duration={${p.duration}}` : ""}${p.controls ? "" : "\n  controls={false}"}\n/>`,
  propsTable: propDocs<FlipbookProps>()([
    { name: "pages", type: "ReactNode[]", description: "Page contents in reading order; page 1 is on the right of the first spread." },
    { name: "defaultSpread", type: "number", default: "0", description: "Starting spread." },
    { name: "onSpreadChange", type: "(spread: number) => void", description: "Called after a turn." },
    { name: "pageWidth", type: "number", default: "220", description: "Page width in px; the open book is twice as wide." },
    { name: "pageHeight", type: "number", default: "300", description: "Page height in px." },
    { name: "duration", type: "number", default: "0.7", description: "Seconds per page turn." },
    { name: "controls", type: "boolean", default: "true", description: "Prev/next buttons and the page readout." },
    { name: "label", type: "string", default: '"Book"', description: "Accessible name." },
  ]),
  a11y: [
    'A labelled region with aria-roledescription="book". The buttons turn pages; on them ArrowLeft and ArrowRight turn too, Home and End jump to the covers.',
    "Pages that are not on the open spread are hidden from the tab order and screen readers.",
    "The page readout is a polite live region.",
  ],
  reducedMotion: "Spreads swap without the page turn.",
  examples: [{ title: "Restaurant menu", description: "Opens at the second spread.", Demo: MenuDemo }],
};
export default item;
