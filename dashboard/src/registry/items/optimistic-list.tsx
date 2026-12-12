import { OptimisticList, type OptimisticItem, type OptimisticListProps, type OptimisticPatch } from "changelui";
import { useEffect, useRef, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  latency: number;
  failRate: number;
  addPosition: NonNullable<OptimisticListProps["addPosition"]>;
  label: string;
};

const defaults: DemoProps = { latency: 900, failRate: 25, addPosition: "end", label: "Launch checklist" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "latency", label: "Latency (ms)", min: 100, max: 4000, step: 100 },
  { type: "number", prop: "failRate", label: "Failure rate (%)", min: 0, max: 100, step: 5 },
  { type: "select", prop: "addPosition", label: "New rows", options: ["end", "start"] },
  { type: "text", prop: "label", label: "Label", maxLength: 30 },
];

const SEED: OptimisticItem[] = [
  { id: "t_101", text: "Freeze the release branch", done: true },
  { id: "t_102", text: "Write the changelog" },
  { id: "t_103", text: "Record the demo video" },
  { id: "t_104", text: "Schedule the announcement post" },
];

interface Request {
  id: number;
  method: "POST" | "PATCH" | "DELETE";
  path: string;
  status: number | null;
  ms: number;
}

const ERRORS = ["Network error", "Server timed out", "Conflict: edited elsewhere"];

/** A fake API with latency, a failure rate and a request log. */
function useFakeServer(latency: number, failRate: number) {
  const [log, setLog] = useState<Request[]>([]);
  const seq = useRef(0);
  const nextId = useRef(200);
  const settings = useRef({ latency, failRate });
  useEffect(() => {
    settings.current = { latency, failRate };
  }, [latency, failRate]);
  function send<T>(method: Request["method"], path: string, ok: () => T): Promise<T> {
    const id = ++seq.current;
    const { latency: base, failRate: rate } = settings.current;
    const ms = Math.round(base * (0.6 + Math.random() * 0.8));
    setLog((l) => [{ id, method, path, status: null, ms }, ...l].slice(0, 5));
    return new Promise<T>((resolve, reject) => {
      window.setTimeout(() => {
        const fail = Math.random() * 100 < rate;
        const status = fail ? (method === "PATCH" ? 409 : 503) : method === "POST" ? 201 : method === "DELETE" ? 204 : 200;
        setLog((l) => l.map((r) => (r.id === id ? { ...r, status } : r)));
        if (fail) reject(new Error(ERRORS[id % ERRORS.length]));
        else resolve(ok());
      }, ms);
    });
  }
  return {
    log,
    onCreate: (text: string) => send("POST", "/tasks", () => ({ id: `t_${++nextId.current}`, text })),
    onUpdate: (item: OptimisticItem, patch: OptimisticPatch) => send("PATCH", `/tasks/${item.id}`, () => ({ ...item, ...patch })),
    onDelete: (item: OptimisticItem) => send("DELETE", `/tasks/${item.id}`, () => undefined),
  };
}

function RequestLog({ log }: { log: readonly Request[] }) {
  return (
    <div className="rounded-pui-lg border border-dashed border-pui-border bg-pui-muted/40 px-3 py-2 font-mono text-[0.6875rem] leading-5">
      <div className="mb-0.5 flex justify-between font-sans text-xs">
        <span className="font-semibold text-pui-foreground">Network</span>
        <span className="text-pui-muted-foreground">the UI never waits for these</span>
      </div>
      {log.length === 0 ? <div className="text-pui-muted-foreground">Add, check, edit (double-click) or delete a row.</div> : null}
      {log.map((r) => (
        <div key={r.id} className="flex gap-2">
          <span className="w-12 shrink-0 font-semibold text-pui-foreground">{r.method}</span>
          <span className="min-w-0 flex-1 truncate text-pui-muted-foreground">{r.path}</span>
          <span className={r.status === null ? "text-pui-muted-foreground" : r.status >= 400 ? "text-pui-danger-text" : "text-pui-success-text"}>
            {r.status === null ? "pending…" : `${r.status} · ${r.ms}ms`}
          </span>
        </div>
      ))}
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const server = useFakeServer(props.latency, props.failRate);
  const [items, setItems] = useState<OptimisticItem[]>(SEED);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <OptimisticList
        label={props.label}
        items={items}
        onItemsChange={setItems}
        onCreate={server.onCreate}
        onUpdate={server.onUpdate}
        onDelete={server.onDelete}
        addPosition={props.addPosition}
        placeholder="Add a task…"
      />
      <RequestLog log={server.log} />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72 origin-top scale-90">
      <OptimisticList label="Tasks" defaultItems={SEED.slice(0, 3)} onUpdate={async () => undefined} />
    </div>
  );
}

