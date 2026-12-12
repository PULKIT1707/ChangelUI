import { UnitInput, unitPresets, type UnitInputProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  kind: "length" | "weight" | "temperature" | "distance";
  precision: number;
  showConversion: boolean;
  size: "sm" | "md" | "lg";
  invalid: boolean;
};

const defaults: DemoProps = { kind: "length", precision: 2, showConversion: true, size: "md", invalid: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "kind", label: "Units", options: ["length", "weight", "temperature", "distance"] },
  { type: "number", prop: "precision", label: "Precision", min: 0, max: 4, step: 1 },
  { type: "boolean", prop: "showConversion", label: "Conversion hint" },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "boolean", prop: "invalid", label: "Invalid" },
];

const starts = { length: 180, weight: 72, temperature: 21, distance: 5 } as const;
const names = { length: "Height", weight: "Weight", temperature: "Temperature", distance: "Distance" } as const;

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<number | null>(null);
  return (
    <div className="flex w-72 flex-col gap-2">
      <label htmlFor={`unit-${props.kind}`} className="text-sm font-medium text-pui-foreground">
        {names[props.kind]}
      </label>
      <UnitInput
        key={props.kind}
        id={`unit-${props.kind}`}
        units={unitPresets[props.kind]}
        defaultValue={starts[props.kind]}
        onValueChange={setValue}
        precision={props.precision}
        showConversion={props.showConversion}
        size={props.size}
        invalid={props.invalid}
      />
      <p className="text-xs text-pui-muted-foreground">
        Stored as: <code className="tabular-nums">{value ?? starts[props.kind]} {unitPresets[props.kind][0]?.label}</code>
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-52">
      <UnitInput aria-label="Weight" units={unitPresets.weight} defaultValue={72} tabIndex={-1} />
    </div>
  );
}

function ShippingBox() {
  return (
    <div className="grid w-full max-w-lg grid-cols-3 gap-3">
      {["Length", "Width", "Height"].map((dim, i) => (
        <div key={dim} className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-pui-muted-foreground">{dim}</span>
          <UnitInput aria-label={dim} units={unitPresets.length.slice(0, 2)} defaultValue={[40, 30, 20][i]} size="sm" showConversion={false} />
        </div>
      ))}
    </div>
  );
}

const cups = [
  { id: "ml", label: "ml", name: "milliliters", toBase: (v: number) => v, fromBase: (v: number) => v },
  { id: "cup", label: "cup", name: "cups", toBase: (v: number) => v * 240, fromBase: (v: number) => v / 240 },
  { id: "tbsp", label: "tbsp", name: "tablespoons", toBase: (v: number) => v * 15, fromBase: (v: number) => v / 15 },
];

function RecipeAmount() {
  return (
    <div className="flex w-72 flex-col gap-1.5">
      <span className="text-xs font-medium text-pui-muted-foreground">Milk</span>
      <UnitInput aria-label="Milk" units={cups} defaultValue={240} defaultUnit="cup" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `const [${p.kind === "temperature" ? "celsius" : "value"}, setValue] = useState<number | null>(${starts[p.kind]});\n\n<UnitInput\n  aria-label="${names[p.kind]}"\n  units={unitPresets.${p.kind}}\n  value={${p.kind === "temperature" ? "celsius" : "value"}}\n  onValueChange={setValue}${p.precision !== 2 ? `\n  precision={${p.precision}}` : ""}${p.showConversion ? "" : "\n  showConversion={false}"}${p.size !== "md" ? `\n  size="${p.size}"` : ""}${p.invalid ? "\n  invalid" : ""}\n/>`,
  propsTable: propDocs<UnitInputProps>()([
    { name: "units", type: "UnitDefinition[]", default: "unitPresets.length", description: "Units; the first is the base unit." },
    { name: "value", type: "number | null", description: "Value in the base unit." },
    { name: "defaultValue", type: "number | null", default: "null", description: "Uncontrolled start value." },
    { name: "onValueChange", type: "(value) => void", description: "Always in the base unit." },
    { name: "unit", type: "string", description: "Unit being typed in (controlled)." },
    { name: "defaultUnit", type: "string", description: "Start unit. Default: the first." },
    { name: "onUnitChange", type: "(unit) => void", description: "Unit switched." },
    { name: "precision", type: "number", default: "2", description: "Decimals kept when converting." },
    { name: "showConversion", type: "boolean", default: "true", description: "'= 70.87 in' hint." },
    { name: "invalid", type: "boolean", default: "false", description: "Danger border." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Field height." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Field, then the selected unit" },
    { keys: "← →", action: "Switch unit (converts the value)" },
  ],
  a11y: [
    "The unit switch is a radio group; each unit has its spoken name (\"inches\").",
    "The conversion hint is linked to the field with aria-describedby.",
    "inputMode=\"decimal\" brings up the number keyboard on phones; a comma is read as a decimal point.",
  ],
  reducedMotion: "The unit thumb jumps instead of sliding.",
  examples: [
    { title: "Parcel size", description: "Three compact fields, cm / in.", Demo: ShippingBox, wide: true },
    { title: "Custom units", description: "Kitchen measures with ml as the base unit.", Demo: RecipeAmount },
  ],
};

export default item;
