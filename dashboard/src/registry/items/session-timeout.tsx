import { Button, SessionTimeout, type SessionEndReason, type SessionTimeoutProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  timeoutSeconds: number;
  warningSeconds: number;
  variant: NonNullable<SessionTimeoutProps["variant"]>;
};
const defaults: DemoProps = { timeoutSeconds: 14, warningSeconds: 10, variant: "inline" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "timeoutSeconds", label: "Idle timeout (s)", min: 5, max: 120, step: 1 },
  { type: "number", prop: "warningSeconds", label: "Warning (s)", min: 3, max: 60, step: 1 },
  { type: "select", prop: "variant", label: "Variant", options: ["inline", "dialog"] },
];
const reasons: Record<SessionEndReason, string> = { idle: "idle timeout", manual: "Sign out button", "other-tab": "another tab" };
/** Demo shell: a fake editor, the guard, and a restart after sign-out. */
function Demo({ timeoutMs, warningMs, variant, channel }: { timeoutMs: number; warningMs: number; variant: DemoProps["variant"]; channel: string }) {
  const [run, setRun] = useState(0);
  const [ended, setEnded] = useState<SessionEndReason | null>(null);
  const [extended, setExtended] = useState(0);
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-sm text-pui-surface-foreground shadow-pui-sm">
        <div className="flex items-center justify-between gap-3">
          <p className="m-0 font-medium">Draft: Release notes 4.2</p>
          <span className="rounded-pui-full bg-pui-muted px-2 py-0.5 text-xs text-pui-muted-foreground">{ended ? "Signed out" : saved ? "Saved" : "Unsaved changes"}</span>
        </div>
        <p className="m-0 mt-2 text-pui-muted-foreground">
          {ended
            ? `Session ended by ${reasons[ended]}. The draft was saved first.`
            : `Stay still: the warning opens after ${Math.round((timeoutMs - warningMs) / 1000)}s without input. Extended ${extended}×.`}
        </p>
        {ended ? (
          <Button
            size="sm"
            className="mt-3"
            onClick={() => {
              setEnded(null);
              setSaved(false);
              setRun((r) => r + 1);
            }}
          >
            Sign in again
          </Button>
        ) : null}
      </div>
      <SessionTimeout
        key={run}
        timeoutMs={timeoutMs}
        warningMs={warningMs}
        variant={variant}
        channel={channel}
        disabled={ended != null}
        onExtend={() => setExtended((n) => n + 1)}
        onBeforeTimeout={() => setSaved(true)}
        onTimeout={setEnded}
      />
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const warningSeconds = Math.min(props.warningSeconds, props.timeoutSeconds - 1);
  return <Demo key={`${props.timeoutSeconds}-${warningSeconds}-${props.variant}`} timeoutMs={props.timeoutSeconds * 1000} warningMs={warningSeconds * 1000} variant={props.variant} channel="pui-session-demo" />;
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-60 items-center gap-3 rounded-pui-xl border border-pui-warning/40 bg-pui-surface p-3 text-xs text-pui-surface-foreground shadow-pui-md">
      <svg viewBox="0 0 40 40" className="size-10 shrink-0 -rotate-90">
        <circle cx="20" cy="20" r="16" fill="none" strokeWidth="4" className="stroke-pui-muted" />
        <circle cx="20" cy="20" r="16" fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray="100.5" strokeDashoffset="38" className="stroke-pui-warning" />
      </svg>
      <span>
        <span className="block font-semibold text-pui-foreground">Are you still there?</span>
        <span className="block text-pui-muted-foreground">Signing out in 0:42</span>
      </span>
    </div>
  );
}
/** Modal warning, as most apps ship it. Open this page in two tabs: activity in one keeps both alive. */
function DialogDemo() {
  const [started, setStarted] = useState(false);
  if (!started)
    return (
      <div className="flex w-full max-w-lg flex-col items-start gap-2 text-sm text-pui-muted-foreground">
        <p className="m-0">Starts a 20-second session with a modal warning in the last 12 seconds.</p>
        <Button size="sm" variant="outline" onClick={() => setStarted(true)}>
          Start session
        </Button>
      </div>
    );
  return <Demo timeoutMs={20_000} warningMs={12_000} variant="dialog" channel="pui-session-demo-tabs" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<SessionTimeout\n  timeoutMs={15 * 60_000}\n  warningMs={60_000}${props.variant === "inline" ? '\n  variant="inline"' : ""}\n  channel="my-app-session"\n  onExtend={() => api.refreshSession()}\n  onBeforeTimeout={() => drafts.flush()}\n  onTimeout={(reason) => auth.signOut({ reason })}\n/>`,
  propsTable: propDocs<SessionTimeoutProps>()([
    { name: "timeoutMs", type: "number", default: "900000 (15 min)", description: "Idle time before the session ends." },
    { name: "warningMs", type: "number", default: "60000", description: "How long before the end the warning opens." },
    { name: "onExtend", type: "() => void", description: "User stayed signed in, or another tab was active." },
    { name: "onBeforeTimeout", type: "() => void | Promise<void>", description: "Save hook; awaited before onTimeout." },
    { name: "onTimeout", type: '(reason: "idle" | "manual" | "other-tab") => void', description: "The session ended." },
    { name: "channel", type: "string | null", default: '"pui-session"', description: "BroadcastChannel shared by your tabs; null turns sync off." },
    { name: "disabled", type: "boolean", default: "false", description: "Stop tracking." },
    { name: "variant", type: '"dialog" | "inline"', default: '"dialog"', description: "Modal warning, or a card in flow." },
    { name: "title", type: "ReactNode", default: '"Are you still there?"', description: "Warning title." },
    { name: "stayLabel", type: "string", default: '"Stay signed in"', description: "Extend button copy." },
    { name: "signOutLabel", type: "string", default: '"Sign out"', description: "Sign-out button copy." },
    { name: "expiredContent", type: "ReactNode", description: "Shown after sign-out in the inline variant." },
  ]),
  keyboard: [
    { keys: "Enter", action: "Stay signed in (focused when the warning opens)" },
    { keys: "Escape", action: "Close the dialog and stay signed in" },
  ],
  a11y: [
    "The dialog variant is a modal dialog with its title and description wired up; the inline variant is a labelled alertdialog.",
    "The countdown is spoken as words (\"42 seconds\") in the description; the ring is decorative.",
    "While the warning is open, only the buttons count as activity, so a stray pointer move can't dismiss it unseen.",
  ],
  reducedMotion: "The ring steps each second instead of sweeping, and the card appears without the lift.",
  examples: [{ title: "Modal warning across tabs", description: "Open this page twice: input in one tab keeps both sessions alive, and Sign out ends both.", Demo: DialogDemo }],
};
export default item;
