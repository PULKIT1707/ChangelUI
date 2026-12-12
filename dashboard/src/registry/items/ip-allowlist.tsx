import { IpAllowlist, type IpAllowlistProps, type IpRule } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  showMyIp: boolean;
  max: number;
  disabled: boolean;
};
const defaults: DemoProps = { showMyIp: true, max: 10, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "showMyIp", label: "Offer Add my IP" },
  { type: "number", prop: "max", label: "Max rules", min: 2, max: 20, step: 1 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const START: IpRule[] = [
  { id: "office", cidr: "198.51.100.0/24", note: "Office" },
  { id: "vpn", cidr: "10.8.0.0/16", note: "VPN" },
];

function Preview({ props }: { props: DemoProps }) {
  const [rules, setRules] = useState(START);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-pui-lg border border-pui-border bg-pui-surface p-5 shadow-pui-sm">
      <div>
        <p className="m-0 font-semibold text-pui-foreground">Network access</p>
        <p className="m-0 text-sm text-pui-muted-foreground">Only these addresses can reach the admin API. Try 10.8.4.2 or 203.0.113.77/24.</p>
      </div>
      <IpAllowlist value={rules} onValueChange={setRules} currentIp={props.showMyIp ? "203.0.113.42" : undefined} max={props.max} disabled={props.disabled} />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80">
      <IpAllowlist defaultValue={START} />
    </div>
  );
}

/** An empty list explains what that means. */
function EmptyDemo() {
  return <IpAllowlist label="Database access" placeholder="192.0.2.10" currentIp="192.0.2.10" />;
}

/** A rule that opens everything stands out. */
function OpenDemo() {
  return <IpAllowlist label="Webhook sources" defaultValue={[{ id: "all", cidr: "0.0.0.0/0" }]} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<IpAllowlist\n  value={rules}\n  onValueChange={setRules}${props.showMyIp ? "\n  currentIp={visitorIp}" : ""}${props.max ? `\n  max={${props.max}}` : ""}${props.disabled ? "\n  disabled" : ""}\n/>`,
  propsTable: propDocs<IpAllowlistProps>()([
    { name: "value", type: "IpRule[]", description: "Controlled rules: { id, cidr, note? }." },
    { name: "defaultValue", type: "IpRule[]", default: "[]", description: "Initial rules when uncontrolled." },
    { name: "onValueChange", type: "(rules: IpRule[]) => void", description: "Called after a rule is added or removed." },
    { name: "currentIp", type: "string", description: "The visitor's address; shows Add my IP until it's covered." },
    { name: "max", type: "number", description: "Most rules allowed." },
    { name: "label", type: "string", default: '"Allowed IP addresses"', description: "Visible label of the field." },
    { name: "placeholder", type: "string", default: '"203.0.113.0/24"', description: "Input placeholder." },
    { name: "disabled", type: "boolean", description: "Disables adding and removing." },
  ]),
  keyboard: [
    { keys: "Enter", action: "Add the typed address or block" },
    { keys: "Tab", action: "Move between the field, Add, Add my IP and each Remove button" },
  ],
  a11y: [
    "The field is labelled and described by the live range preview or the error.",
    "Each Remove button names its block, and focus returns to the field after removing.",
    "A status region announces added and removed rules with their size.",
  ],
  reducedMotion: "Rows appear and disappear without the height animation.",
  examples: [
    { title: "Empty", description: "No rules means nothing can connect, and the count says so.", Demo: EmptyDemo },
    { title: "Open to everyone", description: "0.0.0.0/0 gets a danger badge.", Demo: OpenDemo },
  ],
};
export default item;
