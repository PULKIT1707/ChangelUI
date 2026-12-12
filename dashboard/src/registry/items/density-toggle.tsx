import { DensityToggle, type Density, type DensityToggleProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { iconOnly: boolean; disabled: boolean };
const defaults: DemoProps = { iconOnly: false, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "iconOnly", label: "Icon only" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const PAD: Record<Density, string> = { compact: "py-1", default: "py-2", comfortable: "py-3.5" };
const ROWS = [
  ["INV-2041", "Acme Co.", "$1,240.00", "Paid"],
  ["INV-2040", "Globex", "$860.50", "Due"],
  ["INV-2039", "Initech", "$3,100.00", "Paid"],
  ["INV-2038", "Umbrella", "$420.00", "Overdue"],
];

function Table({ density }: { density: Density }) {
  return (
    <table className="w-full border-collapse text-left text-sm">
      <thead>
        <tr className="border-b border-pui-border text-xs text-pui-muted-foreground">
          {["Invoice", "Customer", "Amount", "Status"].map((h) => (
            <th key={h} scope="col" className="px-3 py-2 font-medium">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ROWS.map((r) => (
          <tr key={r[0]} className="border-b border-pui-border last:border-0">
            {r.map((c, i) => (
              <td key={i} className={`px-3 transition-[padding] duration-200 motion-reduce:transition-none ${PAD[density]} ${i === 2 ? "tabular-nums" : ""}`}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [density, setDensity] = useState<Density>("default");
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-pui-foreground">Invoices</span>
        <DensityToggle value={density} onValueChange={setDensity} iconOnly={props.iconOnly} disabled={props.disabled} />
      </div>
      <div className="overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface">
        <Table density={density} />
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <DensityToggle defaultValue="compact" />
    </div>
  );
}

/** A view-options popover style row where the toggle sits next to other settings. */
function ToolbarDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-pui-lg border border-pui-border bg-pui-surface p-4">
      <p className="m-0 text-xs font-medium uppercase tracking-wide text-pui-muted-foreground">View options</p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-pui-foreground">Density</span>
        <DensityToggle iconOnly defaultValue="comfortable" label="Board density" />
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-pui-foreground">Rows</span>
        <DensityToggle defaultValue="compact" labels={{ compact: "Tight", default: "Normal", comfortable: "Roomy" }} />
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
    `const [density, setDensity] = useState<Density>("default");\n\n<DensityToggle\n  value={density}\n  onValueChange={setDensity}${props.iconOnly ? "\n  iconOnly" : ""}${props.disabled ? "\n  disabled" : ""}\n/>`,
  propsTable: propDocs<DensityToggleProps>()([
    { name: "value", type: "\"compact\" | \"default\" | \"comfortable\"", description: "Controlled density." },
    { name: "defaultValue", type: "Density", default: "\"default\"", description: "Initial density when uncontrolled." },
    { name: "onValueChange", type: "(value: Density) => void", description: "Fires on every change." },
    { name: "label", type: "string", default: "\"Row density\"", description: "Accessible name of the radio group." },
    { name: "labels", type: "Partial<Record<Density, string>>", description: "Rename the options." },
    { name: "iconOnly", type: "boolean", default: "false", description: "Previews only; names stay as aria-label and title." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables the group." },
  ]),
  keyboard: [
    { keys: "Arrow keys", action: "Move and select (selection follows focus)" },
    { keys: "Home / End", action: "First / last option" },
  ],
  a11y: [
    "A radiogroup of radios with one tab stop (roving tabindex).",
    "Icon-only options keep their names through aria-label and a title tooltip.",
    "The previews are decorative and hidden from assistive tech.",
  ],
  reducedMotion: "The selection pill jumps instead of sliding.",
  examples: [{ title: "View options", description: "Icon-only and renamed variants.", Demo: ToolbarDemo }],
};

export default item;
