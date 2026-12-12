import { ApprovalStamp, type ApprovalStampProps, Button } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { label: string; sublabel: string; tone: string; size: string; placement: string };
const defaults: DemoProps = { label: "Paid", sublabel: "Nov 12, 2026", tone: "success", size: "lg", placement: "center" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "label", label: "Label", maxLength: 16 },
  { type: "text", prop: "sublabel", label: "Sublabel", maxLength: 24 },
  { type: "select", prop: "tone", label: "Tone", options: ["success", "danger", "warning", "info", "primary", "neutral"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "select", prop: "placement", label: "Placement", options: ["center", "top-right", "bottom-right", "top-left", "bottom-left"] },
];

function Invoice() {
  const rows = [
    ["Design retainer, October", "$4,200.00"],
    ["Illustration set (12)", "$1,080.00"],
    ["Hosting", "$64.00"],
  ];
  return (
    <div className="w-full max-w-md rounded-pui-xl border border-pui-border bg-pui-surface p-6 shadow-pui-md">
      <div className="mb-4 flex items-baseline justify-between">
        <span className="text-lg font-semibold text-pui-foreground">Invoice INV-2041</span>
        <span className="text-xs text-pui-muted-foreground">Northwind Studio</span>
      </div>
      <table className="w-full border-collapse text-sm">
        <tbody>
          {rows.map(([a, b]) => (
            <tr key={a} className="border-b border-pui-border">
              <td className="py-2 text-pui-foreground">{a}</td>
              <td className="py-2 text-right text-pui-foreground tabular-nums">{b}</td>
            </tr>
          ))}
          <tr>
            <td className="pt-3 font-semibold text-pui-foreground">Total</td>
            <td className="pt-3 text-right font-semibold text-pui-foreground tabular-nums">$5,344.00</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [stamped, setStamped] = useState(true);
  return (
    <div className="flex flex-col items-center gap-4">
      <ApprovalStamp
        stamped={stamped}
        label={props.label || "Paid"}
        sublabel={props.sublabel || undefined}
        tone={props.tone as ApprovalStampProps["tone"]}
        size={props.size as ApprovalStampProps["size"]}
        placement={props.placement as ApprovalStampProps["placement"]}
      >
        <Invoice />
      </ApprovalStamp>
      <Button size="sm" variant="outline" onClick={() => setStamped((s) => !s)}>
        {stamped ? "Mark unpaid" : "Mark as paid"}
      </Button>
    </div>
  );
}

function Mini() {
  return <ApprovalStamp aria-hidden="true" label="Approved" size="md" />;
}

/** Expense approval: the stamp is the confirmation. */
function ExpenseDemo() {
  const [state, setState] = useState<"pending" | "approved" | "rejected">("pending");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ApprovalStamp
        stamped={state !== "pending"}
        label={state === "rejected" ? "Rejected" : "Approved"}
        sublabel="by Maya O."
        tone={state === "rejected" ? "danger" : "success"}
        size="md"
        placement="top-right"
      >
        <div className="rounded-pui-lg border border-pui-border bg-pui-surface p-4">
          <p className="m-0 text-sm font-semibold text-pui-foreground">Team offsite dinner</p>
          <p className="m-0 mt-1 text-xs text-pui-muted-foreground">Submitted by Jonas · $312.40</p>
        </div>
      </ApprovalStamp>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => setState("approved")} disabled={state !== "pending"}>
          Approve
        </Button>
        <Button size="sm" variant="outline" tone="danger" onClick={() => setState("rejected")} disabled={state !== "pending"}>
          Reject
        </Button>
        {state !== "pending" ? (
          <Button size="sm" variant="ghost" onClick={() => setState("pending")}>
            Reset
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/** Standalone stamps as status badges. */
function BadgesDemo() {
  return (
    <div className="flex flex-wrap items-center gap-6 p-2">
      <ApprovalStamp label="Shipped" tone="info" size="sm" />
      <ApprovalStamp label="Void" tone="danger" size="sm" />
      <ApprovalStamp label="Draft" tone="neutral" size="sm" sublabel="v3" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ApprovalStamp stamped={isPaid} label="${props.label}"${props.sublabel ? ` sublabel="${props.sublabel}"` : ""}${props.tone !== "success" ? ` tone="${props.tone}"` : ""}${props.size !== "md" ? ` size="${props.size}"` : ""}${props.placement !== "center" ? ` placement="${props.placement}"` : ""}>\n  <Invoice />\n</ApprovalStamp>`,
  propsTable: propDocs<ApprovalStampProps>()([
    { name: "stamped", type: "boolean", default: "true", description: "Show the stamp; turning it on plays the slam." },
    { name: "label", type: "string", default: '"Approved"', description: "Stamp text." },
    { name: "sublabel", type: "string", description: "Second line, such as a date or a name." },
    { name: "tone", type: "Tone", default: '"success"', description: "Ink color." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Stamp size." },
    { name: "rotate", type: "number", description: "Tilt in degrees; default is stable per label." },
    { name: "placement", type: '"center" | "top-right" | "bottom-right" | "top-left" | "bottom-left"', default: '"center"', description: "Where it lands over children." },
    { name: "onStamped", type: "() => void", description: "Called after the stamp lands." },
    { name: "announcement", type: "string", description: "Screen reader text when it lands; default label and sublabel." },
  ]),
  a11y: [
    "The new state is announced through a polite live region; the initial state is not re-announced.",
    "The stamp does not block clicks on the document beneath it.",
  ],
  reducedMotion: "The stamp fades in place without the slam or the document thud.",
  examples: [
    { title: "Expense approval", description: "Approve or reject, and the stamp confirms it.", Demo: ExpenseDemo },
    { title: "Status stamps", description: "Small standalone stamps.", Demo: BadgesDemo },
  ],
};
export default item;
