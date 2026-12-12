import { Button, ConnectionStatus, type ConnectionStatusProps } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  state: "offline" | "unreachable";
  pending: number;
  retry: boolean;
};
const defaults: DemoProps = { state: "offline", pending: 3, retry: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "state", label: "State", options: ["offline", "unreachable"] },
  { type: "number", prop: "pending", label: "Queued changes", min: 0, max: 40, step: 1 },
  { type: "boolean", prop: "retry", label: "Retry countdown" },
];
/** A retry time that rolls forward every `everyMs`, like a real backoff loop. */
function useRollingRetry(enabled: boolean, everyMs: number) {
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const roll = () => setAt(Date.now() + everyMs);
    const first = window.setTimeout(roll, 0);
    const timer = window.setInterval(roll, everyMs);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [enabled, everyMs]);
  return enabled ? at : null;
}
function Preview({ props }: { props: DemoProps }) {
  const nextRetryAt = useRollingRetry(props.retry, 12_000);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-sm text-pui-muted-foreground">
        <p className="m-0 font-medium text-pui-foreground">Q3 planning notes</p>
        <p className="m-0 mt-1">Edits keep working offline and sync when the connection returns.</p>
      </div>
      <ConnectionStatus
        position="inline"
        online={props.state !== "offline"}
        reachable={props.state !== "unreachable"}
        pending={props.pending}
        nextRetryAt={nextRetryAt}
        onRetry={() => undefined}
      />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <ConnectionStatus position="inline" online={false} pending={3} />
    </div>
  );
}
/** Full cycle: go offline, queue edits, come back and see the sync confirmation. */
function CycleDemo() {
  const [online, setOnline] = useState(true);
  const [queued, setQueued] = useState(0);
  const [synced, setSynced] = useState(0);
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          tone="neutral"
          onClick={() => {
            if (online) {
              setOnline(false);
            } else {
              setSynced(queued);
              setQueued(0);
              setOnline(true);
            }
          }}
        >
          {online ? "Go offline" : "Reconnect"}
        </Button>
        <Button size="sm" variant="soft" disabled={online} onClick={() => setQueued((q) => q + 1)}>
          Make an edit
        </Button>
      </div>
      <ConnectionStatus position="inline" online={online} pending={queued} syncedCount={synced} onRetry={() => undefined} />
    </div>
  );
}
/** Online but the API is down: danger tone, retry countdown and Retry now. */
function ServerDemo() {
  const [up, setUp] = useState(false);
  const nextRetryAt = useRollingRetry(!up, 8_000);
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
      <ConnectionStatus position="inline" reachable={up} pending={1} nextRetryAt={nextRetryAt} syncedCount={1} onRetry={() => setUp(true)} confirmMs={2500} />
      {up ? (
        <Button size="sm" variant="ghost" tone="neutral" className="self-start" onClick={() => setUp(false)}>
          Take the server down again
        </Button>
      ) : null}
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `// Leave "online" out to follow the browser's online/offline events.\n<ConnectionStatus\n  ${[
      props.state === "unreachable" ? "reachable={serverUp}" : null,
      `pending={queue.length}`,
      props.retry ? "nextRetryAt={retry.nextAt}" : null,
      "onRetry={retry.now}",
      "syncedCount={lastSync.count}",
    ]
      .filter(Boolean)
      .join("\n  ")}\n/>`,
  propsTable: propDocs<ConnectionStatusProps>()([
    { name: "online", type: "boolean", default: "browser online state", description: "Device has a network. Left out, it follows online/offline events after mount." },
    { name: "reachable", type: "boolean", default: "true", description: "Your server answers; false shows \"Can't reach the server\"." },
    { name: "pending", type: "number", default: "0", description: "Changes queued on the device." },
    { name: "nextRetryAt", type: "number | null", description: "Epoch ms of the next automatic retry: countdown and draining bar." },
    { name: "onRetry", type: "() => void", description: "Adds a Retry now button." },
    { name: "syncedCount", type: "number", description: "Count for the \"Back online, N changes synced\" confirmation." },
    { name: "confirmMs", type: "number", default: "3000", description: "How long the confirmation stays, in ms." },
    { name: "position", type: '"top" | "bottom" | "inline"', default: '"bottom"', description: "Fixed to the viewport, or in flow." },
    { name: "onStateChange", type: "(state) => void", description: "online, offline, unreachable or restored." },
    { name: "offlineLabel", type: "string", default: '"You\'re offline"', description: "Offline title." },
    { name: "unreachableLabel", type: "string", default: '"Can\'t reach the server"', description: "Server-down title." },
    { name: "retryLabel", type: "string", default: '"Retry now"', description: "Retry button copy." },
  ]),
  a11y: [
    'The banner sits in a polite role="status" live region, so going offline and coming back are announced without moving focus.',
    "State is written out (\"You're offline\", \"Back online\"), never shown by color alone; the queued badge repeats text that is already announced, so it is hidden from screen readers.",
  ],
  reducedMotion: "The banner fades without sliding, the pulsing ring around the icon is off, and the countdown bar steps instead of easing.",
  examples: [
    { title: "Offline round trip", description: "Go offline, queue edits, reconnect to see the sync confirmation fold away.", Demo: CycleDemo },
    { title: "Server unreachable", description: "Online but the API is down: retry countdown and Retry now.", Demo: ServerDemo },
  ],
};
export default item;