/** Every request fails: the add stays visible in red with the reason, Retry and Discard. */
function OfflineDemo() {
  const offline = () => new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("You're offline")), 700));
  const ref = useRef<HTMLDivElement | null>(null);
  // Demo only: submit one item through the real composer so the failed state shows on its own.
  useEffect(() => {
    const form = ref.current?.querySelector("form");
    const input = form?.querySelector("input");
    if (!form || !input) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "Call the caterer about allergies");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const t = window.setTimeout(() => form.requestSubmit(), 0);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <OptimisticList
      ref={ref}
      label="Party prep (offline)"
      defaultItems={[
        { id: "p1", text: "Book the rooftop", done: true },
        { id: "p2", text: "Order 40 chairs" },
      ]}
      onCreate={offline}
      onUpdate={offline}
      onDelete={offline}
      errorText={(error) => (error instanceof Error ? error.message : "Couldn't save")}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [tasks, setTasks] = useState<OptimisticItem[]>(initial);\n\n<OptimisticList\n  label="${props.label}"\n  items={tasks}\n  onItemsChange={setTasks}        // confirmed list after each success\n  onCreate={(text) => api.post("/tasks", { text })}  // resolve with { id, text }\n  onUpdate={(task, patch) => api.patch(\`/tasks/\${task.id}\`, patch)}\n  onDelete={(task) => api.delete(\`/tasks/\${task.id}\`)}${props.addPosition !== "end" ? `\n  addPosition="${props.addPosition}"` : ""}\n/>`,
  propsTable: propDocs<OptimisticListProps>()([
    { name: "items", type: "OptimisticItem[]", description: "Confirmed { id, text, done? } items (or defaultItems)." },
    { name: "onItemsChange", type: "(items) => void", description: "The confirmed list after a request succeeds." },
    { name: "onCreate", type: "(text) => Promise<OptimisticItem>", description: "Saves a new row; resolve with the saved item and its real id. Shows the composer." },
    { name: "onUpdate", type: "(item, patch) => Promise<OptimisticItem | void>", description: "Saves an edit or check; superseded responses are ignored." },
    { name: "onDelete", type: "(item) => Promise<unknown>", description: "Deletes; the row hides at once and comes back if it fails." },
    { name: "addPosition", type: '"start" | "end"', default: '"end"', description: "Where new rows appear." },
    { name: "errorText", type: "(error, action) => string", description: "Reason shown on a failed row. Default: the Error message." },
    { name: "renderItem", type: "(item, state) => ReactNode", description: "Custom row text; state has status, failedAction and error." },
    { name: "label", type: "string", default: '"Items"', description: "Heading and list name." },
    { name: "placeholder", type: "string", default: '"Add an item…"', description: "Composer placeholder (and its label)." },
    { name: "emptyText", type: "ReactNode", default: '"Nothing here yet."', description: "Shown with no rows." },
  ]),
  keyboard: [
    { keys: "Enter (composer)", action: "Add the item; focus stays for the next one" },
    { keys: "Space (checkbox)", action: "Toggle done, saved in the background" },
    { keys: "Tab", action: "Edit, Delete, then Retry and Discard on a failed row" },
    { keys: "Enter / Escape (editing)", action: "Save / cancel; leaving the field saves" },
  ],
  a11y: [
    "Saving rows are aria-busy; a failed row's reason and actions are in a role=alert.",
    "A polite status announces adds, saves, deletes and failures with the item's text.",
    "Every action button names the item it acts on.",
  ],
  reducedMotion: "Rows fade in and out without collapsing, and the saving shimmer is off (the spinner stays).",
  examples: [{ title: "Offline", description: "Every request fails: the row stays, red, with the reason, Retry and Discard.", Demo: OfflineDemo }],
};

export default item;
