import { UploadQueue, type UploadItem, type UploadQueueProps } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  title: string;
  failures: boolean;
  speed: number;
  defaultCollapsed: boolean;
};
const defaults: DemoProps = { title: "Uploading to Brand assets", failures: true, speed: 3, defaultCollapsed: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "title", label: "Title", maxLength: 40 },
  { type: "boolean", prop: "failures", label: "Simulate failures" },
  { type: "number", prop: "speed", label: "Speed (MB/s)", min: 1, max: 10, step: 1 },
  { type: "boolean", prop: "defaultCollapsed", label: "Start collapsed" },
];
const MB = 1024 * 1024;
const seed = (failures: boolean): UploadItem[] => [
  { id: "1", name: "launch-video-final.mp4", size: 48 * MB, status: "uploading", progress: 0.1 },
  { id: "2", name: "hero@2x.png", size: 3.2 * MB, status: "uploading", progress: 0.4 },
  { id: "3", name: "press-kit.zip", size: 22 * MB, status: failures ? "error" : "queued", error: failures ? "Connection lost at 61%." : undefined },
  { id: "4", name: "logo.svg", size: 18_000, status: "done" },
  { id: "5", name: "brand-guidelines.pdf", size: 9.5 * MB, status: "queued" },
];
/** Fakes a server: advances uploading rows, starts queued ones two at a time. */
function useFakeUploads(failures: boolean, mbps: number) {
  const [items, setItems] = useState(() => seed(failures));
  useEffect(() => {
    const t = setInterval(() => {
      setItems((list) => {
        let running = list.filter((i) => i.status === "uploading").length;
        return list.map((i) => {
          if (i.status === "queued" && running < 2) {
            running++;
            return { ...i, status: "uploading", progress: 0, speed: mbps * MB };
          }
          if (i.status !== "uploading") return i;
          const progress = Math.min(1, (i.progress ?? 0) + (mbps * MB * 0.4) / i.size);
          return progress >= 1 ? { ...i, status: "done", progress: 1 } : { ...i, progress, speed: mbps * MB };
        });
      });
    }, 400);
    return () => clearInterval(t);
  }, [mbps]);
  return [items, setItems] as const;
}
function Preview({ props }: { props: DemoProps }) {
  return <Queue key={String(props.failures)} props={props} />;
}
function Queue({ props }: { props: DemoProps }) {
  const [items, setItems] = useFakeUploads(props.failures, props.speed);
  const patch = (id: string, change: Partial<UploadItem>) => setItems((l) => l.map((i) => (i.id === id ? { ...i, ...change } : i)));
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <UploadQueue
        key={String(props.defaultCollapsed)}
        title={props.title}
        defaultCollapsed={props.defaultCollapsed}
        items={items}
        onCancel={(id) => setItems((l) => l.filter((i) => i.id !== id))}
        onRetry={(id) => patch(id, { status: "queued", progress: 0, error: undefined })}
        onRetryAll={() => setItems((l) => l.map((i) => (i.status === "error" ? { ...i, status: "queued", progress: 0, error: undefined } : i)))}
        onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))}
        onClearFinished={() => setItems((l) => l.filter((i) => i.status !== "done"))}
      />
      <button type="button" onClick={() => setItems(seed(props.failures))} className="self-start rounded-pui-md border border-pui-border px-2.5 py-1 text-xs text-pui-foreground hover:bg-pui-muted">
        Reset demo
      </button>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80 scale-90">
      <UploadQueue items={seed(true).slice(1, 4)} />
    </div>
  );
}
const FAILED: UploadItem[] = [
  { id: "a", name: "IMG_2041.HEIC", size: 4.1 * MB, status: "error", error: "This format isn't supported. Export as JPG or PNG." },
  { id: "b", name: "IMG_2042.HEIC", size: 3.8 * MB, status: "error", error: "This format isn't supported. Export as JPG or PNG." },
  { id: "c", name: "scan-contract.pdf", size: 64 * MB, status: "error", error: "Larger than the 50 MB limit." },
  { id: "d", name: "receipt.jpg", size: 820_000, status: "done" },
];
/** After a batch: failures stay with reasons and a Retry all. */
function FailedDemo() {
  const [items, setItems] = useState(FAILED);
  return <UploadQueue title="Expense receipts" items={items} onRetry={() => undefined} onRetryAll={() => undefined} onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))} />;
}
/** Collapsed to its summary, e.g. docked in a corner while people keep working. */
function DockedDemo() {
  return <UploadQueue title="Syncing 3 files" defaultCollapsed items={seed(false).slice(0, 3)} />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<UploadQueue\n  title="${props.title}"${props.defaultCollapsed ? "\n  defaultCollapsed" : ""}\n  items={uploads} // { id, name, size, status, progress, speed, error }\n  onCancel={(id) => uploader.cancel(id)}\n  onRetry={(id) => uploader.retry(id)}\n  onRetryAll={() => uploader.retryFailed()}\n  onRemove={(id) => uploader.remove(id)}\n  onClearFinished={() => uploader.clearDone()}\n/>`,
  propsTable: propDocs<UploadQueueProps>()([
    { name: "items", type: "UploadItem[]", description: "{ id, name, size, status, progress?, speed?, error? }." },
    { name: "onCancel", type: "(id: string) => void", description: "Shows Cancel on queued and running rows." },
    { name: "onRetry", type: "(id: string) => void", description: "Shows Retry on failed rows." },
    { name: "onRemove", type: "(id: string) => void", description: "Shows Remove on finished and failed rows." },
    { name: "onRetryAll", type: "() => void", description: "Shows Retry all when more than one failed." },
    { name: "onClearFinished", type: "() => void", description: "Shows Clear finished once something is done." },
    { name: "title", type: "string", default: '"Uploads"', description: "Heading." },
    { name: "defaultCollapsed", type: "boolean", default: "false", description: "Start showing only the summary." },
  ]),
  keyboard: [{ keys: "Tab", action: "Move through the summary actions and each row's Retry, Cancel or Remove" }],
  a11y: [
    "The summary line is a status region; each running file has a named progressbar.",
    "Row buttons are icon buttons named with the file, e.g. Retry photo.jpg.",
    "The collapse toggle exposes aria-expanded and controls the list.",
  ],
  reducedMotion: "Rows appear and leave without sliding, the list opens without a height animation, and bars jump to their value.",
  examples: [
    { title: "Failed batch", description: "Failures keep their reason until handled.", Demo: FailedDemo },
    { title: "Docked", description: "Collapsed to the summary.", Demo: DockedDemo },
  ],
};
export default item;
