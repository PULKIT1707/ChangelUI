import { FlowingMenu, type FlowingMenuItem, type FlowingMenuProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { duration: number; label: string };
const defaults: DemoProps = { duration: 14, label: "Menu" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "duration", label: "Loop seconds", min: 4, max: 60, step: 1 },
  { type: "text", prop: "label", label: "Nav label", maxLength: 24 },
];
const swatch = (hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 48"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="hsl(${hue} 85% 65%)"/><stop offset="1" stop-color="hsl(${(hue + 60) % 360} 80% 50%)"/></linearGradient></defs><rect width="120" height="48" fill="url(#g)"/></svg>`,
  )}`;
const site: FlowingMenuItem[] = [
  { label: "Work", href: "#work", meta: "24 projects", image: swatch(330) },
  { label: "Studio", href: "#studio", meta: "Since 2014", image: swatch(200) },
  { label: "Journal", href: "#journal", meta: "New post", image: swatch(140) },
  { label: "Contact", href: "#contact", meta: "Say hello", image: swatch(30) },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-2xl rounded-pui-xl border border-pui-border bg-pui-background p-4">
      <FlowingMenu items={site} duration={props.duration} label={props.label || "Menu"} />
    </div>
  );
}
function IndexDemo() {
  return (
    <div className="dark w-full rounded-pui-xl border border-pui-border bg-pui-background p-4">
      <FlowingMenu
        label="Categories"
        duration={10}
        items={[
          { label: "Lighting", href: "#lighting", meta: "128" },
          { label: "Seating", href: "#seating", meta: "86" },
          { label: "Storage", href: "#storage", meta: "54" },
        ]}
      />
    </div>
  );
}
function Mini() {
  return (
    <div className="w-56 scale-75">
      <FlowingMenu items={site.slice(0, 2)} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    toJsx<Record<string, unknown>>("FlowingMenu", { ...props }, { ...defaults }).replace("<FlowingMenu", "<FlowingMenu items={site}"),
  propsTable: propDocs<FlowingMenuProps>()([
    { name: "items", type: "FlowingMenuItem[]", default: "required", description: "Rows: label, href, image, meta." },
    { name: "label", type: "string", default: '"Menu"', description: "Accessible name of the navigation." },
    { name: "duration", type: "number", default: "14", description: "Seconds for one loop of the strip (4..60)." },
  ]),
  a11y: [
    "A nav landmark with a plain list of links; the flowing strip is aria-hidden.",
    "Keyboard focus opens the row the same way hover does.",
  ],
  reducedMotion: "The row fills instantly and the strip stays still.",
  examples: [{ title: "Shop categories", description: "Text-only rows with counts, on a dark surface.", Demo: IndexDemo, wide: true }],
};
export default item;
