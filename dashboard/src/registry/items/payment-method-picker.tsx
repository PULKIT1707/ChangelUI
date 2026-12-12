import { PaymentMethodPicker, type PaymentMethod, type PaymentMethodPickerProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { showAdd: boolean; showExpired: boolean; warnDays: number };
const defaults: DemoProps = { showAdd: true, showExpired: true, warnDays: 45 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "showAdd", label: "Add row" },
  { type: "boolean", prop: "showExpired", label: "Expired card" },
  { type: "number", prop: "warnDays", label: "Warn days", min: 0, max: 120, step: 15 },
];
/** Expiry dates relative to today so the badges always demo correctly. */
function methods(): PaymentMethod[] {
  const d = new Date();
  const soon = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  const past = new Date(d.getFullYear(), d.getMonth() - 2, 1);
  return [
    { id: "visa", brand: "visa", last4: "4242", expMonth: 8, expYear: d.getFullYear() + 2, detail: "Maya Okafor" },
    { id: "mc", brand: "mastercard", last4: "5100", expMonth: soon.getMonth() + 1, expYear: soon.getFullYear(), detail: "Business card" },
    { id: "old", brand: "amex", last4: "0005", expMonth: past.getMonth() + 1, expYear: past.getFullYear(), detail: "Maya Okafor" },
    { id: "pp", brand: "paypal", label: "PayPal", detail: "maya@example.com" },
  ];
}
function Preview({ props }: { props: DemoProps }) {
  const [all] = useState(methods);
  const [value, setValue] = useState("visa");
  const [added, setAdded] = useState(0);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <PaymentMethodPicker
        methods={props.showExpired ? all : all.filter((m) => m.id !== "old")}
        value={value}
        onValueChange={setValue}
        defaultMethodId="visa"
        warnDays={props.warnDays}
        onAdd={props.showAdd ? () => setAdded((n) => n + 1) : undefined}
      />
      <p className="text-xs text-pui-muted-foreground" aria-live="polite">
        Paying with <span className="font-medium text-pui-foreground">{value}</span>
        {added ? ` · add clicked ${added}×` : ""}
      </p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-60">
      <PaymentMethodPicker methods={[{ id: "v", brand: "visa", last4: "4242" }, { id: "m", brand: "mastercard", last4: "5100" }]} />
    </div>
  );
}
function PayoutDemo() {
  return (
    <PaymentMethodPicker
      label="Payout account"
      defaultMethodId="b1"
      methods={[
        { id: "b1", brand: "bank", label: "Checking •••• 6789", detail: "First Harbor Bank · instant" },
        { id: "b2", brand: "bank", label: "Savings •••• 1120", detail: "Verify with two micro-deposits", disabled: true },
        { id: "c", brand: "card", label: "Debit card •••• 3321", detail: "1.5% fee" },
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
    `<PaymentMethodPicker\n  methods={savedMethods}\n  value={methodId}\n  onValueChange={setMethodId}\n  defaultMethodId="visa"${props.warnDays !== 45 ? `\n  warnDays={${props.warnDays}}` : ""}${props.showAdd ? "\n  onAdd={openAddCard}" : ""}\n/>`,
  propsTable: propDocs<PaymentMethodPickerProps>()([
    { name: "methods", type: "PaymentMethod[]", required: true, description: "{ id, brand, label?, last4?, expMonth?, expYear?, detail?, disabled? }." },
    { name: "value", type: "string", description: "Controlled selected id." },
    { name: "defaultValue", type: "string", default: "defaultMethodId or first", description: "Initial id when uncontrolled." },
    { name: "onValueChange", type: "(id: string) => void", description: "Fires when a different method is picked." },
    { name: "defaultMethodId", type: "string", description: "Gets the Default badge." },
    { name: "onAdd", type: "() => void", description: "Shows the Add payment method row." },
    { name: "now", type: "Date", default: "today after mount", description: "Reference date for expiry badges." },
    { name: "warnDays", type: "number", default: "45", description: "Days before expiry that show Expires soon." },
    { name: "label", type: "string", default: '"Payment method"', description: "Radio group name." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Focus the selected method" },
    { keys: "↑ / ↓ / ← / →", action: "Select the previous or next usable method" },
  ],
  a11y: [
    "A radiogroup of role=radio buttons with aria-checked and a roving tab stop.",
    "Expired and disabled methods are aria-disabled and skipped by the arrow keys.",
    "Each radio is described by its detail and expiry line.",
  ],
  reducedMotion: "The selection ring and check move without the spring.",
  examples: [{ title: "Payout account", description: "Bank accounts with a pending, disabled one.", Demo: PayoutDemo }],
};
export default item;
