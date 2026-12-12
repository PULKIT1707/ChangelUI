import { ScopeSwitcher, type ScopeLevel, type ScopeSwitcherProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  environment: boolean;
  recentLimit: number;
};

const defaults: DemoProps = { environment: true, recentLimit: 3 };

const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "environment", label: "Environment level" },
  { type: "number", prop: "recentLimit", label: "Recent picks", min: 0, max: 5, step: 1 },
];

const projectsByTeam: Record<string, { id: string; name: string; description: string }[]> = {
  northwind: [
    { id: "storefront", name: "storefront", description: "Next.js · 14 deploys today" },
    { id: "checkout-api", name: "checkout-api", description: "Node · 3 services" },
    { id: "marketing", name: "marketing-site", description: "Astro" },
    { id: "docs", name: "docs", description: "Static" },
  ],
  lumen: [
    { id: "lumen-app", name: "lumen-app", description: "React Native" },
    { id: "lumen-api", name: "lumen-api", description: "Go · 2 regions" },
  ],
  personal: [{ id: "playground", name: "playground", description: "Hobby" }],
};

const teams = [
  { id: "northwind", name: "Northwind", description: "Pro · 12 members", badge: "Pro" },
  { id: "lumen", name: "Lumen Labs", description: "Team · 5 members" },
  { id: "personal", name: "Ada's projects", description: "Hobby" },
];

const environments = [
  { id: "production", name: "Production", description: "main · deployed 6 min ago", badge: "Prod" },
  { id: "preview", name: "Preview", description: "Every pull request" },
  { id: "development", name: "Development", description: "Local env vars" },
];

const baseLevels: ScopeLevel[] = [
  { label: "Team", options: teams },
  { label: "Project", options: ([team]) => projectsByTeam[team ?? ""] ?? [] },
];
const withEnv: ScopeLevel[] = [...baseLevels, { label: "Environment", options: environments }];

function Preview({ props }: { props: DemoProps }) {
  const [path, setPath] = useState<string[]>(["northwind", "storefront", "production"]);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex h-14 items-center gap-3 rounded-pui-lg border border-pui-border bg-pui-surface px-3 shadow-pui-sm">
        <ScopeSwitcher levels={props.environment ? withEnv : baseLevels} value={path} onValueChange={setPath} recentLimit={props.recentLimit} />
      </div>
      <p className="m-0 text-xs text-pui-muted-foreground">
        Scope: <code className="font-mono text-pui-foreground">/{path.slice(0, props.environment ? 3 : 2).join("/")}</code>. Switch to Lumen Labs and the project follows; pick a few
        projects to fill the Recent group.
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <ScopeSwitcher levels={withEnv} defaultValue={["northwind", "storefront", "production"]} />
    </div>
  );
}

const regions: ScopeLevel[] = [
  {
    label: "Organization",
    options: [
      { id: "acme", name: "Acme Corp", description: "Enterprise" },
      { id: "initech", name: "Initech", description: "Startup" },
    ],
  },
  {
    label: "Region",
    options: [
      { id: "eu-west", name: "eu-west", description: "Dublin", badge: "Primary" },
      { id: "us-east", name: "us-east", description: "Virginia" },
      { id: "ap-south", name: "ap-south", description: "Mumbai" },
    ],
  },
];

/** Two levels for a cloud console; the region stays when you switch organizations. */
function ConsoleDemo() {
  return <ScopeSwitcher aria-label="Console scope" levels={regions} defaultValue={["acme", "eu-west"]} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ScopeSwitcher\n  levels={[\n    { label: "Team", options: teams },\n    { label: "Project", options: ([team]) => projectsFor(team) },${props.environment ? '\n    { label: "Environment", options: environments },' : ""}\n  ]}\n  value={path}\n  onValueChange={setPath}${props.recentLimit === 3 ? "" : `\n  recentLimit={${props.recentLimit}}`}\n/>`,
  propsTable: propDocs<ScopeSwitcherProps>()([
    { name: "levels", type: "ScopeLevel[]", description: "Levels top first: { label, options } where options can be a function of the ids picked above." },
    { name: "value", type: "string[]", description: "Controlled id per level." },
    { name: "defaultValue", type: "string[]", description: "Initial path; missing or stale ids fall back to the first option." },
    { name: "onValueChange", type: "(path: string[], level: number) => void", description: "Called with the full new path and the level that changed." },
    { name: "recentLimit", type: "number", default: "3", description: "Recent picks kept per level, shown first when the list isn't filtered." },
    { name: "aria-label", type: "string", default: '"Current scope"', description: "Name of the breadcrumb navigation." },
  ]),
  keyboard: [
    { keys: "ArrowLeft / ArrowRight", action: "Move between segments" },
    { keys: "ArrowDown / Enter", action: "Open the segment's list" },
    { keys: "Type", action: "Filter the list" },
    { keys: "ArrowUp / ArrowDown, Enter", action: "Pick a scope" },
    { keys: "Escape", action: "Close and return focus to the segment" },
  ],
  a11y: [
    "A nav landmark with an ordered list; the last segment carries aria-current.",
    "Each segment is a button with aria-haspopup=\"listbox\" and aria-expanded, named after its level and current pick.",
    "The filter is a combobox that tracks the active option with aria-activedescendant.",
  ],
  reducedMotion: "The list opens and closes without moving or scaling.",
  examples: [{ title: "Cloud console", description: "Organization and region; the region survives an organization switch.", Demo: ConsoleDemo }],
};

export default item;
