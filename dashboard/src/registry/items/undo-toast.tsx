import { Button, UndoToaster, useUndo, type UndoOptions, type UndoToasterProps } from "changelui";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  seconds: number;
  merge: boolean;
  failCommits: boolean;
  place: "center" | "left" | "right" | "top";
};

const PLACES: Record<DemoProps["place"], NonNullable<UndoToasterProps["position"]>> = {
  center: "bottom-center",
  left: "bottom-left",
  right: "bottom-right",
  top: "top-center",
};

const defaults: DemoProps = { seconds: 6, merge: true, failCommits: false, place: "center" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "seconds", label: "Undo window (s)", min: 3, max: 15, step: 1 },
  { type: "boolean", prop: "merge", label: "Merge repeats" },
  { type: "boolean", prop: "failCommits", label: "Server rejects" },
  { type: "select", prop: "place", label: "Position", options: ["center", "left", "right", "top"] },
];

interface FileRow {
  id: string;
  name: string;
  size: string;
  kind: "pdf" | "sheet" | "image" | "doc";
}

const FILES: FileRow[] = [
  { id: "f1", name: "Q3 roadmap.pdf", size: "2.4 MB", kind: "pdf" },
  { id: "f2", name: "Pricing experiments.xlsx", size: "860 KB", kind: "sheet" },
  { id: "f3", name: "Hero shot v4.png", size: "5.1 MB", kind: "image" },
  { id: "f4", name: "Launch checklist.docx", size: "120 KB", kind: "doc" },
  { id: "f5", name: "Board deck final FINAL.pdf", size: "9.8 MB", kind: "pdf" },
  { id: "f6", name: "Customer interviews.docx", size: "340 KB", kind: "doc" },
];

const KIND_STYLE: Record<FileRow["kind"], string> = {
  pdf: "bg-pui-danger/12 text-pui-danger-text",
  sheet: "bg-pui-success/12 text-pui-success-text",
  image: "bg-pui-info/12 text-pui-info-text",
  doc: "bg-pui-primary/12 text-pui-primary-text",
};

function TrashGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
    </svg>
  );
}

interface LogLine {
  id: number;
  text: string;
  ok: boolean;
}

let logSeq = 0;

