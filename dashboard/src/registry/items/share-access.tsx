import { ShareAccess, type ShareAccessLevel, type ShareAccessProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { organization: string; expiry: boolean; hideOrganization: boolean; disabled: boolean };
const defaults: DemoProps = { organization: "Northwind", expiry: true, hideOrganization: false, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "organization", label: "Organization", maxLength: 30 },
  { type: "boolean", prop: "expiry", label: "Expiry options" },
  { type: "boolean", prop: "hideOrganization", label: "Hide organization" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
const expiryOptions = [
  { value: "never", label: "Never" },
  { value: "1d", label: "1 day" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
];
function Preview({ props }: { props: DemoProps }) {
  const [level, setLevel] = useState<ShareAccessLevel>("organization");
  return (
    <ShareAccess
      value={level}
      onValueChange={setLevel}
      organization={props.organization || undefined}
      hideOrganization={props.hideOrganization}
      disabled={props.disabled}
      expiryOptions={props.expiry ? expiryOptions : undefined}
      link="https://docs.example.com/d/q3-roadmap"
    />
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-40 flex-col gap-1 rounded-pui-lg border border-pui-border bg-pui-surface p-2 text-[0.6rem]">
      {["Restricted", "Northwind", "Anyone with the link"].map((t, i) => (
        <span key={t} className={i === 2 ? "rounded-pui-md bg-pui-muted px-1.5 py-1 font-medium text-pui-foreground" : "px-1.5 py-1 text-pui-muted-foreground"}>
          {t}
        </span>
      ))}
    </div>
  );
}
function PersonalDemo() {
  return <ShareAccess hideOrganization defaultValue="anyone" defaultRole="commenter" title="Who can open this board" link="https://boards.example.com/b/8f2k" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ShareAccess\n  value={access}\n  onValueChange={setAccess}\n  role={role}\n  onRoleChange={setRole}${p.organization ? `\n  organization="${p.organization}"` : ""}${p.expiry ? "\n  expiryOptions={expiryOptions}" : ""}${p.hideOrganization ? "\n  hideOrganization" : ""}\n  link={shareUrl}\n/>`,
  propsTable: propDocs<ShareAccessProps>()([
    { name: "value", type: '"restricted" | "organization" | "anyone"', description: "Controlled access level." },
    { name: "defaultValue", type: '"restricted" | "organization" | "anyone"', default: '"restricted"', description: "Initial access level." },
    { name: "onValueChange", type: "(value) => void", description: "Called with the new level." },
    { name: "role", type: '"viewer" | "commenter" | "editor"', description: "What link openers can do; hidden while restricted." },
    { name: "defaultRole", type: '"viewer" | "commenter" | "editor"', default: '"viewer"', description: "Initial link role." },
    { name: "onRoleChange", type: "(role) => void", description: "Called with the new link role." },
    { name: "expiryOptions", type: "{ value, label }[]", description: "Shows an Expires select; the consequence line mentions it." },
    { name: "expiry", type: "string", description: "Controlled expiry value." },
    { name: "defaultExpiry", type: "string", description: "Initial expiry. Default the first option." },
    { name: "onExpiryChange", type: "(expiry: string) => void", description: "Called with the new expiry." },
    { name: "link", type: "string", description: "Shows the link with Copy link." },
    { name: "organization", type: "string", default: '"your organization"', description: "Organization name for the middle option." },
    { name: "hideOrganization", type: "boolean", default: "false", description: "Two levels only, for personal workspaces." },
    { name: "title", type: "string", default: '"General access"', description: "Heading and group name." },
    { name: "disabled", type: "boolean", default: "false", description: "Read-only for people who can't change sharing." },
  ]),
  keyboard: [
    { keys: "↑ ↓ ← →", action: "Change access level" },
    { keys: "Tab", action: "Move to link role, expiry and Copy link" },
  ],
  a11y: [
    "The levels are a radiogroup with roving focus, described by the consequence line, which is a polite live region.",
    "Copy link announces “Link copied” followed by who can open it.",
  ],
  reducedMotion: "The selection highlight jumps instead of sliding, and the consequence line fades without rising.",
  examples: [{ title: "Personal workspace", description: "No organization option, commenter link.", Demo: PersonalDemo }],
};
export default item;
