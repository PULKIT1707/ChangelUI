import { CartStepper, type CartStepperProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { size: "sm" | "md" | "lg"; max: number; disabled: boolean };
const defaults: DemoProps = { size: "md", max: 6, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "number", prop: "max", label: "Max", min: 1, max: 20, step: 1 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const PRODUCTS = [
  { name: "Hass avocados", price: 1.25, note: "Each" },
  { name: "Sourdough loaf", price: 5.5, note: "800 g" },
  { name: "Oat milk", price: 3.4, note: "1 L" },
];
const money = (n: number) => `$${n.toFixed(2)}`;

function Preview({ props }: { props: DemoProps }) {
  const [qty, setQty] = useState<number[]>([0, 2, 0]);
  const total = qty.reduce((sum, q, i) => sum + q * (PRODUCTS[i]?.price ?? 0), 0);
  const count = qty.reduce((a, b) => a + b, 0);
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {PRODUCTS.map((p, i) => (
        <div key={p.name} className="flex items-center gap-3 rounded-pui-lg border border-pui-border bg-pui-surface p-3">
          <span aria-hidden="true" className="size-12 shrink-0 rounded-pui-md bg-pui-muted" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium text-pui-foreground">{p.name}</span>
            <span className="text-xs text-pui-muted-foreground">
              {money(p.price)} · {p.note}
            </span>
          </div>
          <CartStepper
            itemLabel={p.name}
            value={qty[i]}
            onValueChange={(q) => setQty((list) => list.map((v, j) => (j === i ? q : v)))}
            max={props.max}
            size={props.size}
            disabled={props.disabled}
          />
        </div>
      ))}
      <div className="flex items-center justify-between px-1 pt-1 text-sm">
        <span className="text-pui-muted-foreground">
          {count} {count === 1 ? "item" : "items"}
        </span>
        <span className="font-semibold tabular-nums text-pui-foreground">{money(total)}</span>
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex items-center gap-3">
      <CartStepper itemLabel="Apples" />
      <CartStepper itemLabel="Pears" defaultValue={2} />
    </div>
  );
}

/** Product cards with the stepper floating on the image, as in delivery apps, plus a weighed item. */
function GridDemo() {
  const items = [
    { name: "Bananas", unit: "kg", start: 1 },
    { name: "Espresso beans", start: 0 },
    { name: "Greek yogurt", start: 0 },
  ];
  return (
    <div className="grid w-full max-w-lg grid-cols-3 gap-3">
      {items.map((x) => (
        <div key={x.name} className="flex flex-col gap-2">
          <div className="relative aspect-square rounded-pui-lg bg-pui-muted">
            <CartStepper itemLabel={x.name} unit={x.unit} defaultValue={x.start} size="sm" className="absolute bottom-2 right-2" />
          </div>
          <span className="text-xs font-medium text-pui-foreground">{x.name}</span>
        </div>
      ))}
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [qty, setQty] = useState(0);\n\n<CartStepper\n  itemLabel="Hass avocados"\n  value={qty}\n  onValueChange={setQty}\n  max={${props.max}}${props.size !== "md" ? `\n  size="${props.size}"` : ""}${props.disabled ? "\n  disabled" : ""}\n/>`,
  propsTable: propDocs<CartStepperProps>()([
    { name: "itemLabel", type: "string", required: true, description: "Product name used in every accessible label." },
    { name: "value", type: "number", description: "Controlled quantity." },
    { name: "defaultValue", type: "number", default: "0", description: "Initial quantity when uncontrolled." },
    { name: "onValueChange", type: "(quantity: number) => void", description: "Fires on every change." },
    { name: "max", type: "number", default: "99", description: "Upper limit; plus disables with a \"Limit n per order\" hint." },
    { name: "addLabel", type: "string", default: "\"Add\"", description: "Text of the collapsed button." },
    { name: "unit", type: "string", description: "Unit after the number, e.g. \"kg\"." },
    { name: "size", type: "\"sm\" | \"md\" | \"lg\"", default: "\"md\"", description: "32, 36 or 44px tall." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables the control." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Add, add one or remove one" },
    { keys: "Tab", action: "Move between minus and plus" },
  ],
  a11y: [
    "Buttons are named with the product (\"Add one Hass avocados\"); at one unit minus becomes \"Remove … from cart\".",
    "The quantity is an output with a polite live region.",
    "Focus moves to plus when the stepper opens and back to Add when it closes, so it is never lost.",
  ],
  reducedMotion: "No width spring or number roll; the stepper swaps in place.",
  examples: [{ title: "Product grid", description: "Small steppers on product images, with a unit.", Demo: GridDemo }],
};
export default item;
