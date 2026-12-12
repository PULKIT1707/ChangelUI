import { InviteMembers, type InviteMembersProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  domain: string;
  withPending: boolean;
  label: string;
};
const defaults: DemoProps = { domain: "acme.dev", withPending: true, label: "Invite teammates" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "domain", label: "Org domain (empty = none)", maxLength: 30 },
  { type: "boolean", prop: "withPending", label: "Pending invites" },
  { type: "text", prop: "label", label: "Label", maxLength: 40 },
];
const MEMBERS = ["maya@acme.dev", "jonas@acme.dev", "lee@acme.dev"];
const PENDING = [
  { email: "priya@acme.dev", role: "member", sentLabel: "2 days ago" },
  { email: "sam.ortiz@contractor.io", name: "Sam Ortiz", role: "viewer", sentLabel: "Yesterday" },
];
const SAMPLE = 'Ana Ruiz <ana@acme.dev>, ben@acme.dev\nmaya@acme.dev; tomas@studio.co\nben@acme.dev, not-an-email';
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-sm">
      <InviteMembers
        key={String(props.withPending)}
        defaultValue={SAMPLE}
        label={props.label}
        domain={props.domain || undefined}
        members={MEMBERS}
        defaultPending={props.withPending ? PENDING : []}
      />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72 origin-top scale-90">
      <InviteMembers members={[]} defaultPending={PENDING.slice(0, 1)} />
    </div>
  );
}
/** Settings page with a log of what the app received. */
function SettingsDemo() {
  const [log, setLog] = useState<string[]>([]);
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-5 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground md:grid-cols-[1fr_14rem]">
      <div>
        <h3 className="m-0 text-base font-semibold">Members</h3>
        <p className="m-0 mt-1 mb-4 text-sm text-pui-muted-foreground">3 of 10 seats used on the Team plan.</p>
        <InviteMembers
          domain="acme.dev"
          members={MEMBERS}
          roles={[
            { value: "owner", label: "Owner" },
            { value: "editor", label: "Editor" },
            { value: "billing", label: "Billing" },
          ]}
          defaultRole="editor"
          onInvite={(invites) => setLog((l) => [...invites.map((i) => `invite ${i.email} as ${i.role}`), ...l].slice(0, 8))}
          onResend={(i) => setLog((l) => [`resend ${i.email}`, ...l].slice(0, 8))}
          onRevoke={(i) => setLog((l) => [`revoke ${i.email}`, ...l].slice(0, 8))}
        />
      </div>
      <div className="rounded-pui-lg bg-pui-muted/60 p-3">
        <p className="m-0 text-xs font-semibold text-pui-muted-foreground">Callbacks</p>
        <ul className="m-0 mt-2 list-none p-0 font-mono text-[11px] leading-5 text-pui-foreground">
          {log.length ? log.map((line, i) => <li key={i}>{line}</li>) : <li className="text-pui-muted-foreground">Send an invite…</li>}
        </ul>
      </div>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<InviteMembers\n  members={team.map((m) => m.email)}\n  defaultPending={invites}${props.domain ? `\n  domain="${props.domain}"` : ""}\n  onInvite={(list) => api.invite(list)}\n  onResend={(invite) => api.resend(invite.email)}\n  onRevoke={(invite) => api.revoke(invite.email)}\n/>`,
  propsTable: propDocs<InviteMembersProps>()([
    { name: "defaultValue", type: "string", description: "Addresses to start with, parsed like a paste." },
    { name: "roles", type: "{ value, label }[]", default: "Admin, Member, Viewer", description: "Role choices per invite." },
    { name: "defaultRole", type: "string", default: "second role", description: "Role for new rows." },
    { name: "members", type: "string[]", description: "Existing members' emails; flagged instead of invited again." },
    { name: "defaultPending", type: "{ email, role, name?, sentLabel? }[]", description: "Invites already sent." },
    { name: "onInvite", type: "(invites) => void", description: "Valid rows when the user sends." },
    { name: "onResend", type: "(invite) => void", description: "Resend from the pending list." },
    { name: "onRevoke", type: "(invite) => void", description: "Revoke from the pending list." },
    { name: "domain", type: "string", description: "Org domain; others get an External warning." },
    { name: "label", type: "ReactNode", default: '"Invite teammates"', description: "Field label." },
    { name: "placeholder", type: "string", description: "Field placeholder." },
  ]),
  keyboard: [
    { keys: "Enter, comma or semicolon", action: "Turn what you typed into rows" },
    { keys: "Backspace (empty field)", action: "Remove the last row" },
  ],
  a11y: [
    "The field is a labelled textarea with a hint; each row's role select and remove button name the address they act on.",
    "Problems are written per row (\"Already invited\"), not shown by color alone, and adds, sends, resends and revokes are announced in a polite status region.",
  ],
  reducedMotion: "Rows appear and leave without the height animation.",
  examples: [{ title: "Members settings", description: "Custom roles and a log of the callbacks your app receives.", Demo: SettingsDemo, wide: true }],
};
export default item;
