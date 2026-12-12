import { LineItemsEditor, type LineItem, type LineItemsEditorProps, type LineItemsTotals } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  currency: string;
  taxRate: number;
  discountRate: number;
};

const defaults: DemoProps = { currency: "USD", taxRate: 8.25, discountRate: 10 };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "currency", label: "Currency", options: ["USD", "EUR", "GBP", "INR"] },
  { type: "number", prop: "taxRate", label: "Tax (%)", min: 0, max: 25, step: 0.25 },
  { type: "number", prop: "discountRate", label: "Discount (%)", min: 0, max: 50, step: 5 },
];

const LOCALES: Record<string, string> = { USD: "en-US", EUR: "de-DE", GBP: "en-GB", INR: "en-IN" };

const invoice: LineItem[] = [
  { id: "a", description: "Brand workshop (half day)", quantity: 1, price: 1200 },
  { id: "b", description: "Landing page design", quantity: 3, price: 450 },
  { id: "c", description: "Stock photo licenses", quantity: 6, price: 24.5 },
];

function Preview({ props }: { props: DemoProps }) {
  const [items, setItems] = useState<LineItem[]>(invoice);
  const [totals, setTotals] = useState<LineItemsTotals | null>(null);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <LineItemsEditor
        label="Invoice INV-2044"
        items={items}
        onItemsChange={(next, t) => {
          setItems(next);
          setTotals(t);
        }}
        currency={props.currency}
        locale={LOCALES[props.currency]}
        taxRate={props.taxRate}
        discountRate={props.discountRate}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">
        {totals ? `${items.length} lines · total ${totals.total.toFixed(2)} ${props.currency}` : "Enter on the last row adds a line. Alt+↑/↓ moves a row."}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-[34rem] origin-top-left scale-[0.6]">
      <LineItemsEditor defaultItems={invoice.slice(0, 2)} taxRate={8} />
    </div>
  );
}

/** A quote that starts empty. */
function EmptyDemo() {
  return <LineItemsEditor label="New quote" addLabel="Add service" />;
}

/** Tax only, in euros. */
function EuroDemo() {
  return (
    <LineItemsEditor
      label="Order"
      currency="EUR"
      locale="de-DE"
      taxRate={19}
      defaultItems={[
        { id: "1", description: "Espresso beans, 1 kg", quantity: 2, price: 24.9 },
        { id: "2", description: "Grinder service", quantity: 1, price: 39 },
      ]}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<LineItemsEditor\n  items={items}\n  onItemsChange={(items, totals) => save(items, totals)}${props.currency === "USD" ? "" : `\n  currency="${props.currency}"\n  locale="${LOCALES[props.currency]}"`}${props.taxRate ? `\n  taxRate={${props.taxRate}}` : ""}${props.discountRate ? `\n  discountRate={${props.discountRate}}` : ""}\n/>`,
  propsTable: propDocs<LineItemsEditorProps>()([
    { name: "items", type: "LineItem[]", description: "Controlled rows: { id, description, quantity, price }." },
    { name: "defaultItems", type: "LineItem[]", default: "[]", description: "Initial rows when uncontrolled." },
    { name: "onItemsChange", type: "(items, totals) => void", description: "Called on every edit with the rows and the new totals." },
    { name: "currency", type: "string", default: '"USD"', description: "ISO 4217 code." },
    { name: "locale", type: "string", default: '"en-US"', description: "Formatting locale." },
    { name: "taxRate", type: "number", default: "0", description: "Tax in percent, applied after the discount." },
    { name: "discountRate", type: "number", default: "0", description: "Discount in percent of the subtotal." },
    { name: "label", type: "string", default: '"Line items"', description: "Accessible name of the table." },
    { name: "addLabel", type: "string", default: '"Add item"', description: "Add button text." },
  ]),
  keyboard: [
    { keys: "Enter", action: "Next row in the same column; on the last row, add a row" },
    { keys: "ArrowUp / ArrowDown", action: "Same column in the previous or next row" },
    { keys: "Alt + ArrowUp / ArrowDown", action: "Move the row up or down" },
  ],
  a11y: [
    "A real table with column headers; every input is named with its column and row, e.g. \"Quantity, row 2\".",
    "Remove buttons name the line they remove, and focus moves to the next row (or Add item) afterwards.",
    "A status region announces added, removed and moved rows.",
  ],
  reducedMotion: "Totals change without counting and rows appear, move and disappear without animating.",
  examples: [
    { title: "Empty quote", description: "Starts with an empty state and an Add button.", Demo: EmptyDemo },
    { title: "Euro order with VAT", description: "German formatting and 19% tax.", Demo: EuroDemo },
  ],
};

export default item;
