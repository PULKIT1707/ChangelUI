import { CardNav, type CardNavGroup, type CardNavProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { open: boolean; groups: number; descriptions: boolean };
const defaults: DemoProps = { open: true, groups: 3, descriptions: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "open", label: "Start open" },
  { type: "number", prop: "groups", label: "Groups", min: 1, max: 4, step: 1 },
  { type: "boolean", prop: "descriptions", label: "Descriptions" },
];
const all: CardNavGroup[] = [
  { title: "Product", description: "Everything you ship with", links: [{ label: "Features", href: "#features" }, { label: "Integrations", href: "#integrations" }, { label: "Pricing", href: "#pricing" }] },
  { title: "Developers", description: "Build on the platform", links: [{ label: "Docs", href: "#docs" }, { label: "API reference", href: "#api" }, { label: "Status", href: "#status" }] },
  { title: "Company", description: "Who we are", links: [{ label: "About", href: "#about" }, { label: "Careers", href: "#careers" }, { label: "Press", href: "#press" }] },
  { title: "Resources", description: "Learn and get help", links: [{ label: "Guides", href: "#guides" }, { label: "Community", href: "#community" }], color: "var(--pui-chart-4)" },
];
const prevent = (e: React.MouseEvent) => (e.target as Element).closest("a") && e.preventDefault();
const Logo = () => <span className="text-base font-bold tracking-tight text-pui-foreground">Relay</span>;
const Cta = () => (
  <button type="button" className="h-8 cursor-pointer rounded-pui-md bg-pui-primary px-3 text-xs font-medium text-pui-primary-foreground">
    Get started
  </button>
);
function Preview({ props }: { props: DemoProps }) {
  const groups = all.slice(0, props.groups).map((g) => (props.descriptions ? g : { ...g, description: undefined }));
  return (
    <div className="flex min-h-80 w-full max-w-3xl items-start" onClickCapture={prevent}>
      <CardNav key={String(props.open)} defaultOpen={props.open} groups={groups} logo={<Logo />} cta={<Cta />} />
    </div>
  );
}
function Mini() {
  return (
    <div className="flex h-16 w-28 flex-col gap-1 rounded-pui-lg border border-pui-border bg-pui-surface p-1.5">
      <span className="h-2 w-full rounded-pui-sm bg-pui-muted" />
      <span className="grid flex-1 grid-cols-3 gap-1">
        <span className="rounded-pui-sm bg-pui-chart-1/40" />
        <span className="rounded-pui-sm bg-pui-chart-2/40" />
        <span className="rounded-pui-sm bg-pui-chart-3/40" />
      </span>
    </div>
  );
}
/** Narrow, mobile-width bar: cards stack. */
function MobileDemo() {
  return (
    <div className="flex min-h-96 w-full max-w-xs items-start" onClickCapture={prevent}>
      <CardNav groups={all.slice(0, 3)} logo={<Logo />} label="Mobile" />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<CardNav\n  logo={<Logo />}\n  cta={<Button size="sm">Get started</Button>}\n  groups={[\n${all
      .slice(0, p.groups)
      .map((g) => `    { title: "${g.title}",${p.descriptions && g.description ? ` description: "${g.description}",` : ""} links: [{ label: "${g.links[0]!.label}", href: "/${g.links[0]!.href.slice(1)}" }] },`)
      .join("\n")}\n  ]}\n/>`,
  propsTable: propDocs<CardNavProps>()([
    { name: "groups", type: "CardNavGroup[]", description: "Cards with a title, optional description and color, and links." },
    { name: "logo", type: "ReactNode", description: "Brand mark in the middle of the bar." },
    { name: "cta", type: "ReactNode", description: "Call to action on the right of the bar." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial open state when uncontrolled." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the cards open or close." },
    { name: "label", type: "string", default: '"Main"', description: "Accessible name of the navigation." },
  ]),
  a11y: [
    "The root is a labelled nav; the toggle is a disclosure button with aria-expanded and aria-controls.",
    "Each card's links are a list named by the card title.",
    "Escape anywhere in the nav closes the cards and moves focus back to the toggle; a click outside also closes them.",
  ],
  reducedMotion: "The cards fade in without the height animation or the stagger.",
  examples: [{ title: "Mobile width", description: "At narrow widths the cards stack in one column.", Demo: MobileDemo }],
};
export default item;
