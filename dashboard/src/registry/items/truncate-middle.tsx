import { TruncateMiddle, type TruncateMiddleProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { text: string; width: number; endChars: number };
const defaults: DemoProps = { text: "Q3 board meeting - financial summary (final, approved).pdf", width: 260, endChars: 0 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 120 },
  { type: "number", prop: "width", label: "Width (px)", min: 80, max: 480, step: 10 },
  { type: "number", prop: "endChars", label: "End chars (0 = auto)", min: 0, max: 20, step: 1 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <div
        className="flex resize-x items-center gap-3 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface px-3 py-2.5 text-sm text-pui-foreground"
        style={{ width: props.width, minWidth: 80, maxWidth: "100%" }}
      >
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-pui-md bg-pui-danger/12 text-[10px] font-bold text-pui-danger-text">
          PDF
        </span>
        <TruncateMiddle className="flex-1 font-medium" text={props.text} endChars={props.endChars || undefined} />
      </div>
      <p className="m-0 text-xs text-pui-muted-foreground">Drag the box corner or change the width: the end stays readable.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-44 rounded-pui-md border border-pui-border bg-pui-surface px-2.5 py-2 text-xs text-pui-foreground">
      <TruncateMiddle text="design-review-notes-2026-final.fig" maxChars={24} />
    </div>
  );
}

function FileList() {
  const files = [
    "Customer interviews - March cohort - raw transcripts.docx",
    "brand-guidelines-v12-with-new-logo-lockups.pdf",
    "IMG_20261214_183044_HDR_portrait_mode.heic",
    "invoice-2026-0042.pdf",
  ];
  return (
    <ul className="m-0 flex w-64 list-none flex-col gap-1 p-0">
      {files.map((f) => (
        <li key={f} className="flex items-center justify-between gap-3 rounded-pui-md px-2 py-1.5 text-sm text-pui-foreground hover:bg-pui-muted">
          <TruncateMiddle text={f} className="flex-1" />
          <span className="shrink-0 text-xs text-pui-muted-foreground tabular-nums">2.4 MB</span>
        </li>
      ))}
    </ul>
  );
}

function Identifiers() {
  return (
    <dl className="m-0 grid w-64 grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
      <dt className="text-pui-muted-foreground">Commit</dt>
      <dd className="m-0 min-w-0 font-mono text-pui-foreground">
        <TruncateMiddle text="9f8e7d6c5b4a39281706f5e4d3c2b1a0ffe12c" maxChars={16} endChars={6} />
      </dd>
      <dt className="text-pui-muted-foreground">Path</dt>
      <dd className="m-0 min-w-0 font-mono text-pui-foreground">
        <TruncateMiddle text="src/features/billing/components/invoice-table.tsx" endChars={18} />
      </dd>
      <dt className="text-pui-muted-foreground">Email</dt>
      <dd className="m-0 min-w-0 text-pui-foreground">
        <TruncateMiddle text="alexandra.vandenberg-whitfield@studio.example" endChars={12} />
      </dd>
    </dl>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) => `<TruncateMiddle text={file.name}${p.endChars ? ` endChars={${p.endChars}}` : ""} className="flex-1" />`,
  propsTable: propDocs<TruncateMiddleProps>()([
    { name: "text", type: "string", required: true, description: "The full text." },
    { name: "endChars", type: "number", default: "extension + 4", description: "Characters kept after the ellipsis." },
    { name: "maxChars", type: "number", description: "Fixed budget instead of fitting the width (server-rendered as is)." },
    { name: "ellipsis", type: "string", default: '"…"', description: "The joiner." },
  ]),
  a11y: [
    "Screen readers get the full text; the shortened copy is aria-hidden.",
    "A title shows the full text on hover, and copying the shortened text copies the full one.",
  ],
  reducedMotion: "Nothing animates.",
  examples: [
    { title: "File list", description: "Extensions survive any width.", Demo: FileList },
    { title: "IDs, paths and emails", description: "Pick how much of the end to keep.", Demo: Identifiers },
  ],
};
export default item;
