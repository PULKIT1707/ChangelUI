import { PriceTag, type PriceTagProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  amount: number;
  compareAt: number;
  currency: "USD" | "EUR" | "GBP" | "JPY" | "INR";
  discount: "percent" | "amount" | "none";
  size: "sm" | "md" | "lg" | "xl";
  period: string;
};
const defaults: DemoProps = { amount: 39.99, compareAt: 49.99, currency: "USD", discount: "percent", size: "lg", period: "" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "amount", label: "Amount", min: 0, max: 500, step: 0.5 },
  { type: "number", prop: "compareAt", label: "Compare at (0 = none)", min: 0, max: 600, step: 0.5 },
  { type: "select", prop: "currency", label: "Currency", options: ["USD", "EUR", "GBP", "JPY", "INR"] },
  { type: "select", prop: "discount", label: "Discount badge", options: ["percent", "amount", "none"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg", "xl"] },
  { type: "text", prop: "period", label: "Period", maxLength: 12 },
];

const LOCALE: Record<DemoProps["currency"], string> = { USD: "en-US", EUR: "de-DE", GBP: "en-GB", JPY: "ja-JP", INR: "en-IN" };

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <div aria-hidden="true" className="h-32 rounded-pui-lg bg-[linear-gradient(135deg,var(--pui-muted),var(--pui-border))]" />
      <p className="m-0 text-sm font-medium text-pui-foreground">Merino travel hoodie</p>
      <PriceTag
        amount={props.amount}
        compareAt={props.compareAt || undefined}
        currency={props.currency}
        locale={LOCALE[props.currency]}
        discount={props.discount}
        size={props.size}
        period={props.period || undefined}
      />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <PriceTag amount={39.99} compareAt={49.99} size="lg" />
    </div>
  );
}

function PlanToggle() {
  const [yearly, setYearly] = useState(true);
  return (
    <div className="flex w-64 flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <div className="flex items-center justify-between text-sm text-pui-foreground">
        <span className="font-semibold">Team</span>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-pui-muted-foreground">
          <input type="checkbox" checked={yearly} onChange={(e) => setYearly(e.target.checked)} className="accent-pui-primary" />
          Yearly
        </label>
      </div>
      <PriceTag amount={yearly ? 16 : 20} compareAt={yearly ? 20 : undefined} period="month" unit={yearly ? "per seat, billed yearly" : "per seat"} size="xl" />
    </div>
  );
}

function Variety() {
  return (
    <div className="flex flex-wrap items-end gap-6">
      <PriceTag amount={0} unit="for personal use" size="lg" />
      <PriceTag amount={1299} currency="EUR" locale="de-DE" />
      <PriceTag amount={4800} compareAt={6000} currency="JPY" locale="ja-JP" discount="amount" />
      <PriceTag amount={2.49} unit="per kg" size="sm" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<PriceTag amount={${p.amount}}${p.compareAt ? ` compareAt={${p.compareAt}}` : ""}${p.currency !== "USD" ? ` currency="${p.currency}" locale="${LOCALE[p.currency]}"` : ""}${p.discount !== "percent" ? ` discount="${p.discount}"` : ""}${p.size !== "md" ? ` size="${p.size}"` : ""}${p.period ? ` period="${p.period}"` : ""} />`,
  propsTable: propDocs<PriceTagProps>()([
    { name: "amount", type: "number", required: true, description: "Price in major units." },
    { name: "compareAt", type: "number", description: "Original price; shows struck through when higher." },
    { name: "currency", type: "string", default: '"USD"', description: "ISO 4217 code." },
    { name: "locale", type: "string", default: '"en-US"', description: "Number and symbol format." },
    { name: "period", type: "string", description: "Shows /month and \"per month\" for screen readers." },
    { name: "unit", type: "ReactNode", description: "Line under the price." },
    { name: "discount", type: '"percent" | "amount" | "none"', default: '"percent"', description: "Saving badge." },
    { name: "trimZeroCents", type: "boolean", default: "true", description: "$12 instead of $12.00." },
    { name: "freeLabel", type: "string", default: '"Free"', description: "Shown at zero." },
    { name: "size", type: '"sm" | "md" | "lg" | "xl"', default: '"md"', description: "Text size." },
  ]),
  a11y: [
    "Screen readers hear one sentence such as \"Now $39.99, was $49.99\" instead of fragments.",
    "The visual price is aria-hidden so the symbol and cents are not read separately.",
  ],
  reducedMotion: "Price changes swap without rolling.",
  examples: [
    { title: "Monthly and yearly", description: "The number rolls when the plan changes.", Demo: PlanToggle },
    { title: "Free, locales and units", Demo: Variety },
  ],
};
export default item;
