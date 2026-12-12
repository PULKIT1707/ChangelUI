import { ToggleTile, type ToggleTileProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  label: string;
  tone: "primary" | "success" | "warning" | "danger" | "info" | "neutral";
  layout: "wide" | "square";
  details: boolean;
  slowNetwork: boolean;
  disabled: boolean;
};

const defaults: DemoProps = { label: "Wi-Fi", tone: "primary", layout: "wide", details: true, slowNetwork: true, disabled: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "label", label: "Label", maxLength: 24 },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "success", "warning", "danger", "info", "neutral"] },
  { type: "select", prop: "layout", label: "Layout", options: ["wide", "square"] },
  { type: "boolean", prop: "details", label: "Details button" },
  { type: "boolean", prop: "slowNetwork", label: "Pending step" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const svg = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const WifiIcon = () => (
  <svg {...svg}>
    <path d="M5 12.5a10 10 0 0 1 14 0" />
    <path d="M8.5 16a5 5 0 0 1 7 0" />
    <path d="M2 9a14 14 0 0 1 20 0" />
    <circle cx="12" cy="19.5" r="1" fill="currentColor" />
  </svg>
);
const MoonIcon = () => (
  <svg {...svg}>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
  </svg>
);
const PlaneIcon = () => (
  <svg {...svg}>
    <path d="M10 14 3 11l1.5-1.5 7 1 4-4.5a2 2 0 0 1 3 3l-4.5 4 1 7L13.5 21l-3-7Z" />
  </svg>
);
const LockIcon = () => (
  <svg {...svg}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

function usePendingToggle(initial: boolean, slow: boolean) {
  const [on, setOn] = useState(initial);
  const [pending, setPending] = useState(false);
  const change = (next: boolean) => {
    if (!slow) return setOn(next);
    setPending(true);
    window.setTimeout(() => {
      setOn(next);
      setPending(false);
    }, 900);
  };
  return { on, pending, change };
}

function Preview({ props }: { props: DemoProps }) {
  const wifi = usePendingToggle(true, props.slowNetwork);
  const [opened, setOpened] = useState(0);
  return (
    <div className="flex flex-col items-center gap-3">
      <ToggleTile
        label={props.label}
        icon={<WifiIcon />}
        pressed={wifi.on}
        pending={wifi.pending}
        onPressedChange={wifi.change}
        onText="On · Studio 5G"
        tone={props.tone}
        layout={props.layout}
        disabled={props.disabled}
        onDetails={props.details ? () => setOpened((n) => n + 1) : undefined}
      />
      {opened > 0 ? <p className="text-xs text-pui-muted-foreground">Opened network settings ({opened})</p> : null}
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none grid grid-cols-2 gap-2">
      <ToggleTile label="Wi-Fi" icon={<WifiIcon />} defaultPressed className="min-w-0" />
      <ToggleTile label="Focus" icon={<MoonIcon />} className="min-w-0" />
    </div>
  );
}

function ControlCenter() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-2.5 rounded-pui-xl border border-pui-border bg-pui-muted/40 p-3">
      <ToggleTile label="Wi-Fi" icon={<WifiIcon />} defaultPressed onText="On · Home" onDetails={() => {}} className="min-w-0" />
      <ToggleTile label="Do not disturb" icon={<MoonIcon />} tone="info" onText="Until 7:00" className="min-w-0" />
      <ToggleTile label="Airplane mode" icon={<PlaneIcon />} tone="warning" className="min-w-0" />
      <ToggleTile label="Screen lock" icon={<LockIcon />} tone="success" defaultPressed onText="After 5 min" className="min-w-0" />
    </div>
  );
}

function SquareTiles() {
  return (
    <div className="flex gap-2.5">
      <ToggleTile layout="square" label="Focus" icon={<MoonIcon />} tone="info" defaultPressed onText="Work" onDetails={() => {}} />
      <ToggleTile layout="square" label="Travel" icon={<PlaneIcon />} tone="warning" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ToggleTile\n  label="${p.label}"\n  icon={<WifiIcon />}\n  pressed={wifiOn}\n  onPressedChange={setWifiOn}${p.slowNetwork ? "\n  pending={saving}" : ""}\n  onText="On · Studio 5G"${p.tone !== "primary" ? `\n  tone="${p.tone}"` : ""}${p.layout !== "wide" ? `\n  layout="${p.layout}"` : ""}${p.details ? "\n  onDetails={openNetworkSettings}" : ""}${p.disabled ? "\n  disabled" : ""}\n/>`,
  propsTable: propDocs<ToggleTileProps>()([
    { name: "label", type: "string", required: true, description: "Setting name; the toggle's accessible name." },
    { name: "icon", type: "ReactNode", description: "Shown in the round badge." },
    { name: "pressed", type: "boolean", description: "Controlled state." },
    { name: "defaultPressed", type: "boolean", default: "false", description: "Uncontrolled start." },
    { name: "onPressedChange", type: "(pressed) => void", description: "Toggle requested." },
    { name: "onText", type: "ReactNode", default: '"On"', description: "State line when on." },
    { name: "offText", type: "ReactNode", default: '"Off"', description: "State line when off." },
    { name: "pending", type: "boolean", default: "false", description: "Spinner, 'Turning on…', clicks ignored." },
    { name: "onDetails", type: "() => void", description: "Adds a chevron button for details." },
    { name: "detailsLabel", type: "string", default: "`${label} settings`", description: "Chevron button name." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Fill when on." },
    { name: "layout", type: '"wide" | "square"', default: '"wide"', description: "Row or square tile." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables both buttons." },
  ]),
  keyboard: [
    { keys: "Space / Enter", action: "Toggle" },
    { keys: "Tab", action: "Toggle, then the details chevron" },
  ],
  a11y: [
    "The tile is a toggle button with aria-pressed; its name is the label and the state line is its description.",
    "While pending it sets aria-busy and ignores clicks, so a slow change is never sent twice.",
    "The details chevron is a separate button, so opening settings never flips the toggle.",
  ],
  reducedMotion: "The icon swaps without the spin and the tile does not scale on press.",
  examples: [
    { title: "Control center", description: "Four tiles in a grid with different tones.", Demo: ControlCenter, wide: true },
    { title: "Square tiles", description: "layout=\"square\" with a corner chevron.", Demo: SquareTiles },
  ],
};

export default item;
