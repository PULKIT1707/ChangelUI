import { AmountPicker, type AmountPickerProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  currency: string;
  min: number;
  max: number;
  showRecommended: boolean;
  disabled: boolean;
};
const defaults: DemoProps = { currency: "USD", min: 5, max: 1000, showRecommended: true, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "currency", label: "Currency", options: ["USD", "EUR", "GBP", "JPY", "INR"] },
  { type: "number", prop: "min", label: "Minimum", min: 1, max: 50, step: 1 },
  { type: "number", prop: "max", label: "Maximum", min: 100, max: 5000, step: 100 },
  { type: "boolean", prop: "showRecommended", label: "Popular tag" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
const LOCALES: Record<string, string> = { USD: "en-US", EUR: "de-DE", GBP: "en-GB", JPY: "ja-JP", INR: "en-IN" };
function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<number | null>(50);
  const presets = props.currency === "JPY" ? [1000, 3000, 5000, 10000] : [10, 25, 50, 100];
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <AmountPicker
        key={props.currency}
        label="Choose a donation"
        presets={presets}
        currency={props.currency}
        locale={LOCALES[props.currency]}
        min={props.currency === "JPY" ? props.min * 100 : props.min}
        max={props.currency === "JPY" ? props.max * 100 : props.max}
        recommended={props.showRecommended ? presets[2] : undefined}
        hints={{ [presets[0]!]: "A school kit", [presets[1]!]: "A week of meals", [presets[2]!]: "A month of meals", [presets[3]!]: "Clean water" }}
        disabled={props.disabled}
        value={value}
        onValueChange={setValue}
      />
      <button type="button" disabled={value == null || props.disabled} className="h-10 rounded-pui-md bg-pui-foreground text-sm font-medium text-pui-background disabled:opacity-40">
        {value == null ? "Choose an amount" : `Donate ${new Intl.NumberFormat(LOCALES[props.currency], { style: "currency", currency: props.currency, maximumFractionDigits: 2 }).format(value)}`}
      </button>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72 scale-90">
      <AmountPicker presets={[5, 10, 20]} defaultValue={10} recommended={10} />
    </div>
  );
}
/** Tipping after a ride: percentages turned into amounts, no hints, a low minimum. */
function TipDemo() {
  const fare = 23.4;
  const [tip, setTip] = useState<number | null>(null);
  const presets = [0.15, 0.18, 0.2, 0.25].map((p) => Math.round(fare * p * 100) / 100);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <AmountPicker label={`Add a tip for Sam (fare $${fare.toFixed(2)})`} customLabel="Custom tip" presets={presets} min={0.5} max={100} recommended={presets[1]} hints={{ [presets[0]!]: "15%", [presets[1]!]: "18%", [presets[2]!]: "20%", [presets[3]!]: "25%" }} value={tip} onValueChange={setTip} />
      <p className="m-0 text-xs text-pui-muted-foreground">Total {tip == null ? `$${fare.toFixed(2)}` : `$${(fare + tip).toFixed(2)}`}</p>
    </div>
  );
}
/** Wallet top-up in euros with German formatting ("12,50" works). */
function TopUpDemo() {
  return <AmountPicker label="Top up your wallet" presets={[20, 50, 100]} currency="EUR" locale="de-DE" min={10} max={500} defaultValue={50} />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [amount, setAmount] = useState<number | null>(50);\n\n<AmountPicker\n  label="Choose a donation"\n  presets={[10, 25, 50, 100]}\n  currency="${props.currency}"\n  min={${props.min}}\n  max={${props.max}}${props.showRecommended ? "\n  recommended={50}" : ""}\n  hints={{ 50: "A month of meals" }}\n  value={amount}\n  onValueChange={setAmount}\n/>`,
  propsTable: propDocs<AmountPickerProps>()([
    { name: "presets", type: "number[]", description: "One-tap amounts in major units." },
    { name: "currency", type: "string", default: '"USD"', description: "ISO 4217 code." },
    { name: "locale", type: "string", default: '"en-US"', description: "Formatting locale." },
    { name: "value", type: "number | null", description: "Controlled amount; null when none is valid." },
    { name: "defaultValue", type: "number | null", default: "null", description: "Initial amount." },
    { name: "onValueChange", type: "(value: number | null) => void", description: "Called with the chosen or typed amount." },
    { name: "min", type: "number", default: "1", description: "Smallest allowed custom amount." },
    { name: "max", type: "number", description: "Largest allowed custom amount." },
    { name: "label", type: "ReactNode", default: '"Amount"', description: "Group label." },
    { name: "customLabel", type: "string", default: '"Other amount"', description: "Custom field label." },
    { name: "recommended", type: "number", description: "Preset tagged Popular." },
    { name: "hints", type: "Record<number, ReactNode>", description: "Small line under a preset." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables chips and field." },
  ]),
  keyboard: [
    { keys: "Arrow keys", action: "Move between presets and select" },
    { keys: "Tab", action: "Move from the presets to the custom field" },
  ],
  a11y: [
    "Presets are a radio group named by the label, with one tab stop and arrow-key selection.",
    "The custom field is labelled, uses a decimal keypad and reports out-of-range amounts through aria-invalid and a status line.",
  ],
  reducedMotion: "The selection pill jumps to the chosen preset instead of sliding.",
  examples: [
    { title: "Tip after a ride", description: "Percentages shown as hints under computed amounts.", Demo: TipDemo },
    { title: "Wallet top-up", description: "Euro formatting with a comma decimal.", Demo: TopUpDemo },
  ],
};
export default item;
