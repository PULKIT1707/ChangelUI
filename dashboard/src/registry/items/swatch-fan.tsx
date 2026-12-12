import { SwatchFan, type SwatchFanItem, type SwatchFanProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { spread: number; size: string; fanned: string; showValue: boolean };
const defaults: DemoProps = { spread: 64, size: "md", fanned: "auto", showValue: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "spread", label: "Spread (deg)", min: 20, max: 100, step: 4 },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
  { type: "select", prop: "fanned", label: "Fanned", options: ["auto", "open", "stacked"] },
  { type: "boolean", prop: "showValue", label: "Show value" },
];

const themes: SwatchFanItem[] = [
  { value: "dune", label: "Dune", colors: ["oklch(0.93 0.04 80)", "oklch(0.82 0.09 70)", "oklch(0.66 0.12 55)", "oklch(0.45 0.08 45)"] },
  { value: "fjord", label: "Fjord", colors: ["oklch(0.94 0.03 220)", "oklch(0.78 0.08 220)", "oklch(0.58 0.12 235)", "oklch(0.38 0.09 250)"] },
  { value: "moss", label: "Moss", colors: ["oklch(0.94 0.04 130)", "oklch(0.8 0.1 135)", "oklch(0.6 0.12 145)", "oklch(0.4 0.08 155)"] },
  { value: "dusk", label: "Dusk", colors: ["oklch(0.92 0.04 330)", "oklch(0.76 0.11 340)", "oklch(0.56 0.16 310)", "oklch(0.36 0.12 290)"] },
  { value: "ember", label: "Ember", colors: ["oklch(0.94 0.05 60)", "oklch(0.8 0.14 45)", "oklch(0.64 0.19 30)", "oklch(0.44 0.14 25)"] },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <SwatchFan
      aria-label="Workspace theme"
      swatches={themes}
      spread={props.spread}
      size={props.size as SwatchFanProps["size"]}
      fanned={props.fanned === "auto" ? undefined : props.fanned === "open"}
      showValue={props.showValue}
    />
  );
}

function Mini() {
  return <SwatchFan aria-label="Theme" swatches={themes} size="sm" fanned defaultValue="fjord" showValue={false} />;
}

const wallPaints: SwatchFanItem[] = [
  { value: "linen", label: "Linen", colors: ["oklch(0.95 0.02 85)"] },
  { value: "sage", label: "Sage", colors: ["oklch(0.8 0.05 140)"] },
  { value: "harbor", label: "Harbor", colors: ["oklch(0.6 0.07 230)"] },
  { value: "clay", label: "Clay", colors: ["oklch(0.68 0.1 45)"] },
  { value: "ink", label: "Ink", colors: ["oklch(0.32 0.04 260)"], disabled: true },
];

/** Single paint chips, with one sold out. */
function PaintDemo() {
  const [paint, setPaint] = useState("sage");
  return (
    <div className="flex flex-col items-center gap-2">
      <SwatchFan aria-label="Wall paint" swatches={wallPaints} value={paint} onValueChange={setPaint} spread={48} />
      <p className="m-0 text-xs text-pui-muted-foreground">Ink is out of stock. Selected: {paint}.</p>
    </div>
  );
}

const chartSchemes: SwatchFanItem[] = [
  { value: "brand", label: "Brand", colors: ["var(--pui-chart-1)", "var(--pui-chart-2)", "var(--pui-chart-3)", "var(--pui-chart-4)", "var(--pui-chart-5)"] },
  { value: "cool", label: "Cool", colors: ["var(--pui-chart-6)", "var(--pui-chart-2)", "var(--pui-chart-7)"] },
  { value: "warm", label: "Warm", colors: ["var(--pui-chart-4)", "var(--pui-chart-3)", "var(--pui-chart-8)"] },
];

/** Chart color schemes from theme tokens, always fanned. */
function ChartDemo() {
  return <SwatchFan aria-label="Chart colors" swatches={chartSchemes} fanned size="sm" spread={40} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<SwatchFan\n  aria-label="Workspace theme"\n  swatches={themes}\n  value={theme}\n  onValueChange={setTheme}${props.spread !== 64 ? `\n  spread={${props.spread}}` : ""}${props.size !== "md" ? `\n  size="${props.size}"` : ""}${props.fanned !== "auto" ? `\n  fanned={${props.fanned === "open"}}` : ""}${props.showValue ? "" : "\n  showValue={false}"}\n/>`,
  propsTable: propDocs<SwatchFanProps>()([
    { name: "swatches", type: "{ value: string; label: string; colors: string[]; disabled?: boolean }[]", description: "Palettes, each a stack of CSS colors." },
    { name: "value", type: "string | null", description: "Controlled selected value." },
    { name: "defaultValue", type: "string | null", description: "Initial value; default the first enabled swatch." },
    { name: "onValueChange", type: "(value: string) => void", description: "Called when a palette is chosen." },
    { name: "spread", type: "number", default: "64", description: "Total fan angle in degrees." },
    { name: "fanned", type: "boolean", description: "Force spread or stacked; default spreads on hover and focus." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "Card size." },
    { name: "showValue", type: "boolean", default: "true", description: "Show the chosen palette under the fan." },
  ]),
  a11y: [
    "A radiogroup of radio buttons named by palette; give the group an aria-label.",
    "Arrow keys move and select with wrap-around, Home and End jump; disabled swatches are skipped.",
    "Only the selected card is in the tab order.",
  ],
  reducedMotion: "The fan stays spread and cards move without springs or hover lift.",
  examples: [
    { title: "Wall paint", description: "Single chips, controlled, one disabled.", Demo: PaintDemo },
    { title: "Chart schemes", description: "Theme chart tokens, always fanned.", Demo: ChartDemo },
  ],
};
export default item;
