import { Checkpoint, type CheckpointChanges, type CheckpointProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  label: string;
  messages: number;
  withFiles: boolean;
  disabled: boolean;
};
const defaults: DemoProps = { label: "Before auth refactor", messages: 4, withFiles: true, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "label", label: "Label", maxLength: 40 },
  { type: "number", prop: "messages", label: "Messages after", min: 0, max: 20, step: 1 },
  { type: "boolean", prop: "withFiles", label: "File changes" },
  { type: "boolean", prop: "disabled", label: "Disabled (agent running)" },
];
const FILES: CheckpointChanges["files"] = [
  { path: "src/auth/session.ts", added: 84, removed: 22 },
  { path: "src/auth/middleware.ts", added: 31, removed: 9 },
  { path: "src/routes/login.tsx", added: 12, removed: 5 },
  { path: "test/auth/session.test.ts", added: 46 },
];
const AT = new Date(2026, 10, 13, 14, 32);
function Bubble({ from, children, faded }: { from: "user" | "agent"; children: React.ReactNode; faded?: boolean }) {
  return (
    <div className={from === "user" ? "flex justify-end" : "flex justify-start"} style={{ opacity: faded ? 0.4 : 1, transition: "opacity 200ms" }}>
      <p className={from === "user" ? "m-0 max-w-[80%] rounded-pui-lg bg-pui-primary px-3 py-2 text-sm text-pui-primary-foreground" : "m-0 max-w-[80%] rounded-pui-lg bg-pui-muted px-3 py-2 text-sm text-pui-foreground"}>{children}</p>
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const [restored, setRestored] = useState(false);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Bubble from="user">Add rate limiting to the login route.</Bubble>
      <Bubble from="agent">Done. Added a token bucket per IP with a 429 response and tests.</Bubble>
      <Checkpoint
        label={props.label}
        at={AT}
        disabled={props.disabled}
        restored={restored}
        onRestoredChange={setRestored}
        changes={{ messages: props.messages, files: props.withFiles ? FILES : [] }}
      />
      <Bubble from="user" faded={restored}>
        Now move sessions to signed cookies.
      </Bubble>
      <Bubble from="agent" faded={restored}>
        Rewrote the session store and middleware; 4 files changed.
      </Bubble>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <Checkpoint label="Before refactor" changes={{ messages: 2 }} />
    </div>
  );
}
/** Several checkpoints in one long run; each one restores independently. */
function TimelineDemo() {
  const [at, setAt] = useState<number | null>(null);
  const points = [
    { label: "Scaffold", messages: 9, files: [{ path: "package.json", added: 14 }] },
    { label: "Add API routes", messages: 6, files: [{ path: "src/api/users.ts", added: 120, removed: 4 }] },
    { label: "Switch to Postgres", messages: 2, files: [{ path: "src/db/client.ts", added: 40, removed: 38 }] },
  ];
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      {points.map((p, i) => (
        <Checkpoint
          key={p.label}
          label={p.label}
          changes={{ messages: p.messages, files: p.files }}
          restored={at === i}
          onRestoredChange={(on) => setAt(on ? i : null)}
          disabled={at != null && at !== i}
        />
      ))}
      <p className="m-0 text-center text-xs text-pui-muted-foreground">{at == null ? "Latest state" : `Restored to “${points[at]!.label}”`}</p>
    </div>
  );
}
/** No changes yet: the confirm step says so, and Restore is still safe. */
function EmptyDemo() {
  return (
    <div className="mx-auto w-full max-w-md">
      <Checkpoint label="Session start" restoreLabel="Rewind" redoLabel="Forward" />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<Checkpoint\n  label="${props.label}"\n  at={checkpoint.createdAt}\n  changes={{\n    messages: ${props.messages},\n    files: ${props.withFiles ? '[{ path: "src/auth/session.ts", added: 84, removed: 22 }]' : "[]"},\n  }}${props.disabled ? "\n  disabled" : ""}\n  onRestore={() => agent.restore(checkpoint.id)}\n  onRedo={() => agent.redo()}\n/>`,
  propsTable: propDocs<CheckpointProps>()([
    { name: "label", type: "ReactNode", default: '"Checkpoint"', description: "Names the restore point." },
    { name: "at", type: "Date | number | string", description: "When it was made, shown as a short time." },
    { name: "changes", type: "{ messages?, files?: { path, added?, removed? }[] }", description: "What a restore undoes; previewed in the confirm step." },
    { name: "onRestore", type: "() => void", description: "Called after the user confirms." },
    { name: "onRedo", type: "() => void", description: "Called from the Redo pill." },
    { name: "restored", type: "boolean", description: "Controlled restored state." },
    { name: "defaultRestored", type: "boolean", default: "false", description: "Uncontrolled start state." },
    { name: "onRestoredChange", type: "(restored) => void", description: "Fires on restore and redo." },
    { name: "disabled", type: "boolean", default: "false", description: "Blocks restoring, e.g. while the agent runs." },
    { name: "restoreLabel", type: "string", default: '"Restore"', description: "Restore button copy." },
    { name: "redoLabel", type: "string", default: '"Redo"', description: "Redo pill copy." },
    { name: "formatTime", type: "(date) => string", description: "Formats `at`." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Open the restore preview, confirm, or redo" },
    { keys: "Escape", action: "Close the preview and return focus to Restore" },
  ],
  a11y: [
    'The marker is a labelled group; Restore has aria-expanded and controls the preview region, which is hidden from assistive tech while closed.',
    "Focus moves to the confirm button when the preview opens, to Redo after restoring, and back to Restore on cancel or redo.",
  ],
  reducedMotion: "The preview opens at full height without the spring, and the Restore/Redo swap is instant.",
  examples: [
    { title: "Long agent run", description: "Several checkpoints; restoring one locks the others until you redo.", Demo: TimelineDemo, wide: true },
    { title: "Nothing to undo", description: "Custom labels and an empty change set.", Demo: EmptyDemo },
  ],
};
export default item;
