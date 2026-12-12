import { TaskTray, type TaskTrayProps, type TaskTrayTask } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { collapsed: boolean; failOne: boolean };
const defaults: DemoProps = { collapsed: false, failOne: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "collapsed", label: "Start collapsed" },
  { type: "boolean", prop: "failOne", label: "One upload fails" },
];
const seed = (failOne: boolean): TaskTrayTask[] => [
  { id: "1", title: "Q3 board deck.pdf", status: "running", progress: 35 },
  { id: "2", title: "Product shots.zip", status: "running", progress: 10 },
  { id: "3", title: "Customer list.csv", status: failOne ? "error" : "done", detail: failOne ? "Connection lost. Try again." : undefined },
  { id: "4", title: "Brand guidelines.fig", status: "queued" },
];
function UploadDemo({ props }: { props: DemoProps }) {
  const [tasks, setTasks] = useState(() => seed(props.failOne));
  useEffect(() => {
    const t = setInterval(() => {
      setTasks((list) => {
        let startNext = !list.some((x) => x.status === "running");
        return list.map((x) => {
          if (x.status === "running") {
            const p = Math.min(100, (x.progress ?? 0) + 4 + Math.round(Math.random() * 6));
            return p >= 100 ? { ...x, status: "done", progress: 100, detail: undefined } : { ...x, progress: p };
          }
          if (x.status === "queued" && startNext) {
            startNext = false;
            return { ...x, status: "running", progress: 0 };
          }
          return x;
        });
      });
    }, 500);
    return () => clearInterval(t);
  }, []);
  return (
    <TaskTray
      key={String(props.collapsed)}
      position="inline"
      tasks={tasks}
      noun={["upload", "uploads"]}
      defaultCollapsed={props.collapsed}
      onCancel={(id) => setTasks((l) => l.map((x) => (x.id === id ? { ...x, status: "canceled" } : x)))}
      onRetry={(id) => setTasks((l) => l.map((x) => (x.id === id ? { ...x, status: "running", progress: 0, detail: undefined } : x)))}
      onClear={() => setTasks((l) => l.filter((x) => x.status === "running" || x.status === "queued"))}
      onClose={() => setTasks(seed(props.failOne))}
    />
  );
}
function Preview({ props }: { props: DemoProps }) {
  return <UploadDemo key={String(props.failOne)} props={props} />;
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-44 flex-col gap-1 rounded-pui-lg border border-pui-border bg-pui-surface p-2 text-[0.6rem] shadow-pui-md">
      <span className="font-semibold text-pui-surface-foreground">2 uploads in progress</span>
      {[70, 30].map((v) => (
        <span key={v} className="h-1 overflow-hidden rounded-pui-full bg-pui-muted">
          <span className="block h-full rounded-pui-full bg-pui-primary" style={{ width: `${v}%` }} />
        </span>
      ))}
    </div>
  );
}
function ExportsDemo() {
  return (
    <TaskTray
      position="inline"
      noun={["export", "exports"]}
      tasks={[
        { id: "a", title: "Invoices 2025.xlsx", status: "done", detail: "Ready to download" },
        { id: "b", title: "Audit log.csv", status: "done", detail: "4,812 rows" },
      ]}
      onClear={() => undefined}
      onClose={() => undefined}
    />
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: () =>
    `<TaskTray\n  tasks={uploads}\n  noun={["upload", "uploads"]}\n  onCancel={cancelUpload}\n  onRetry={retryUpload}\n  onClear={clearFinished}\n/>`,
  propsTable: propDocs<TaskTrayProps>()([
    { name: "tasks", type: "TaskTrayTask[]", required: true, description: "{ id, title, status, progress?, detail?, icon? }; status is queued, running, done, error or canceled." },
    { name: "onCancel", type: "(id) => void", description: "Cancel button on hover or focus of unfinished tasks." },
    { name: "onRetry", type: "(id) => void", description: "Retry button on failed tasks." },
    { name: "onClear", type: "() => void", description: "Shows Clear once some tasks are finished." },
    { name: "onClose", type: "() => void", description: "Close button once everything is finished." },
    { name: "collapsed", type: "boolean", description: "Controlled header-only state." },
    { name: "defaultCollapsed", type: "boolean", default: "false", description: "Start collapsed." },
    { name: "onCollapsedChange", type: "(collapsed: boolean) => void", description: "Called when the list is shown or hidden." },
    { name: "position", type: '"fixed" | "inline"', default: '"fixed"', description: "Dock to the bottom-right corner or stay in flow." },
    { name: "noun", type: "[string, string]", default: '["task", "tasks"]', description: "Singular and plural for the summary line." },
  ]),
  a11y: [
    "The tray is a region named “Background tasks”; the summary line is a polite live region.",
    "The collapse toggle carries aria-expanded and aria-controls; each row has a hidden status word and named Cancel or Retry buttons.",
  ],
  reducedMotion: "The list opens and closes with a fade, rows appear without sliding, and spinners stop spinning.",
  examples: [{ title: "Finished exports", description: "All done: Clear and Close appear.", Demo: ExportsDemo }],
};
export default item;
