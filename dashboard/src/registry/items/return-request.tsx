import { ReturnRequest, type ReturnRequestProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { currency: "USD" | "EUR" | "GBP"; pickupFee: number; waiveForFaulty: boolean };
const defaults: DemoProps = { currency: "USD", pickupFee: 4.99, waiveForFaulty: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "currency", label: "Currency", options: ["USD", "EUR", "GBP"] },
  { type: "number", prop: "pickupFee", label: "Pickup fee", min: 0, max: 15, step: 0.5 },
  { type: "boolean", prop: "waiveForFaulty", label: "Waive fee if faulty" },
];
const items: ReturnRequestProps["items"] = [
  { id: "a", name: "Merino crew sweater", detail: "Size M · Navy", price: 89, quantity: 1 },
  { id: "b", name: "Everyday ankle socks", detail: "3-pack · Grey", price: 18, quantity: 3 },
  { id: "c", name: "Canvas tote", detail: "Natural", price: 24, quantity: 1, notReturnable: "Final sale" },
];
const reasons = ["Too small", "Too large", "Not as described", "Changed my mind", "Arrived damaged"];
function Preview({ props }: { props: DemoProps }) {
  const [last, setLast] = useState("");
  return (
    <div className="w-full max-w-lg">
      <ReturnRequest
        key={`${props.currency}-${props.pickupFee}-${props.waiveForFaulty}`}
        items={items}
        reasons={reasons}
        currency={props.currency}
        methods={[
          { id: "dropoff", label: "Drop off", fee: 0, description: "Any partner store, no box needed" },
          { id: "pickup", label: "Pickup", fee: props.pickupFee, description: "Courier collects tomorrow" },
        ]}
        feeFreeReasons={props.waiveForFaulty ? ["Arrived damaged", "Not as described"] : []}
        onSubmit={(r) => setLast(`${r.items.length} item(s) via ${r.method}`)}
      />
      {last ? <p className="m-0 mt-2 text-xs text-pui-muted-foreground">Submitted {last}</p> : null}
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <ReturnRequest items={items.slice(0, 2)} reasons={reasons} methods={[]} />
    </div>
  );
}
function SingleMethod() {
  return (
    <div className="w-full max-w-lg">
      <ReturnRequest
        items={[{ id: "h", name: "Noise-cancelling headphones", detail: "Midnight", price: 299, quantity: 1 }]}
        reasons={["Defective", "Better price elsewhere", "No longer needed"]}
        methods={[{ id: "mail", label: "Prepaid mail label", fee: 0, description: "Print at home or show the QR code" }]}
        currency="GBP"
        successMessage="Label sent. Drop it off within 14 days."
      />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ReturnRequest\n  items={orderItems}\n  reasons={["Too small", "Too large", "Arrived damaged"]}${p.currency !== "USD" ? `\n  currency="${p.currency}"` : ""}\n  methods={[\n    { id: "dropoff", label: "Drop off", fee: 0 },\n    { id: "pickup", label: "Pickup", fee: ${p.pickupFee} },\n  ]}${p.waiveForFaulty ? '\n  feeFreeReasons={["Arrived damaged"]}' : ""}\n  onSubmit={createReturn}\n/>`,
  propsTable: propDocs<ReturnRequestProps>()([
    { name: "items", type: "ReturnItem[]", required: true, description: "{ id, name, price, quantity, detail?, imageUrl?, notReturnable? }." },
    { name: "reasons", type: "string[]", required: true, description: "Reason options for each selected item." },
    { name: "methods", type: "ReturnMethod[]", default: "drop off + pickup", description: "{ id, label, fee?, description? }." },
    { name: "currency", type: "string", default: '"USD"', description: "ISO currency code." },
    { name: "locale", type: "string", description: "Locale for amounts." },
    { name: "feeFreeReasons", type: "string[]", default: "[]", description: "Reasons that waive the method fee." },
    { name: "onSubmit", type: "(request) => void", description: "Receives { items, method, refund }." },
    { name: "successMessage", type: "ReactNode", description: "Message on the confirmation state." },
  ]),
  keyboard: [
    { keys: "Space", action: "Select an item to return" },
    { keys: "Arrow keys", action: "Change the return method" },
    { keys: "Enter", action: "Start the return" },
  ],
  a11y: [
    "Each item is a labelled checkbox; quantity and reason selects have hidden labels naming the item.",
    "A missing reason marks the select invalid with a linked message.",
    "The refund total is a polite live region; the confirmation is a status.",
  ],
  reducedMotion: "Item options expand instantly and the refund total doesn't nudge.",
  examples: [{ title: "Single method", description: "One prepaid label option and a custom success message.", Demo: SingleMethod }],
};
export default item;
