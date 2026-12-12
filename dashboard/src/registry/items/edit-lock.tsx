import { EditLock, type EditLockProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { idleMinutes: number; editingMinutes: number; readOnly: boolean };
const defaults: DemoProps = { idleMinutes: 7, editingMinutes: 24, readOnly: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "idleMinutes", label: "Holder idle (min)", min: 0, max: 30, step: 1 },
  { type: "number", prop: "editingMinutes", label: "Editing for (min)", min: 1, max: 120, step: 1 },
  { type: "boolean", prop: "readOnly", label: "View read-only" },
];

const LOADED_AT = Date.now();
const ago = (min: number) => LOADED_AT - min * 60000;

function Preview({ props }: { props: DemoProps }) {
  const [log, setLog] = useState<string>("No action yet");
  const editing = Math.max(props.editingMinutes, props.idleMinutes);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <EditLock
        holder={{ name: "Maya Chen", since: ago(editing), lastActiveAt: ago(props.idleMinutes) }}
        onViewReadOnly={props.readOnly ? () => setLog("Opened read-only") : undefined}
        onRequest={() => setLog("Sent an access request to Maya")}
        onTakeOver={() => setLog("You are now editing")}
      />
      <div className="rounded-pui-lg border border-pui-border bg-pui-surface p-4 text-sm text-pui-foreground opacity-70">
        <p className="m-0 text-xs text-pui-muted-foreground">Invoice INV-2041</p>
        <p className="m-0 mt-1 font-medium">Northwind Traders · $12,480.00</p>
      </div>
      <p className="m-0 text-xs text-pui-muted-foreground" aria-live="polite">
        {log}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-96">
      <EditLock holder={{ name: "Sam Ortiz", since: ago(12) }} />
    </div>
  );
}

/** The holder is still typing, so Take over stays locked. */
function ActiveDemo() {
  return <EditLock holder={{ name: "Jonas Weber", since: ago(3), lastActiveAt: ago(0) }} requested />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<EditLock\n  holder={{ name: lock.user.name, since: lock.startedAt, lastActiveAt: lock.lastSeenAt }}${props.idleMinutes !== 5 ? "\n  idleAfterMs={5 * 60_000}" : ""}${props.readOnly ? "\n  onViewReadOnly={() => setMode(\"read\")}" : ""}\n  onRequest={() => api.requestLock(id)}\n  onTakeOver={() => api.takeLock(id)}\n/>`,
  propsTable: propDocs<EditLockProps>()([
    { name: "holder", type: "{ name; since; lastActiveAt? }", description: "Who holds the lock and when they were last active (Date or ms)." },
    { name: "idleAfterMs", type: "number", default: "300000", description: "Idle time after which Take over unlocks." },
    { name: "onRequest", type: "() => void", description: "Request access; the button then reads “Asked <name>”." },
    { name: "onViewReadOnly", type: "() => void", description: "Shows View read-only when set." },
    { name: "onTakeOver", type: "() => void", description: "Fires after the inline confirm." },
    { name: "requested", type: "boolean", description: "Restores a pending request from the server." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Reach View read-only, Request access and Take over" },
    { keys: "Enter / Space", action: "Take over opens the confirm with focus on Take over editing" },
    { keys: "Esc", action: "Closes the confirm and returns focus to Take over" },
  ],
  a11y: [
    "A region named “<name> is editing”.",
    "While the holder is active, Take over is disabled and described by when it becomes available.",
    "Presence is shown as text (Active now / Idle for…), not just the dot color.",
  ],
  reducedMotion: "The presence pulse stops and the confirm row opens without animating height.",
  examples: [{ title: "Holder active", description: "Request already sent; take over locked.", Demo: ActiveDemo, wide: true }],
};

export default item;
