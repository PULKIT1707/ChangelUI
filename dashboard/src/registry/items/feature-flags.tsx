import { FeatureFlags, type FeatureFlag, type FeatureFlagEnvironment, type FeatureFlagsProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { protectProduction: boolean; rolloutStep: number; disabled: boolean };
const defaults: DemoProps = { protectProduction: true, rolloutStep: 5, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "protectProduction", label: "Confirm in production" },
  { type: "number", prop: "rolloutStep", label: "Rollout step", min: 1, max: 25, step: 1 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const seed: FeatureFlag[] = [
  {
    key: "new-checkout",
    name: "New checkout",
    description: "One-page checkout with saved cards.",
    enabled: { dev: true, staging: true, production: false },
    rollout: 25,
  },
  {
    key: "ai-summaries",
    name: "AI summaries",
    description: "Summaries at the top of long threads.",
    enabled: { dev: true, staging: true, production: true },
    rollout: 60,
  },
  { key: "dark-charts", name: "Dark chart palette", enabled: { dev: true, staging: false, production: false } },
  {
    key: "usage-billing",
    name: "Usage-based billing",
    description: "Meters API calls per workspace.",
    enabled: { dev: false, staging: false, production: false },
    rollout: 0,
  },
];

function Preview({ props }: { props: DemoProps }) {
  const [flags, setFlags] = useState(seed);
  const [last, setLast] = useState("No changes yet");
  const environments: FeatureFlagEnvironment[] = [
    { id: "dev", label: "Development" },
    { id: "staging", label: "Staging" },
    { id: "production", label: "Production", protected: props.protectProduction },
  ];
  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <FeatureFlags
        environments={environments}
        flags={flags}
        rolloutStep={props.rolloutStep}
        disabled={props.disabled}
        onFlagsChange={(next, change) => {
          setFlags(next);
          setLast(
            change.type === "toggle"
              ? `${change.key} turned ${change.enabled ? "on" : "off"} in ${change.environment}`
              : `${change.key} rollout set to ${change.rollout}%`,
          );
        }}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">Audit log: {last}</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-44 flex-col gap-1.5 rounded-pui-md border border-pui-border bg-pui-surface p-2 text-[0.6rem]">
      {[
        ["new-checkout", 5, true],
        ["ai-summaries", 12, false],
      ].map(([k, lit, on]) => (
        <div key={String(k)} className="flex items-center justify-between gap-2">
          <span className="font-mono text-pui-foreground">{k}</span>
          <span className="flex gap-[1px]">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={i < Number(lit) / 2 ? "h-2 w-0.5 bg-pui-primary" : "h-2 w-0.5 bg-pui-muted"} />
            ))}
          </span>
          <span className={on ? "h-2.5 w-4 rounded-full bg-pui-primary" : "h-2.5 w-4 rounded-full bg-pui-muted"} />
        </div>
      ))}
    </div>
  );
}

function RegionsDemo() {
  return (
    <FeatureFlags
      environments={[
        { id: "eu", label: "EU", protected: true },
        { id: "us", label: "US", protected: true },
      ]}
      defaultFlags={[
        { key: "maintenance-banner", name: "Maintenance banner", enabled: { eu: false, us: true } },
        { key: "fast-search", name: "Faster search", enabled: { eu: true, us: true }, rollout: 10 },
      ]}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<FeatureFlags\n  environments={[\n    { id: "dev", label: "Development" },\n    { id: "staging", label: "Staging" },\n    { id: "production", label: "Production"${p.protectProduction ? ", protected: true" : ""} },\n  ]}\n  flags={flags}\n  onFlagsChange={(next, change) => {\n    setFlags(next);\n    audit(change);\n  }}${p.rolloutStep !== 5 ? `\n  rolloutStep={${p.rolloutStep}}` : ""}\n/>`,
  propsTable: propDocs<FeatureFlagsProps>()([
    { name: "environments", type: "FeatureFlagEnvironment[]", required: true, description: "{ id, label, protected? }. Protected columns ask before any change." },
    { name: "flags", type: "FeatureFlag[]", description: "{ key, name, description?, enabled: Record<envId, boolean>, rollout? }." },
    { name: "defaultFlags", type: "FeatureFlag[]", default: "[]", description: "Initial flags when uncontrolled." },
    { name: "onFlagsChange", type: "(flags, change) => void", description: 'change is { type: "toggle", key, environment, enabled } or { type: "rollout", key, rollout }.' },
    { name: "rolloutStep", type: "number", default: "5", description: "Rollout slider step in percent." },
    { name: "disabled", type: "boolean", default: "false", description: "Read-only view." },
  ]),
  keyboard: [
    { keys: "Space", action: "Toggle a flag in an environment" },
    { keys: "← →", action: "Change the rollout share" },
    { keys: "Enter / Esc", action: "Confirm or cancel a protected change" },
  ],
  a11y: [
    "A table of switches named “New checkout in Production”; protected columns show a lock.",
    "A protected change opens an inline alertdialog, moves focus to its confirm button and returns focus to the switch after.",
    "The rollout slider reads “25% of users”.",
  ],
  reducedMotion: "The confirm strip fades instead of expanding, and the changed switch doesn't glow.",
  examples: [{ title: "Regions, both protected", description: "Uncontrolled flags where every change needs a confirm.", Demo: RegionsDemo }],
};
export default item;
