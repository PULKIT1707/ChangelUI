import { FolderPreview, type FolderPreviewProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { label: string; meta: string; color: string; width: number; open: string };
const defaults: DemoProps = { label: "Brand assets", meta: "12 files · edited 2h ago", color: "primary", width: 220, open: "hover" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "label", label: "Label", maxLength: 30 },
  { type: "text", prop: "meta", label: "Meta", maxLength: 40 },
  { type: "select", prop: "color", label: "Color", options: ["primary", "chart-2", "chart-3", "chart-4", "chart-5"] },
  { type: "number", prop: "width", label: "Width (px)", min: 140, max: 300, step: 10 },
  { type: "select", prop: "open", label: "Open", options: ["hover", "open", "closed"] },
];
function Sheet({ title, lines = 3, swatch }: { title: string; lines?: number; swatch?: string }) {
  return (
    <span className="flex h-full flex-col gap-1.5">
      <span className="font-semibold text-pui-foreground">{title}</span>
      {swatch ? <span className="block h-6 rounded-pui-sm" style={{ backgroundColor: swatch }} /> : null}
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="block h-1.5 rounded-pui-full bg-pui-muted" style={{ width: `${90 - i * 18}%` }} />
      ))}
    </span>
  );
}
const BRAND = [
  <Sheet key="a" title="Logo.svg" swatch="var(--pui-chart-1)" lines={1} />,
  <Sheet key="b" title="Guidelines.pdf" />,
  <Sheet key="c" title="Palette.png" swatch="var(--pui-chart-3)" lines={2} />,
];
const openOf = (o: string) => (o === "open" ? true : o === "closed" ? false : undefined);
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full justify-center pt-20 pb-4">
      <FolderPreview label={props.label} meta={props.meta} items={BRAND} color={`var(--pui-${props.color})`} width={props.width} open={openOf(props.open)} />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none pt-8">
      <FolderPreview label="Assets" items={BRAND} width={120} open tabIndex={-1} />
    </div>
  );
}
/** A drive grid where each folder previews its contents. */
function DriveDemo() {
  const folders: { label: string; meta: string; color: string; items: React.ReactNode[] }[] = [
    { label: "Q3 reports", meta: "8 files", color: "var(--pui-chart-2)", items: [<Sheet key="1" title="Revenue.xlsx" />, <Sheet key="2" title="Board deck" lines={2} />] },
    { label: "Onboarding", meta: "5 files", color: "var(--pui-chart-4)", items: [<Sheet key="1" title="Welcome.md" />, <Sheet key="2" title="Checklist" />, <Sheet key="3" title="Org chart" lines={1} />] },
    { label: "Empty", meta: "No files yet", color: "var(--pui-chart-5)", items: [] },
  ];
  return (
    <div className="flex w-full flex-wrap justify-center gap-8 pt-16">
      {folders.map((f) => (
        <FolderPreview key={f.label} label={f.label} meta={f.meta} color={f.color} items={f.items} width={170} />
      ))}
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<FolderPreview\n  label="${props.label}"\n  meta="${props.meta}"\n  items={[<FilePreview name="Logo.svg" />, <FilePreview name="Guidelines.pdf" />]}${props.color !== "primary" ? `\n  color="var(--pui-${props.color})"` : ""}${props.width !== 200 ? `\n  width={${props.width}}` : ""}\n  onClick={openFolder}\n/>`,
  propsTable: propDocs<FolderPreviewProps>()([
    { name: "label", type: "string", required: true, description: "Folder name and the button's accessible name." },
    { name: "meta", type: "ReactNode", description: "Secondary line, for example a file count." },
    { name: "items", type: "ReactNode[]", default: "[]", description: "Up to 3 decorative preview sheets." },
    { name: "open", type: "boolean", description: "Force the peek open or closed; default follows hover and focus." },
    { name: "color", type: "string", default: '"var(--pui-primary)"', description: "Folder color." },
    { name: "width", type: "number", default: "200", description: "Width in px." },
  ]),
  keyboard: [{ keys: "Tab", action: "Focus opens the peek" }, { keys: "Enter / Space", action: "Open the folder (onClick)" }],
  a11y: ["A real button named by label and meta; the folder art and preview sheets are aria-hidden."],
  reducedMotion: "The sheets appear fanned out with no flap tilt or spring.",
  examples: [{ title: "Drive grid", description: "Several folders, including an empty one.", Demo: DriveDemo }],
};
export default item;
