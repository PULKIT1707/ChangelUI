import { PillNav, type PillNavItem, type PillNavProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { size: NonNullable<PillNavProps["size"]>; logo: boolean };
const defaults: DemoProps = { size: "md", logo: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
  { type: "boolean", prop: "logo", label: "Logo" },
];

const items: PillNavItem[] = [
  { value: "home", label: "Home" },
  { value: "work", label: "Work" },
  { value: "pricing", label: "Pricing" },
  { value: "blog", label: "Blog" },
  { value: "contact", label: "Contact" },
];

const Mark = () => (
  <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
    <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="3" />
  </svg>
);

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <PillNav items={items} size={props.size} logo={props.logo ? <Mark /> : undefined} aria-label="Site" />
      <p className="m-0 text-sm text-pui-muted-foreground">Click an item to glide the pill; hover to roll the label.</p>
    </div>
  );
}

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const appItems: PillNavItem[] = [
  { value: "inbox", label: "Inbox", icon: icon("M4 13h4l2 3h4l2-3h4M4 13l2-8h12l2 8v6H4z") },
  { value: "today", label: "Today", icon: icon("M12 3v2M12 19v2M5 12H3M21 12h-2M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z") },
  { value: "projects", label: "Projects", icon: icon("M3 7h6l2 2h10v10H3z") },
];

function DarkHeaderDemo() {
  return (
    <div className="dark flex h-48 w-full items-start justify-center rounded-pui-xl border border-pui-border bg-pui-background bg-[radial-gradient(circle_at_50%_0%,color-mix(in_oklab,var(--pui-primary)_25%,transparent),transparent_60%)] pt-6">
      <PillNav items={appItems} defaultValue="today" size="sm" aria-label="App" />
    </div>
  );
}

function LinksDemo() {
  return (
    <div className="flex w-full justify-center rounded-pui-xl border border-pui-border bg-pui-surface p-6">
      <PillNav
        aria-label="Docs"
        items={[
          { value: "guide", label: "Guide", href: "#guide" },
          { value: "api", label: "API", href: "#api" },
          { value: "changelog", label: "Changelog", href: "#changelog" },
        ]}
        defaultValue="api"
      />
    </div>
  );
}

function Mini() {
  return <PillNav items={items.slice(0, 3)} size="sm" aria-label="Preview" />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ size, logo }) =>
    toJsx<Record<string, unknown>>("PillNav", { size }, { size: "md" }).replace(
      "<PillNav",
      `<PillNav items={items}${logo ? " logo={<Logo />}" : ""}`,
    ),
  propsTable: propDocs<PillNavProps>()([
    { name: "items", type: "PillNavItem[]", default: "required", description: "value, label, optional href and icon." },
    { name: "value", type: "string", default: "-", description: "Controlled active item." },
    { name: "defaultValue", type: "string", default: "first item", description: "Initial active item." },
    { name: "onValueChange", type: "(value: string) => void", default: "-", description: "Called when an item is chosen." },
    { name: "logo", type: "ReactNode", default: "-", description: "Brand mark before the items." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "Height and text size." },
    { name: "aria-label", type: "string", default: '"Main"', description: "Name of the navigation landmark." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Moves between items" },
    { keys: "Enter / Space", action: "Activates the focused item" },
  ],
  a11y: [
    "A nav landmark with a list of links or buttons.",
    'The active item has aria-current="page".',
    "The rolling duplicate label is aria-hidden.",
  ],
  reducedMotion: "The pill jumps instead of gliding, and labels do not roll.",
  examples: [
    { title: "App header with icons", description: "Small size on a dark header.", Demo: DarkHeaderDemo, wide: true },
    { title: "Docs links", description: "Items with href render links.", Demo: LinksDemo },
  ],
};
export default item;
