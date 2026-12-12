import { Button, PaymentCardInput, type PaymentCardInputProps, type PaymentCardMeta, type PaymentCardValue } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  preview: boolean;
  showName: boolean;
  maskCvc: boolean;
  tone: NonNullable<PaymentCardInputProps["tone"]>;
  disabled: boolean;
};
const defaults: DemoProps = { preview: true, showName: true, maskCvc: true, tone: "primary", disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "preview", label: "Card preview" },
  { type: "boolean", prop: "showName", label: "Name field" },
  { type: "boolean", prop: "maskCvc", label: "Mask code on card" },
  { type: "select", prop: "tone", label: "Focus tone", options: ["primary", "neutral", "info", "success"] },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
const EMPTY: PaymentCardValue = { number: "", expiry: "", cvc: "", name: "" };
/** Public test numbers that pass the Luhn check; they cannot be charged. */
const TEST_CARDS: { label: string; value: PaymentCardValue }[] = [
  { label: "Visa", value: { number: "4242424242424242", expiry: "08/29", cvc: "", name: "Ana Souza" } },
  { label: "Mastercard", value: { number: "5555555555554444", expiry: "11/28", cvc: "", name: "Kenji Mori" } },
  { label: "Amex", value: { number: "378282246310005", expiry: "03/30", cvc: "", name: "Ruth Adler" } },
];
function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<PaymentCardValue>(EMPTY);
  const [meta, setMeta] = useState<PaymentCardMeta | null>(null);
  const [paid, setPaid] = useState(false);
  return (
    <div className="grid w-full max-w-3xl gap-6 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-md md:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]">
      <PaymentCardInput
        {...props}
        value={value}
        onValueChange={(v, m) => {
          setValue(v);
          setMeta(m);
          setPaid(false);
        }}
      />
      <div className="flex flex-col gap-4 border-pui-border md:border-l md:pl-5">
        <div className="flex flex-col gap-1">
          <p className="m-0 text-xs font-medium tracking-wide text-pui-muted-foreground uppercase">Order</p>
          <p className="m-0 text-sm font-medium">Studio plan, yearly</p>
          <p className="m-0 text-2xl font-semibold tabular-nums">$288.00</p>
        </div>
        <Button fullWidth disabled={!meta?.complete || props.disabled} onClick={() => setPaid(true)} tone={paid ? "success" : "primary"}>
          {paid ? "Paid (demo)" : "Pay $288.00"}
        </Button>
        <div className="flex flex-col gap-1.5">
          <p className="m-0 text-xs text-pui-muted-foreground">Fill a test card, then type the code:</p>
          <div className="flex flex-wrap gap-1.5">
            {TEST_CARDS.map((c) => (
              <Button key={c.label} size="sm" variant="outline" tone="neutral" disabled={props.disabled} onClick={() => setValue(c.value)}>
                {c.label}
              </Button>
            ))}
          </div>
        </div>
        <p className="m-0 text-xs leading-5 text-pui-muted-foreground">
          Demo only: nothing leaves this page. In production, hand the values to your payment provider&apos;s tokenizer and never log or store them.
        </p>
      </div>
    </div>
  );
}
function CompactDemo() {
  const [complete, setComplete] = useState(false);
  return (
    <div className="flex w-full flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground">
      <p className="m-0 text-sm font-medium">Update payment method</p>
      <PaymentCardInput preview={false} showName={false} tone="neutral" onValueChange={(_, m) => setComplete(m.complete)} />
      <Button size="sm" disabled={!complete} className="self-start">
        Save card
      </Button>
    </div>
  );
}
function AmexDemo() {
  return (
    <div className="w-full rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground">
      <PaymentCardInput defaultValue={{ number: "378282246310005", expiry: "03/30", name: "Ruth Adler" }} tone="success" maskCvc={false} />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none w-64">
      <PaymentCardInput defaultValue={{ number: "4242424242424242", expiry: "08/29", name: "Ana Souza" }} showName={false} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    toJsx<Record<string, unknown>>("PaymentCardInput", props, defaults).replace(
      "<PaymentCardInput",
      "<PaymentCardInput value={card} onValueChange={(next, { complete }) => { setCard(next); setReady(complete); }}",
    ),
  propsTable: propDocs<PaymentCardInputProps>()([
    { name: "value", type: "PaymentCardValue", description: "{ number (digits), expiry (\"MM/YY\"), cvc, name } (controlled)." },
    { name: "defaultValue", type: "Partial<PaymentCardValue>", description: "Starting values." },
    { name: "onValueChange", type: "(value, meta) => void", description: "Every edit; meta is { brand, complete, errors }." },
    { name: "showName", type: "boolean", default: "true", description: "Adds the name field." },
    { name: "preview", type: "boolean", default: "true", description: "Live card that highlights the active field and flips for the code." },
    { name: "maskCvc", type: "boolean", default: "true", description: "Dots instead of the code on the preview." },
    { name: "labels", type: "Partial<Record<field, string>>", description: "Field labels (Card number, Expiry, Security code, Name on card)." },
    { name: "now", type: "Date", default: "new Date()", description: "Reference time for the expired check." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables every field." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Accent color." },
  ]),
  keyboard: [
    { keys: "Tab / Shift+Tab", action: "Move between the fields" },
    { keys: "Typing", action: "Focus moves on when a number, expiry or code is complete" },
    { keys: "Backspace", action: "Deletes the digit before a space or slash instead of stalling" },
  ],
  a11y: [
    "Every field has a visible label and the matching autocomplete token (cc-number, cc-exp, cc-csc, cc-name) for autofill and password managers.",
    "Errors appear after a field loses focus, are linked with aria-describedby and set aria-invalid, and clear as soon as the value is fixed.",
    "The card preview is decorative (aria-hidden); the fields hold all the information.",
  ],
  reducedMotion: "The card crossfades between front and back instead of flipping, and digits appear without the drop-in.",
  examples: [
    { title: "Compact", description: "No preview or name, for a settings page.", Demo: CompactDemo },
    { title: "Amex", description: "4-6-5 grouping and a 4-digit code printed on the front, so the card does not flip.", Demo: AmexDemo },
  ],
};
export default item;
