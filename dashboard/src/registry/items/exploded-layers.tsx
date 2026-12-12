import { ExplodedLayers, type ExplodedLayer, type ExplodedLayersProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { gap: number; explodeOnHover: boolean; defaultExploded: boolean; showList: boolean };
const defaults: DemoProps = { gap: 56, explodeOnHover: true, defaultExploded: true, showList: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "gap", label: "Gap (px)", min: 16, max: 120, step: 4 },
  { type: "boolean", prop: "defaultExploded", label: "Start exploded" },
  { type: "boolean", prop: "explodeOnHover", label: "Explode on hover" },
  { type: "boolean", prop: "showList", label: "Layer list" },
];

const CARD: ExplodedLayer[] = [
  { id: "bg", label: "Background", content: <div className="size-full bg-[linear-gradient(135deg,var(--pui-chart-1),var(--pui-chart-5))]" /> },
  {
    id: "card",
    label: "Card",
    content: (
      <div className="grid size-full place-items-center">
        <div className="h-[70%] w-[78%] rounded-pui-lg bg-pui-surface shadow-lg" />
      </div>
    ),
  },
  {
    id: "text",
    label: "Text",
    content: (
      <div className="flex size-full flex-col justify-center gap-2 px-[18%]">
        <span className="h-3 w-3/4 rounded-pui-full bg-pui-foreground" />
        <span className="h-2 w-full rounded-pui-full bg-pui-muted-foreground opacity-60" />
        <span className="h-2 w-2/3 rounded-pui-full bg-pui-muted-foreground opacity-60" />
      </div>
    ),
  },
  {
    id: "button",
    label: "Button",
    content: (
      <div className="flex size-full items-end justify-end p-[16%]">
        <span className="rounded-pui-full bg-pui-primary px-3 py-1 text-xs font-semibold text-pui-primary-foreground">Get started</span>
      </div>
    ),
  },
];

function Preview({ props }: { props: DemoProps }) {
  return <ExplodedLayers key={String(props.defaultExploded)} layers={CARD} gap={props.gap} defaultExploded={props.defaultExploded} explodeOnHover={props.explodeOnHover} showList={props.showList} label="Sign-up card" />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <ExplodedLayers layers={CARD} defaultExploded showList={false} width={110} height={78} gap={22} explodeOnHover={false} />
    </div>
  );
}

const MAP: ExplodedLayer[] = [
  { id: "land", label: "Land", content: <div className="size-full bg-[radial-gradient(circle_at_30%_40%,var(--pui-chart-3),var(--pui-success))] opacity-80" /> },
  {
    id: "roads",
    label: "Roads",
    content: (
      <svg viewBox="0 0 100 70" className="size-full" fill="none" stroke="var(--pui-warning)" strokeWidth={2.5}>
        <path d="M0 50 C30 40 50 60 100 30" />
        <path d="M40 0 C45 30 30 50 35 70" />
      </svg>
    ),
  },
  {
    id: "pins",
    label: "Pins",
    content: (
      <div className="relative size-full">
        <span className="absolute left-[30%] top-[40%] size-3 rounded-pui-full bg-pui-danger ring-2 ring-pui-background" />
        <span className="absolute left-[66%] top-[30%] size-3 rounded-pui-full bg-pui-danger ring-2 ring-pui-background" />
      </div>
    ),
  },
];

function MapDemo() {
  return <ExplodedLayers layers={MAP} width={220} height={150} gap={44} label="Map layers" />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ExplodedLayers\n  label="Sign-up card"\n  layers={[\n    { id: "bg", label: "Background", content: <Background /> },\n    { id: "card", label: "Card", content: <Card /> },\n    { id: "text", label: "Text", content: <Copy /> },\n  ]}${p.gap !== 56 ? `\n  gap={${p.gap}}` : ""}${p.defaultExploded ? "\n  defaultExploded" : ""}${p.explodeOnHover ? "" : "\n  explodeOnHover={false}"}${p.showList ? "" : "\n  showList={false}"}\n/>`,
  propsTable: propDocs<ExplodedLayersProps>()([
    { name: "layers", type: "readonly { id; label; content }[]", description: "Layers, bottom first.", required: true },
    { name: "exploded", type: "boolean", description: "Controlled exploded state." },
    { name: "defaultExploded", type: "boolean", default: "false", description: "Starting state when uncontrolled." },
    { name: "onExplodedChange", type: "(exploded: boolean) => void", description: "Fires when the toggle changes." },
    { name: "explodeOnHover", type: "boolean", default: "true", description: "Also explode while the pointer is over the stack." },
    { name: "gap", type: "number", default: "56", description: "Space between exploded layers in px." },
    { name: "width", type: "number", default: "280", description: "Stack width in px." },
    { name: "height", type: "number", default: "200", description: "Stack height in px." },
    { name: "showList", type: "boolean", default: "true", description: "Toggle button and layer list." },
    { name: "label", type: "string", default: '"Layers"', description: "Accessible name of the stack." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Reach the toggle, then each layer name" },
    { keys: "Enter / Space", action: "Explode or collapse" },
  ],
  a11y: [
    "The toggle is a button with aria-pressed; focusing a layer name explodes the stack and lifts and outlines that layer, so it works without hover.",
    "Each layer is a named group, and the list reads top first like a design tool's layer panel.",
  ],
  reducedMotion: "The stack tilts and separates at once, without the spring.",
  examples: [{ title: "Map layers", description: "Smaller stack, three layers.", Demo: MapDemo }],
};

export default item;