function Preview({ props }: { props: DemoProps }) {
  const scope = "undo-preview";
  const { schedule } = useUndo(scope);
  const [files, setFiles] = useState(FILES);
  const [log, setLog] = useState<LogLine[]>([]);
  const push = (text: string, ok: boolean) => setLog((l) => [{ id: ++logSeq, text, ok }, ...l].slice(0, 4));

  const remove = (file: FileRow) => {
    const index = files.findIndex((f) => f.id === file.id);
    setFiles((list) => list.filter((f) => f.id !== file.id));
    const options: Omit<UndoOptions, "scope"> = {
      group: props.merge ? "delete-files" : undefined,
      label: props.merge ? (n: number) => (n === 1 ? `Deleted “${file.name}”` : `Deleted ${n} files`) : `Deleted “${file.name}”`,
      durationMs: props.seconds * 1000,
      undo: () =>
        setFiles((list) => {
          if (list.some((f) => f.id === file.id)) return list;
          const next = [...list];
          next.splice(Math.min(index, next.length), 0, file);
          return next;
        }),
      commit: () =>
        new Promise<void>((resolve, reject) => {
          window.setTimeout(() => {
            if (props.failCommits) {
              push(`DELETE /files/${file.id} → 403 Forbidden`, false);
              reject(new Error("Forbidden"));
            } else {
              push(`DELETE /files/${file.id} → 204`, true);
              resolve();
            }
          }, 400);
        }),
      errorLabel: (failed, count) => (count === 1 ? `Couldn't delete “${file.name}”. It's back.` : `Couldn't delete ${failed} of ${count} files. They're back.`),
    };
    schedule(options);
  };

  return (
    <div className="relative flex min-h-[460px] w-full max-w-2xl flex-col gap-3 pb-20">
      <div className="overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface shadow-pui-sm">
        <div className="flex items-center justify-between gap-3 border-b border-pui-border px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-pui-foreground">Shared drive</h3>
            <p className="text-xs text-pui-muted-foreground">No confirm dialogs. Delete, then undo within {props.seconds}s.</p>
          </div>
          <Button size="sm" variant="outline" tone="neutral" onClick={() => setFiles(FILES)}>
            Reset
          </Button>
        </div>
        <ul className="divide-y divide-pui-border">
          <AnimatePresence initial={false}>
            {files.map((file) => (
              <motion.li
                key={file.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 34 }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-3 px-4 py-2.5">
                  <span className={`inline-flex h-7 w-10 shrink-0 items-center justify-center rounded-pui-md text-[0.625rem] font-bold uppercase ${KIND_STYLE[file.kind]}`}>
                    {file.name.split(".").pop()}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-pui-foreground">{file.name}</span>
                  <span className="hidden text-xs text-pui-muted-foreground tabular-nums sm:inline">{file.size}</span>
                  <Button size="sm" variant="ghost" tone="neutral" aria-label={`Delete ${file.name}`} onClick={() => remove(file)}>
                    <TrashGlyph />
                  </Button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
          {files.length === 0 ? <li className="px-4 py-8 text-center text-sm text-pui-muted-foreground">Drive is empty.</li> : null}
        </ul>
      </div>
      <div className="rounded-pui-lg border border-dashed border-pui-border bg-pui-muted/40 px-3 py-2 font-mono text-[0.6875rem] leading-5">
        <div className="mb-0.5 font-sans text-xs font-semibold text-pui-foreground">Server requests</div>
        {log.length === 0 ? <div className="text-pui-muted-foreground">Nothing sent yet. Requests go out when the window ends.</div> : null}
        {log.map((line) => (
          <div key={line.id} className={line.ok ? "text-pui-success-text" : "text-pui-danger-text"}>
            {line.text}
          </div>
        ))}
      </div>
      <UndoToaster scope={scope} strategy="absolute" position={PLACES[props.place]} />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex min-w-72 items-center gap-2.5 rounded-pui-xl bg-pui-foreground py-2 ps-3 pe-2 text-sm text-pui-background shadow-pui-lg">
      <span className="relative inline-flex size-7 items-center justify-center">
        <svg viewBox="0 0 28 28" className="absolute inset-0 size-7 -rotate-90">
          <circle cx="14" cy="14" r="11" fill="none" strokeWidth="2.5" className="stroke-pui-background/20" />
          <circle cx="14" cy="14" r="11" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="69.1" strokeDashoffset="24" className="stroke-pui-background" />
        </svg>
        <span className="relative text-[0.6875rem] font-semibold">4</span>
      </span>
      <span className="flex-1 font-medium">Deleted 3 files</span>
      <span className="rounded-pui-md px-2.5 py-1 font-semibold">Undo</span>
    </div>
  );
}

const THREADS = [
  { id: "t1", from: "Billing", subject: "Your invoice for October is ready" },
  { id: "t2", from: "Maya (Design)", subject: "Re: hero illustration feedback" },
  { id: "t3", from: "Status", subject: "Scheduled maintenance on Sunday 02:00 UTC" },
  { id: "t4", from: "Leo", subject: "Lunch on Thursday?" },
];

/** Archiving several threads in a row merges into one toast and one window. */
function InboxDemo() {
  const scope = "undo-inbox";
  const { schedule, records } = useUndo(scope);
  const [threads, setThreads] = useState(THREADS);
  const archive = (thread: (typeof THREADS)[number]) => {
    setThreads((list) => list.filter((t) => t.id !== thread.id));
    schedule({
      group: "archive",
      label: (n) => (n === 1 ? "Conversation archived" : `${n} conversations archived`),
      durationMs: 8000,
      commit: () => undefined,
      undo: () => setThreads((list) => THREADS.filter((t) => t.id === thread.id || list.some((x) => x.id === t.id))),
    });
  };
  return (
    <div className="relative flex min-h-80 w-full flex-col pb-20">
      <ul className="overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
        <AnimatePresence initial={false}>
          {threads.map((t) => (
            <motion.li key={t.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 40 }} className="flex items-center gap-3 border-b border-pui-border px-3 py-2.5 last:border-b-0">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-pui-foreground">{t.from}</div>
                <div className="truncate text-xs text-pui-muted-foreground">{t.subject}</div>
              </div>
              <Button size="sm" variant="outline" tone="neutral" onClick={() => archive(t)}>
                Archive
              </Button>
            </motion.li>
          ))}
        </AnimatePresence>
        {threads.length === 0 ? <li className="px-3 py-6 text-center text-sm text-pui-muted-foreground">Inbox zero.</li> : null}
      </ul>
      <p className="mt-2 text-xs text-pui-muted-foreground">{records.length ? "Hover the toast to pause the timer." : "Archive a few in a row."}</p>
      <UndoToaster scope={scope} strategy="absolute" hotkey={false} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `// Once, near the app root:\n<UndoToaster${props.place !== "center" ? ` position="${PLACES[props.place]}"` : ""} />\n\n// Anywhere (no confirm dialog):\nfunction deleteFile(file) {\n  removeFromList(file.id); // optimistic\n  undoable({\n    ${props.merge ? `group: "delete-files",\n    label: (n) => (n === 1 ? \`Deleted “\${file.name}”\` : \`Deleted \${n} files\`),` : "label: `Deleted “${file.name}”`,"}\n    durationMs: ${props.seconds * 1000},\n    undo: () => restoreToList(file),\n    commit: () => api.deleteFile(file.id), // runs when the window ends\n  });\n}\n\n// Or bound to a scope inside a component:\nconst { schedule, undo, records } = useUndo();`,
  propsTable: [
    { name: "undoable(options)", type: "(UndoOptions) => string", description: "Shows the toast and defers commit; returns the toast id (shared when merged). Also undoable.undo(id?), .commit(id?), .dismiss(id)." },
    ...propDocs<UndoOptions>()([
    { name: "label", type: "ReactNode | (count) => ReactNode", required: true, description: "What happened; the function form gets the merged count." },
    { name: "commit", type: "() => void | Promise", required: true, description: "The real change, run when the window ends, on Dismiss, or on pagehide." },
    { name: "undo", type: "() => void", required: true, description: "Restores the optimistic change; also runs if commit rejects." },
    { name: "group", type: "string", description: "Pending actions with the same group merge and restart the window." },
    { name: "durationMs", type: "number", default: "6000", description: "Undo window." },
    { name: "errorLabel", type: "ReactNode | (failed, count) => ReactNode", description: "Shown after a failed commit was rolled back." },
    { name: "scope", type: "string", default: '"default"', description: "Which UndoToaster shows it (useUndo(scope) binds it)." },
    ]),
    ...propDocs<UndoToasterProps>()([
    { name: "position", type: '"bottom-center" | "bottom-left" | "bottom-right" | "top-center"', default: '"bottom-center"', description: "UndoToaster: UndoToaster placement." },
    { name: "strategy", type: '"fixed" | "absolute"', default: '"fixed"', description: "UndoToaster: Portal to the body, or render inside the nearest positioned box." },
    { name: "hotkey", type: "boolean", default: "true", description: "UndoToaster: Mod+Z undoes the newest pending action outside text fields." },
    { name: "max", type: "number", default: "3", description: "UndoToaster: Toasts shown at once; older ones keep their timers." },
    ]),
  ],
  keyboard: [
    { keys: "⌘Z / Ctrl+Z", action: "Undo the newest pending action (not while typing in a field)" },
    { keys: "Tab", action: "Reach Undo and Dismiss; focus pauses the countdown" },
    { keys: "Enter / Space", action: "Undo, or Dismiss to commit now" },
  ],
  a11y: [
    "The toasts live in a labelled region with a polite status that reads the label and how long Undo is available.",
    "The countdown pauses while the pointer or focus is inside, and while the tab is hidden.",
    "Undo carries aria-keyshortcuts; Dismiss says it keeps the change.",
    "A rolled-back failure is announced with its message.",
  ],
  reducedMotion: "Toasts fade without sliding or scaling; the ring doesn't drain but the seconds still count down.",
  examples: [{ title: "Merged archive", description: "Repeated archives become one toast with a fresh window; Undo restores them all.", Demo: InboxDemo }],
};

export default item;
