import { UpgradeCard, type UpgradeCardProps } from "changelui";
import { type ReactNode, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { used: number; limit: number; trialDays: number; dismissible: boolean };
const defaults: DemoProps = { used: 8.4, limit: 10, trialDays: 5, dismissible: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "used", label: "Used (GB)", min: 0, max: 12, step: 0.2 },
  { type: "number", prop: "limit", label: "Limit (GB)", min: 1, max: 20, step: 1 },
  { type: "number", prop: "trialDays", label: "Trial days left (0 = none)", min: 0, max: 30, step: 1 },
  { type: "boolean", prop: "dismissible", label: "Dismissible" },
];

const gb = (n: number) => `${n.toFixed(1).replace(/\.0$/, "")} GB`;

function SidebarFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[400px] w-64 flex-col justify-between rounded-pui-xl border border-pui-border bg-pui-surface p-3">
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-sm text-pui-foreground">
        {["Home", "Projects", "Files", "Team", "Settings"].map((n, i) => (
          <li key={n} className={i === 2 ? "rounded-pui-md bg-pui-muted px-2.5 py-1.5 font-medium" : "rounded-pui-md px-2.5 py-1.5"}>
            {n}
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [key, setKey] = useState(0);
  const [now] = useState(() => Date.now());
  const trial = props.trialDays ? new Date(now + props.trialDays * 86_400_000 - 60_000) : undefined;
  return (
    <div className="flex flex-col items-center gap-3">
      <SidebarFrame>
        <UpgradeCard
          key={key}
          usage={{ used: props.used, limit: props.limit, label: "Storage", format: gb }}
          trialEndsAt={trial}
          dismissible={props.dismissible}
          onUpgrade={() => {}}
        />
      </SidebarFrame>
      <button type="button" onClick={() => setKey((k) => k + 1)} className="h-8 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-3 text-xs text-pui-foreground hover:bg-pui-muted">
        Show again
      </button>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56">
      <UpgradeCard usage={{ used: 8, limit: 10, label: "Storage", format: gb }} dismissible={false} />
    </div>
  );
}

function AtLimit() {
  return (
    <div className="w-64">
      <UpgradeCard usage={{ used: 5, limit: 5, label: "Seats" }} ctaLabel="Add seats" href="#billing" dismissible={false} />
    </div>
  );
}

function Remembered() {
  return (
    <div className="flex w-64 flex-col gap-2">
      <UpgradeCard
        storageKey="pui-demo-upgrade-card"
        snoozeDays={1}
        title="Try the AI assistant"
        description="Summaries, drafts and search across your workspace. Free for 14 days."
        ctaLabel="Start free trial"
      />
      <p className="m-0 text-xs text-pui-muted-foreground">Dismiss it and reload: it stays hidden for a day.</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: () =>
    `<UpgradeCard\n  usage={{ used: storageUsed, limit: storageLimit, label: "Storage", format: (n) => \`\${n} GB\` }}\n  trialEndsAt={account.trialEndsAt}\n  href="/billing"\n  storageKey="upgrade-card"\n/>`,
  propsTable: propDocs<UpgradeCardProps>()([
    { name: "title", type: "ReactNode", default: '"Upgrade to Pro"', description: "Changes at the limit unless set." },
    { name: "description", type: "ReactNode", description: "Defaults follow the usage level." },
    { name: "usage", type: "{ used; limit; label?; format? }", description: "Meter: amber at 80%, red at 100%." },
    { name: "trialEndsAt", type: "Date | string", description: "Shows the days left." },
    { name: "ctaLabel", type: "string", default: '"Upgrade plan"', description: "Call to action." },
    { name: "href", type: "string", description: "Makes the action a link." },
    { name: "onUpgrade", type: "() => void", description: "Action handler." },
    { name: "dismissible", type: "boolean", default: "true", description: "Show the X." },
    { name: "onDismiss", type: "() => void", description: "Called on dismiss." },
    { name: "storageKey", type: "string", description: "Remember the dismissal in localStorage." },
    { name: "snoozeDays", type: "number", default: "7", description: "How long a dismissal lasts." },
  ]),
  a11y: [
    "A region named by its title; the usage bar is a meter with \"8.4 GB of 10 GB used\".",
    "The dismiss button is labelled, and the card collapses so focus doesn't land on empty space.",
  ],
  reducedMotion: "The meter fills and the card hides without animation.",
  examples: [
    { title: "At the limit", description: "Copy and color switch automatically.", Demo: AtLimit },
    { title: "Snoozed, not gone", description: "storageKey brings it back after snoozeDays.", Demo: Remembered },
  ],
};
export default item;
