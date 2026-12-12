import { SaveStatus, type SaveState, type SaveStatusProps } from "changelui";
import { useEffect, useRef, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  state: SaveState;
  size: NonNullable<SaveStatusProps["size"]>;
  pending: number;
  retry: boolean;
};
const defaults: DemoProps = { state: "saved", size: "md", pending: 2, retry: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "state", label: "State", options: ["idle", "dirty", "saving", "saved", "offline", "error"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
  { type: "number", prop: "pending", label: "Pending edits", min: 0, max: 9, step: 1 },
  { type: "boolean", prop: "retry", label: "Retry button" },
];
const LOADED = Date.now();

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-lg overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
      <div className="flex items-center justify-between gap-3 border-b border-pui-border px-4 py-2.5">
        <span className="truncate text-sm font-medium text-pui-surface-foreground">Q3 launch plan</span>
        <SaveStatus
          state={props.state}
          size={props.size}
          pending={props.pending}
          savedAt={LOADED - 2 * 60_000}
          error="The server took too long to answer."
          onRetry={props.retry ? () => {} : undefined}
        />
      </div>
      <div className="space-y-2 px-4 py-4">
        <div className="h-3 w-3/4 rounded-pui-full bg-pui-muted" />
        <div className="h-3 w-full rounded-pui-full bg-pui-muted" />
        <div className="h-3 w-5/6 rounded-pui-full bg-pui-muted" />
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <SaveStatus state="saved" savedAt={LOADED - 60_000} />
    </div>
  );
}

/** Real debounced autosave: type, pause 800 ms, it saves. Every fifth save fails. */
function AutosaveDemo() {
  const [text, setText] = useState("Kickoff is Tuesday. Bring the draft roadmap.");
  const [state, setState] = useState<SaveState>("idle");
  const [savedAt, setSavedAt] = useState<number>();
  const count = useRef(0);
  const timer = useRef<number>(0);
  const first = useRef(true);
  const save = () => {
    setState("saving");
    count.current += 1;
    const fail = count.current % 5 === 0;
    window.setTimeout(() => {
      if (fail) setState("error");
      else {
        setState("saved");
        setSavedAt(Date.now());
      }
    }, 900);
  };
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setState("dirty");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(save, 800);
    return () => window.clearTimeout(timer.current);
  }, [text]);
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2">
      <div className="flex items-center justify-between">
        <label htmlFor="autosave-notes" className="text-sm font-medium text-pui-foreground">
          Meeting notes
        </label>
        <SaveStatus state={state} savedAt={savedAt} size="sm" error="Network timeout" onRetry={save} />
      </div>
      <textarea
        id="autosave-notes"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        className="resize-none rounded-pui-lg border border-pui-input bg-pui-background px-3 py-2 text-sm text-pui-foreground outline-hidden focus-visible:outline-2 focus-visible:outline-pui-ring"
      />
    </div>
  );
}

/** Offline queue: edits pile up locally and flush when the connection returns. */
function OfflineDemo() {
  const [online, setOnline] = useState(true);
  const [queued, setQueued] = useState(0);
  const [state, setState] = useState<SaveState>("saved");
  const [savedAt, setSavedAt] = useState(() => LOADED - 30_000);
  const edit = () => {
    if (online) {
      setState("saving");
      window.setTimeout(() => {
        setState("saved");
        setSavedAt(Date.now());
      }, 600);
    } else {
      setQueued((q) => q + 1);
      setState("offline");
    }
  };
  const toggle = () => {
    const next = !online;
    setOnline(next);
    if (next && queued) {
      setState("saving");
      window.setTimeout(() => {
        setQueued(0);
        setState("saved");
        setSavedAt(Date.now());
      }, 900);
    } else if (!next) setState("offline");
  };
  const btn =
    "rounded-pui-md border border-pui-border px-2.5 py-1 text-xs font-medium text-pui-foreground hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-pui-ring";
  return (
    <div className="mx-auto flex w-full max-w-md flex-wrap items-center justify-between gap-3">
      <SaveStatus state={state} savedAt={savedAt} pending={queued} />
      <div className="flex gap-2">
        <button type="button" className={btn} onClick={edit}>
          Make an edit
        </button>
        <button type="button" className={btn} onClick={toggle} aria-pressed={!online}>
          {online ? "Go offline" : "Reconnect"}
        </button>
      </div>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<SaveStatus\n  state={saveState} // "idle" | "dirty" | "saving" | "saved" | "offline" | "error"\n  savedAt={lastSavedAt}${p.pending ? "\n  pending={queue.length}" : ""}\n  error={lastError?.message}${p.retry ? "\n  onRetry={flush}" : ""}${p.size !== "md" ? `\n  size="${p.size}"` : ""}\n/>`,
  propsTable: propDocs<SaveStatusProps>()([
    { name: "state", type: '"idle" | "dirty" | "saving" | "saved" | "offline" | "error"', required: true, description: "Where the save is." },
    { name: "savedAt", type: "Date | string | number", description: 'Adds a live "2 minutes ago" to Saved.' },
    { name: "error", type: "string", description: "Reason, shown as a tooltip and announced." },
    { name: "onRetry", type: "() => void", description: "Shows Retry in the error and offline states." },
    { name: "pending", type: "number", description: "Queued edits, shown while offline or unsaved." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "Pill size." },
    { name: "labels", type: "Partial<Record<SaveState | \"retry\", string>>", description: "Override any label (translations)." },
  ]),
  a11y: [
    'A polite role="status" region stays mounted and announces each state, including the error reason and pending count.',
    "Retry is a real button with a visible focus ring; icons are decorative.",
  ],
  reducedMotion: "States cross-fade without the slide and scale, and the pill resizes without a layout spring. The saving ring spins slower.",
  examples: [
    { title: "Debounced autosave", description: "Type and pause: Unsaved, Saving, then Saved with a live time. Every fifth save fails so you can try Retry.", Demo: AutosaveDemo },
    { title: "Offline queue", description: "Go offline, make edits and watch the count grow; reconnect to flush.", Demo: OfflineDemo },
  ],
};
export default item;
