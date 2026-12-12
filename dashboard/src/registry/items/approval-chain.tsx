import { ApprovalChain, type ApprovalChainProps, type ApprovalStep } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { stage: "in review" | "approved" | "rejected"; remind: boolean };
const defaults: DemoProps = { stage: "in review", remind: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "stage", label: "Stage", options: ["in review", "approved", "rejected"] },
  { type: "boolean", prop: "remind", label: "Remind button" },
];

function stepsFor(stage: DemoProps["stage"]): ApprovalStep[] {
  const base: ApprovalStep[] = [
    { id: "mgr", name: "Ana Souza", role: "Manager", status: "approved", meta: "Mon 09:12" },
    { id: "fin", name: "Finance team", role: "Budget over $5k", status: "pending", meta: "waiting 2 days" },
    { id: "sec", name: "Dev Patel", role: "Security", status: "pending" },
    { id: "vp", name: "Rui Tanaka", role: "VP Engineering", status: "pending" },
  ];
  if (stage === "approved")
    return base.map((s, i) => ({ ...s, status: i === 2 ? "skipped" : "approved", meta: i === 2 ? "not needed under $20k" : ["Mon 09:12", "Tue 16:40", "", "Wed 10:05"][i] }));
  if (stage === "rejected")
    return base.map((s, i) =>
      i === 1 ? { ...s, status: "rejected", meta: "Tue 11:30", note: "Please split the hardware and software lines so we can book them to different cost centers." } : s,
    );
  return base;
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <ApprovalChain
      key={props.stage}
      title="Purchase request #PR-318"
      steps={stepsFor(props.stage)}
      onRemind={props.remind ? () => new Promise((r) => setTimeout(r, 700)) : undefined}
    />
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <ApprovalChain steps={stepsFor("in review").slice(0, 3)} />
    </div>
  );
}

/** A document sign-off where everyone has approved. */
function ContractDemo() {
  return (
    <ApprovalChain
      title="Vendor contract"
      steps={[
        { id: "legal", name: "Legal", status: "approved", meta: "Nov 3" },
        { id: "proc", name: "Procurement", status: "approved", meta: "Nov 4", note: "Net 45 confirmed." },
        { id: "cfo", name: "CFO", status: "approved", meta: "Nov 6" },
      ]}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ApprovalChain\n  title="Purchase request #PR-318"\n  steps={[\n    { id: "mgr", name: "Ana Souza", role: "Manager", status: "approved", meta: "Mon 09:12" },\n    { id: "fin", name: "Finance team", status: "pending", meta: "waiting 2 days" },\n    { id: "vp", name: "Rui Tanaka", status: "pending" },\n  ]}${props.remind ? "\n  onRemind={(id) => api.remind(requestId, id)}" : ""}\n/>`,
  propsTable: propDocs<ApprovalChainProps>()([
    { name: "steps", type: "{ id; name; role?; status; meta?; note? }[]", description: 'In order; status is "approved", "rejected", "pending" or "skipped".' },
    { name: "title", type: "string", default: '"Approvals"', description: "Heading and region name." },
    { name: "onRemind", type: "(stepId) => void | Promise", description: "Shows Remind on the current approver; a promise shows Sending… then Reminded." },
  ]),
  keyboard: [{ keys: "Tab / Enter", action: "Reach and press Remind on the current step" }],
  a11y: [
    "An ordered list whose name includes the outcome (“2 of 4 approved”).",
    'The current approver has aria-current="step".',
    "Each status is written out (Approved, Up next, Not reached), so color is never the only cue.",
  ],
  reducedMotion: "The progress bar jumps to its value and the current-step pulse stops.",
  examples: [{ title: "Fully approved", description: "Three-step contract sign-off.", Demo: ContractDemo }],
};

export default item;
