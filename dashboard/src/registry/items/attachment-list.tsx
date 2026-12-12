import { type Attachment, AttachmentList, type AttachmentListProps } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { variant: NonNullable<AttachmentListProps["variant"]>; removable: boolean };
const defaults: DemoProps = { variant: "chips", removable: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["chips", "list"] },
  { type: "boolean", prop: "removable", label: "Removable" },
];
const seed: Attachment[] = [
  { id: "1", name: "quarterly-business-review-final-v3.pdf", size: 2_480_000 },
  { id: "2", name: "pricing-model.xlsx", size: 184_000 },
  { id: "3", name: "screenshot-checkout-bug.png", size: 912_000 },
  { id: "4", name: "onboarding-recording.mp4", size: 48_200_000, progress: 35 },
  { id: "5", name: "contract-signed.docx", size: 61_000, error: "Too large for this plan" },
];
function Preview({ props }: { props: DemoProps }) {
  const [files, setFiles] = useState(seed);
  useEffect(() => {
    const t = setInterval(() => {
      setFiles((fs) => fs.map((f) => (f.progress !== undefined && f.progress < 100 ? { ...f, progress: Math.min(100, f.progress + 7) } : f)));
    }, 400);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="w-full max-w-xl">
      <AttachmentList
        attachments={files}
        variant={props.variant}
        onRemove={props.removable ? (id) => setFiles((fs) => fs.filter((f) => f.id !== id)) : undefined}
        onRetry={(id) => setFiles((fs) => fs.map((f) => (f.id === id ? { ...f, error: undefined, progress: 0 } : f)))}
      />
      {files.length < seed.length ? (
        <button type="button" onClick={() => setFiles(seed)} className="mt-3 cursor-pointer rounded-pui-md border border-pui-border bg-transparent px-2.5 py-1 text-xs text-pui-muted-foreground hover:text-pui-foreground">
          Reset
        </button>
      ) : null}
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <AttachmentList attachments={seed.slice(0, 2)} />
    </div>
  );
}
function Composer() {
  const [files, setFiles] = useState<Attachment[]>([
    { id: "a", name: "error-log.txt", size: 4_200 },
    { id: "b", name: "network.har", size: 1_300_000 },
  ]);
  return (
    <div className="w-full max-w-lg rounded-pui-xl border border-pui-border bg-pui-surface p-3">
      <label htmlFor="att-composer" className="sr-only">
        Reply
      </label>
      <textarea id="att-composer" rows={2} defaultValue="Attaching the logs from this morning's failed sync." className="m-0 w-full resize-none border-0 bg-transparent p-1 text-sm text-pui-foreground outline-none" />
      <AttachmentList attachments={files} onRemove={(id) => setFiles((fs) => fs.filter((f) => f.id !== id))} className="mt-2" />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<AttachmentList\n  attachments={files}${p.variant !== "chips" ? `\n  variant="${p.variant}"` : ""}${p.removable ? "\n  onRemove={(id) => setFiles((fs) => fs.filter((f) => f.id !== id))}" : ""}\n  onRetry={retryUpload}\n/>`,
  propsTable: propDocs<AttachmentListProps>()([
    { name: "attachments", type: "Attachment[]", required: true, description: "{ id, name, size?, progress?, error?, previewUrl? }." },
    { name: "onRemove", type: "(id: string) => void", description: "Shows remove (or cancel upload) buttons." },
    { name: "onRetry", type: "(id: string) => void", description: "Shows retry on failed attachments." },
    { name: "variant", type: '"chips" | "list"', default: '"chips"', description: "Wrapping chips or full-width rows." },
    { name: "label", type: "string", default: '"Attachments"', description: "Accessible list name." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Move between retry and remove buttons" },
    { keys: "Enter / Space", action: "Remove or retry; focus moves to the next chip's remove button" },
  ],
  a11y: ["Buttons are named with the file, e.g. \"Remove pricing-model.xlsx\".", "Uploads expose a progressbar; errors are prefixed with \"Failed\" for screen readers."],
  reducedMotion: "Chips appear, leave and reflow without scale or layout animation.",
  examples: [{ title: "In a reply composer", description: "Compact chips under a textarea.", Demo: Composer }],
};
export default item;
