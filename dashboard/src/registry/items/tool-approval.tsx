import { ToolApproval, type ToolApprovalDecision, type ToolApprovalProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  risk: NonNullable<ToolApprovalProps["risk"]>;
  alwaysScope: string;
  undoable: boolean;
};

const defaults: DemoProps = { risk: "write", alwaysScope: "this chat", undoable: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "risk", label: "Risk", options: ["read", "write", "destructive"] },
  { type: "text", prop: "alwaysScope", label: "Always-allow scope", maxLength: 30 },
  { type: "boolean", prop: "undoable", label: "Undoable" },
];

function Preview({ props }: { props: DemoProps }) {
  const [log, setLog] = useState<ToolApprovalDecision[]>([]);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="self-end rounded-pui-lg bg-pui-primary px-3 py-2 text-sm text-pui-primary-foreground">
        Email the launch notes to the design team.
      </div>
      <p className="m-0 text-sm text-pui-foreground">I drafted the email. It needs your OK before I send it.</p>
      <ToolApproval
        key={props.risk}
        tool="gmail.send_message"
        risk={props.risk}
        alwaysScope={props.alwaysScope || undefined}
        undoable={props.undoable}
        description="Sends one email from your account."
        args={{ to: ["design@northwind.example"], subject: "Launch notes for v2.4", attachments: 1 }}
        onDecisionChange={(d) => setLog((l) => [...l.slice(-3), d])}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">Decisions: {log.length ? log.join(" → ") : "none yet"}</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80">
      <ToolApproval tool="calendar.create_event" args={{ title: "Design review", when: "Thu 14:00" }} />
    </div>
  );
}

/** Destructive tools can't be always-allowed and the run button turns red. */
function DestructiveDemo() {
  return (
    <ToolApproval
      tool="db.delete_rows"
      risk="destructive"
      description="Deletes 1,284 rows from the staging orders table."
      args={{ table: "orders", where: "created_at < '2025-01-01'", env: "staging" }}
    />
  );
}

/** A trail of resolved calls stays compact in the transcript. */
function TrailDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <ToolApproval tool="web.search" risk="read" defaultDecision="always" />
      <ToolApproval tool="files.write" defaultDecision="once" />
      <ToolApproval tool="slack.post_message" defaultDecision="denied" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ToolApproval\n  tool="gmail.send_message"${props.risk !== "write" ? `\n  risk="${props.risk}"` : ""}\n  args={{ to: ["design@northwind.example"], subject: "Launch notes" }}${props.alwaysScope && props.alwaysScope !== "this chat" ? `\n  alwaysScope="${props.alwaysScope}"` : ""}${props.undoable ? "" : "\n  undoable={false}"}\n  onDecisionChange={(d) => d !== "pending" && agent.respond(d)}\n/>`,
  propsTable: propDocs<ToolApprovalProps>()([
    { name: "tool", type: "string", description: "Tool name as the agent calls it; also the group's name." },
    { name: "description", type: "ReactNode", description: "One line on what the call will do." },
    { name: "args", type: "Record<string, unknown>", description: "Exact arguments, shown as JSON values." },
    { name: "risk", type: '"read" | "write" | "destructive"', default: '"write"', description: "Tone; destructive hides Always allow." },
    { name: "alwaysScope", type: "string", default: '"this chat"', description: "What Always allow covers." },
    { name: "decision", type: '"pending" | "denied" | "once" | "always"', description: "Controlled decision." },
    { name: "defaultDecision", type: "ToolApprovalDecision", default: '"pending"', description: "Uncontrolled start." },
    { name: "onDecisionChange", type: "(d) => void", description: "Fires on every choice, including Undo (pending)." },
    { name: "undoable", type: "boolean", default: "true", description: "Shows Undo on the resolved line." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Reach Deny, Always allow and Allow once" },
    { keys: "Enter / Space", action: "Decide; focus moves to Undo, and Undo returns it to Allow once" },
  ],
  a11y: [
    "A group named by the tool, with the risk shown as text, not color alone.",
    "Arguments are a description list, so each key and value is read as a pair.",
    "The resolved line is a polite live region, so the decision is announced.",
  ],
  reducedMotion: "The details collapse and expand without animating height.",
  examples: [
    { title: "Destructive", description: "No always-allow; a red Run once.", Demo: DestructiveDemo },
    { title: "Resolved trail", description: "Read, write and denied calls as one-line records.", Demo: TrailDemo },
  ],
};

export default item;
