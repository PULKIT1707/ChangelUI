import { GlassIcons, type GlassIconsItem, type GlassIconsProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { size: number; labels: NonNullable<GlassIconsProps["labels"]> };
const defaults: DemoProps = { size: 64, labels: "always" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "size", label: "Size", min: 40, max: 120, step: 4 },
  { type: "select", prop: "labels", label: "Labels", options: ["always", "hover", "none"] },
];
const svg = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const apps: GlassIconsItem[] = [
  { label: "Files", color: "var(--pui-chart-1)", icon: svg("M4 4h6l2 3h8v13H4z") },
  { label: "Calendar", color: "var(--pui-chart-2)", icon: svg("M4 6h16v14H4zM4 10h16M8 3v4M16 3v4") },
  { label: "Mail", color: "var(--pui-chart-3)", icon: svg("M3 6h18v12H3zM3 7l9 6 9-6") },
  { label: "Notes", color: "var(--pui-chart-4)", icon: svg("M6 3h9l4 4v14H6zM9 12h7M9 16h5") },
  { label: "Stats", color: "var(--pui-chart-5)", icon: svg("M4 20V10M10 20V4M16 20v-7M22 20H2") },
  { label: "Settings", color: "var(--pui-primary)", icon: svg("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2") },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="grid min-h-64 w-full max-w-2xl place-items-center rounded-pui-xl border border-pui-border bg-pui-surface p-8">
      <GlassIcons items={apps} size={props.size} labels={props.labels} />
    </div>
  );
}
function FeaturesDemo() {
  return (
    <div className="dark flex w-full flex-col items-center gap-6 rounded-pui-xl border border-pui-border bg-pui-background p-8 text-center">
      <div>
        <p className="m-0 font-pui-display text-2xl font-semibold text-pui-foreground">Everything in one workspace</p>
        <p className="m-0 mt-1 text-sm text-pui-muted-foreground">Hover a tile to lift it.</p>
      </div>
      <GlassIcons items={apps.slice(0, 4).map((a) => ({ ...a, href: `#${a.label.toLowerCase()}` }))} size={72} />
    </div>
  );
}
function DockDemo() {
  return (
    <div className="grid h-48 w-full place-items-end justify-center rounded-pui-xl border border-pui-border bg-pui-background p-4">
      <div className="rounded-pui-2xl border border-pui-border bg-pui-surface/80 px-4 py-3 shadow-pui-lg backdrop-blur">
        <GlassIcons items={apps} size={44} labels="hover" className="gap-x-3" />
      </div>
    </div>
  );
}
function Mini() {
  return <GlassIcons items={apps.slice(0, 3)} size={40} labels="none" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    toJsx<Record<string, unknown>>("GlassIcons", { ...props }, { ...defaults }).replace("<GlassIcons", "<GlassIcons items={apps}"),
  propsTable: propDocs<GlassIconsProps>()([
    { name: "items", type: "GlassIconsItem[]", default: "required", description: "Tiles: icon, label, color, href, onClick." },
    { name: "size", type: "number", default: "64", description: "Tile size in px (40..120)." },
    { name: "labels", type: '"always" | "hover" | "none"', default: '"always"', description: "Label visibility under the tiles." },
  ]),
  a11y: [
    "A list of real buttons or links; the label is the accessible name even when it is hidden.",
    "Keyboard focus lifts the tile like hover and shows the focus ring.",
  ],
  reducedMotion: "Tiles change state without transitions.",
  examples: [
    { title: "Feature row", description: "Linked tiles on a dark section.", Demo: FeaturesDemo, wide: true },
    { title: "Dock", description: "Small tiles with labels revealed on hover or focus.", Demo: DockDemo },
  ],
};
export default item;
