import { Button, OrderSummary, type ApplyCodeResult, type OrderItem, type OrderSummaryProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { currency: string; freeShipping: boolean; taxRate: number };
const defaults: DemoProps = { currency: "USD", freeShipping: true, taxRate: 8 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "currency", label: "Currency", options: ["USD", "EUR", "GBP", "JPY", "INR"] },
  { type: "boolean", prop: "freeShipping", label: "Free shipping threshold" },
  { type: "number", prop: "taxRate", label: "Tax rate %", min: 0, max: 25, step: 1 },
];

const seed: OrderItem[] = [
  { id: "mug", name: "Stoneware mug", variant: "Sand · 350 ml", price: 18, quantity: 2 },
  { id: "tote", name: "Canvas tote", variant: "Natural", price: 24, quantity: 1 },
  { id: "notebook", name: "Dot-grid notebook", variant: "A5 · Navy", price: 12.5, quantity: 1, max: 5 },
];
const codes: Record<string, ApplyCodeResult> = {
  WELCOME15: { ok: true, discount: { code: "WELCOME15", type: "percent", value: 15, description: "15% off your first order" } },
  TAKE5: { ok: true, discount: { code: "TAKE5", type: "amount", value: 5, description: "5 off the order" } },
};
const check = (code: string) =>
  new Promise<ApplyCodeResult>((resolve) =>
    setTimeout(() => resolve(codes[code.toUpperCase()] ?? { ok: false, message: `“${code}” isn't a valid code. Try WELCOME15.` }), 450),
  );

function Cart({ props }: { props: DemoProps }) {
  const [items, setItems] = useState(seed);
  return (
    <OrderSummary
      items={items}
      currency={props.currency}
      shipping={6}
      freeShippingThreshold={props.freeShipping ? 100 : undefined}
      taxRate={props.taxRate / 100}
      onQuantityChange={(id, quantity) => setItems((list) => list.map((i) => (i.id === id ? { ...i, quantity } : i)))}
      onRemove={(id) => setItems((list) => list.filter((i) => i.id !== id))}
      onApplyCode={check}
      action={<Button disabled={items.length === 0}>Checkout</Button>}
    />
  );
}

function Preview({ props }: { props: DemoProps }) {
  return <Cart props={props} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-40 flex-col gap-1 rounded-pui-lg border border-pui-border bg-pui-surface p-2 text-[0.6rem] text-pui-surface-foreground">
      <span className="flex justify-between">
        <span>Subtotal</span>
        <span>$72.50</span>
      </span>
      <span className="flex justify-between text-pui-success-text">
        <span>WELCOME15</span>
        <span>−$10.88</span>
      </span>
      <span className="h-1 rounded-pui-full bg-pui-muted">
        <span className="block h-1 w-3/5 rounded-pui-full bg-pui-primary" />
      </span>
      <span className="flex justify-between font-semibold">
        <span>Total</span>
        <span>$72.54</span>
      </span>
    </div>
  );
}

function ReceiptDemo() {
  return (
    <div className="mx-auto w-full max-w-md">
      <OrderSummary
        title="Your order"
        items={seed}
        currency="EUR"
        locale="de-DE"
        shipping={4.9}
        taxRate={0.19}
        defaultDiscount={{ code: "TAKE5", type: "amount", value: 5 }}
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
    `<OrderSummary\n  items={cart} // { id, name, price, quantity, variant?, image?, max? }[]\n  currency="${p.currency}"\n  shipping={6}${p.freeShipping ? "\n  freeShippingThreshold={100}" : ""}${p.taxRate ? `\n  taxRate={${p.taxRate / 100}}` : ""}\n  onQuantityChange={setQuantity}\n  onRemove={removeItem}\n  onApplyCode={(code) => api.validatePromo(code)}\n  action={<Button>Checkout</Button>}\n/>`,
  propsTable: propDocs<OrderSummaryProps>()([
    { name: "items", type: "OrderItem[]", required: true, description: "Line items; prices in major units." },
    { name: "currency", type: "string", default: '"USD"', description: "ISO 4217 code for Intl formatting." },
    { name: "locale", type: "string", description: "Number formatting locale." },
    { name: "onQuantityChange", type: "(id: string, quantity: number) => void", description: "Shows quantity steppers (1 to max)." },
    { name: "onRemove", type: "(id: string) => void", description: "Shows a remove button per line." },
    { name: "onApplyCode", type: "(code) => ApplyCodeResult | Promise<…>", description: "Validates a promo code; return { ok: false, message } to show an error." },
    { name: "onRemoveCode", type: "(code: string) => void", description: "Called when the applied code is removed." },
    { name: "defaultDiscount", type: "OrderDiscount", description: "A code that's already applied." },
    { name: "shipping", type: "number", default: "0", description: "Flat shipping cost." },
    { name: "freeShippingThreshold", type: "number", description: "Discounted subtotal for free shipping; shows a progress bar." },
    { name: "taxRate", type: "number", default: "0", description: "Estimated tax rate, e.g. 0.08." },
    { name: "action", type: "ReactNode", description: "Footer slot, usually the checkout button." },
    { name: "labels", type: "Partial<Record<…, string>>", description: "Override any label (translations)." },
  ]),
  a11y: [
    "The summary is a region named by its heading; amounts are a description list.",
    "Steppers are named “Increase quantity of <item>”; invalid codes set aria-invalid and an alert with the reason.",
    "The free-shipping bar is a labelled progressbar, and the total is announced in a polite status region.",
  ],
  reducedMotion: "Amounts swap with a fade instead of rolling, the progress bar jumps and invalid codes don't shake.",
  examples: [{ title: "Receipt in euros", description: "German formatting, an applied code and 19% VAT, read-only.", Demo: ReceiptDemo }],
};
export default item;
