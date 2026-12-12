import { FileTypeIcon, type FileTypeIconProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { type: string; size: "sm" | "md" | "lg"; variant: "solid" | "outline" };
const defaults: DemoProps = { type: "Q3 report.pdf", size: "lg", variant: "solid" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "type", label: "Type, file name or MIME", maxLength: 40 },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "select", prop: "variant", label: "Variant", options: ["solid", "outline"] },
];

const ALL = ["pdf", "docx", "xlsx", "pptx", "png", "mp4", "mp3", "zip", "tsx", "json", "fig", "unknown"];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-8">
      <FileTypeIcon type={props.type || "file"} size={props.size} variant={props.variant} className="scale-150" />
      <ul className="m-0 grid w-full list-none grid-cols-6 gap-4 p-0">
        {ALL.map((t) => (
          <li key={t} className="flex flex-col items-center gap-1.5">
            <FileTypeIcon type={t} size="md" variant={props.variant} />
            <span className="text-[11px] text-pui-muted-foreground">.{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex items-end gap-2">
      <FileTypeIcon type="pdf" label="" />
      <FileTypeIcon type="xlsx" label="" size="lg" />
      <FileTypeIcon type="png" label="" />
    </div>
  );
}

const FILES = [
  { name: "Brand guidelines v4.pdf", size: "8.2 MB", type: "application/pdf" },
  { name: "Pricing model.xlsx", size: "412 KB", type: "Pricing model.xlsx" },
  { name: "Launch teaser.mov", size: "126 MB", type: "video/quicktime" },
  { name: "release-notes.md", size: "6 KB", type: "md" },
];

function Attachments() {
  return (
    <ul className="m-0 flex w-full max-w-sm list-none flex-col gap-2 p-0">
      {FILES.map((f) => (
        <li key={f.name} className="flex items-center gap-3 rounded-pui-lg border border-pui-border bg-pui-surface p-2.5">
          <FileTypeIcon type={f.type} size="md" label="" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium text-pui-foreground">{f.name}</span>
            <span className="text-xs text-pui-muted-foreground">{f.size}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Outline() {
  return (
    <div className="flex items-end gap-3">
      {(["sm", "md", "lg"] as const).map((s) => (
        <FileTypeIcon key={s} type="csv" size={s} variant="outline" />
      ))}
      <FileTypeIcon type="key" size="lg" tone="info" label="Keynote file (custom tone)" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) => `<FileTypeIcon type={file.name}${p.size !== "md" ? ` size="${p.size}"` : ""}${p.variant !== "solid" ? ` variant="${p.variant}"` : ""} />`,
  propsTable: propDocs<FileTypeIconProps>()([
    { name: "type", type: "string", required: true, description: "Extension, file name or MIME type." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "32, 40 or 56px tall." },
    { name: "variant", type: '"solid" | "outline"', default: '"solid"', description: "Filled or light label band." },
    { name: "tone", type: "Tone", description: "Override the family color." },
    { name: "label", type: "string", default: '"<EXT> file"', description: "Accessible name; \"\" makes it decorative." },
  ]),
  a11y: [
    "role=\"img\" with a name like \"PDF file\"; pass label=\"\" when the file name is already next to it.",
    "Colors come from tone tokens and the extension is always printed, so color is never the only cue.",
  ],
  reducedMotion: "Static: nothing animates.",
  examples: [
    { title: "Attachment list", description: "Decorative icons beside the file name, from MIME types and names.", Demo: Attachments },
    { title: "Sizes and outline", description: "Outline variant and a custom tone.", Demo: Outline },
  ],
};
export default item;
