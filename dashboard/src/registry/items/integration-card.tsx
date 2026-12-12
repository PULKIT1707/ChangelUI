import { IntegrationCard, type IntegrationCardProps, type IntegrationStatus } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { defaultStatus: IntegrationStatus; failConnect: boolean; confirmDisconnect: boolean; scopes: boolean };
const defaults: DemoProps = { defaultStatus: "disconnected", failConnect: false, confirmDisconnect: true, scopes: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "defaultStatus", label: "Start as", options: ["disconnected", "connected", "error"] },
  { type: "boolean", prop: "failConnect", label: "Connect fails" },
  { type: "boolean", prop: "confirmDisconnect", label: "Confirm disconnect" },
  { type: "boolean", prop: "scopes", label: "Show scopes" },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Logo({ d, tone }: { d: string; tone: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={tone} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
const CAL = "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4";
const CHAT = "M4 5h16v11H9l-5 4z";
const DRIVE = "M8 4h8l5 9-4 7H7l-4-7z";
const BUG = "M8 8h8v8a4 4 0 0 1-8 0zM12 8V5M4 12h4M16 12h4M5 18l3-2M19 18l-3-2";

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-sm">
      <IntegrationCard
        key={props.defaultStatus}
        name="Calendar Sync"
        description="Show meetings next to tasks and block focus time automatically."
        logo={<Logo d={CAL} tone="var(--pui-primary)" />}
        defaultStatus={props.defaultStatus}
        account="dana.r@example.com"
        scopes={props.scopes ? ["Read your calendars and events", "Create focus-time events", "Never reads event notes"] : undefined}
        settingsHref="#/components/integration-card"
        confirmDisconnect={props.confirmDisconnect}
        onConnect={async () => {
          await wait(1100);
          if (props.failConnect) throw new Error("Popup closed");
        }}
        onDisconnect={() => wait(700)}
      />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-60">
      <IntegrationCard name="Team Chat" description="Post updates to channels." logo={<Logo d={CHAT} tone="var(--pui-success)" />} defaultStatus="connected" account="acme.chat" />
    </div>
  );
}

function Marketplace() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-3">
      <IntegrationCard
        name="Team Chat"
        description="Post release notes and alerts to channels."
        logo={<Logo d={CHAT} tone="var(--pui-success)" />}
        defaultStatus="connected"
        account="acme-team.chat"
        settingsHref="#/components/integration-card"
        onDisconnect={() => wait(600)}
      />
      <IntegrationCard
        name="Cloud Drive"
        description="Attach files from shared folders."
        logo={<Logo d={DRIVE} tone="var(--pui-warning)" />}
        scopes={["See file names you pick", "Download picked files"]}
        onConnect={() => wait(900)}
      />
      <IntegrationCard
        name="Bug Tracker"
        description="Link issues to tasks both ways."
        logo={<Logo d={BUG} tone="var(--pui-danger)" />}
        defaultStatus="error"
        errorMessage="Token expired. Reconnect to resume sync"
        onConnect={() => wait(900)}
      />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<IntegrationCard\n  name="Calendar Sync"\n  description="Show meetings next to tasks."\n  logo={<CalendarLogo />}\n  account={user.email}${p.scopes ? '\n  scopes={["Read your calendars and events", "Create focus-time events"]}' : ""}\n  onConnect={() => startOAuth("calendar")}\n  onDisconnect={() => revoke("calendar")}${p.confirmDisconnect ? "" : "\n  confirmDisconnect={false}"}\n/>`,
  propsTable: propDocs<IntegrationCardProps>()([
    { name: "name", type: "string", required: true, description: "Integration name; also used in button labels." },
    { name: "description", type: "ReactNode", description: "One-line summary." },
    { name: "logo", type: "ReactNode", description: "Logo or icon, about 40px." },
    { name: "status", type: "IntegrationStatus", description: "Controlled status." },
    { name: "defaultStatus", type: "IntegrationStatus", default: '"disconnected"', description: "Initial status." },
    { name: "onStatusChange", type: "(status) => void", description: "Called on every transition." },
    { name: "onConnect", type: "() => void | Promise<unknown>", description: "Connect flow; a rejection shows the error state." },
    { name: "onDisconnect", type: "() => void | Promise<unknown>", description: "Disconnect flow." },
    { name: "account", type: "string", description: "Shown as \"Connected as …\"." },
    { name: "scopes", type: "string[]", description: "Permissions shown in a disclosure before connecting." },
    { name: "settingsHref", type: "string", description: "Settings link while connected." },
    { name: "errorMessage", type: "string", default: '"Couldn\'t connect"', description: "Error line." },
    { name: "confirmDisconnect", type: "boolean", default: "true", description: "Inline \"Disconnect?\" check." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Connect, disconnect or retry" },
    { keys: "Esc (in the check)", action: "Keep the connection" },
  ],
  a11y: [
    "An article named by the integration; buttons say what they act on (\"Connect Calendar Sync\").",
    "Status changes are announced through a polite live region.",
    "The disconnect check moves focus to Keep, the safe choice.",
  ],
  reducedMotion: "No spinning icon or check pop; states switch instantly.",
  examples: [{ title: "Marketplace grid", description: "Connected, available with scopes, and an expired token.", Demo: Marketplace, wide: true }],
};
export default item;
