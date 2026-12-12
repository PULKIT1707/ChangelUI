import { StaggeredMenu, type StaggeredMenuItem, type StaggeredMenuProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { side: "left" | "right"; palette: string; open: boolean; descriptions: boolean };
const defaults: DemoProps = { side: "right", palette: "chart", open: true, descriptions: true };
const palettes: Record<string, string[]> = {
  chart: ["var(--pui-chart-1)", "var(--pui-chart-2)"],
  warm: ["var(--pui-chart-4)", "var(--pui-chart-5)", "var(--pui-warning)"],
  mono: ["var(--pui-muted)"],
};
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "side", label: "Side", options: ["right", "left"] },
  { type: "select", prop: "palette", label: "Panels", options: ["chart", "warm", "mono"] },
  { type: "boolean", prop: "open", label: "Start open" },
  { type: "boolean", prop: "descriptions", label: "Descriptions" },
];
const studio: StaggeredMenuItem[] = [
  { label: "Work", href: "#work", description: "Selected projects, 2019 to now" },
  { label: "Services", href: "#services", description: "Brand, product and motion" },
  { label: "Studio", href: "#studio", description: "Twelve people in Lisbon" },
  { label: "Journal", href: "#journal", description: "Notes on process" },
  { label: "Contact", href: "#contact", description: "New business and press" },
];
const prevent = (e: React.MouseEvent) => e.preventDefault();
function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="relative h-[30rem] w-full max-w-3xl overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background" onClickCapture={(e) => (e.target as Element).closest("a") && prevent(e)}>
      <header className="flex items-center justify-between border-b border-pui-border px-5 py-3">
        <span className="text-sm font-semibold tracking-tight text-pui-foreground">{label}</span>
        {children}
      </header>
      <div className="grid gap-3 p-5">
        <div className="h-28 rounded-pui-lg bg-pui-muted" />
        <div className="grid grid-cols-3 gap-3">
          <div className="h-20 rounded-pui-lg bg-pui-muted" />
          <div className="h-20 rounded-pui-lg bg-pui-muted" />
          <div className="h-20 rounded-pui-lg bg-pui-muted" />
        </div>
      </div>
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const items = props.descriptions ? studio : studio.map(({ label, href }) => ({ label, href }));
  return (
    <Frame label="Northwind Studio">
      <StaggeredMenu
        key={`${props.open}-${props.side}-${props.palette}`}
        contained
        defaultOpen={props.open}
        side={props.side}
        colors={palettes[props.palette]}
        items={items}
        footer={<p className="m-0 text-xs text-pui-muted-foreground">hello@northwind.studio · Instagram · Dribbble</p>}
      />
    </Frame>
  );
}
function Mini() {
  return (
    <div className="relative h-16 w-28 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface">
      <span className="absolute inset-y-0 right-0 w-16 bg-pui-chart-1" />
      <span className="absolute inset-y-0 right-0 w-13 bg-pui-chart-2" />
      <span className="absolute inset-y-0 right-0 flex w-10 flex-col justify-center gap-1 bg-pui-background px-1.5">
        <span className="h-1 w-6 rounded-pui-full bg-pui-foreground" />
        <span className="h-1 w-5 rounded-pui-full bg-pui-foreground" />
        <span className="h-1 w-6 rounded-pui-full bg-pui-foreground" />
      </span>
    </div>
  );
}
/** Mobile shop nav from the left with a sign-in footer. */
function ShopDemo() {
  return (
    <div className="w-full max-w-sm">
      <Frame label="Fernleaf">
        <StaggeredMenu
          contained
          side="left"
          label="Shop"
          colors={["var(--pui-success)"]}
          items={[
            { label: "New in", href: "#new" },
            { label: "Plants", href: "#plants" },
            { label: "Pots", href: "#pots" },
            { label: "Care", href: "#care" },
            { label: "Gifts", href: "#gifts" },
          ]}
          footer={
            <button type="button" className="h-9 w-full cursor-pointer rounded-pui-md bg-pui-primary text-sm font-medium text-pui-primary-foreground">
              Sign in
            </button>
          }
        />
      </Frame>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<StaggeredMenu${p.side !== "right" ? ` side="left"` : ""}${p.palette !== "chart" ? ` colors={[${palettes[p.palette]!.map((c) => `"${c}"`).join(", ")}]}` : ""}\n  items={[\n    { label: "Work", href: "/work"${p.descriptions ? `, description: "Selected projects"` : ""} },\n    { label: "Studio", href: "/studio" },\n    { label: "Contact", href: "/contact" },\n  ]}\n/>`,
  propsTable: propDocs<StaggeredMenuProps>()([
    { name: "items", type: "StaggeredMenuItem[]", description: "Links with a label, href and optional description." },
    { name: "colors", type: "string[]", default: "chart-1, chart-2", description: "Colored panels that sweep in before the menu, outermost first." },
    { name: "side", type: '"left" | "right"', default: '"right"', description: "Edge the menu slides in from." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial open state when uncontrolled." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the menu opens or closes." },
    { name: "onItemSelect", type: "(item: StaggeredMenuItem) => void", description: "Called when a link is chosen; the menu closes either way." },
    { name: "label", type: "string", default: '"Menu"', description: "Accessible name and toggle text." },
    { name: "footer", type: "ReactNode", description: "Content at the bottom of the panel." },
    { name: "contained", type: "boolean", default: "false", description: "Cover the nearest positioned ancestor instead of the viewport." },
  ]),
  a11y: [
    "The toggle is a button with aria-expanded, aria-haspopup=\"dialog\" and aria-controls.",
    "The panel is a labelled dialog (aria-modal when it covers the viewport) with a focus trap; Escape, the close button, the backdrop or a link closes it and focus returns to the toggle.",
    "Links sit in a labelled nav as an ordered list; the numbers are visible text.",
  ],
  reducedMotion: "The colored panels and the link stagger are skipped; the panel fades in and out.",
  examples: [{ title: "Shop nav from the left", description: "One accent panel, a custom label and a sign-in footer.", Demo: ShopDemo }],
};
export default item;
