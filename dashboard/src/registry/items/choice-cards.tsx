import { ChoiceCards, type ChoiceCardsProps, type ChoiceOption } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  multiple: boolean;
  columns: number;
  disabled: boolean;
};
const defaults: DemoProps = { multiple: false, columns: 3, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "multiple", label: "Multiple" },
  { type: "number", prop: "columns", label: "Columns", min: 1, max: 4, step: 1 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-4.5">
    <path d={d} />
  </svg>
);
const PLANS: ChoiceOption[] = [
  { value: "hobby", label: "Hobby", meta: "$0", description: "One project, community support and 1 GB of storage.", icon: <Glyph d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" /> },
  { value: "pro", label: "Pro", meta: "$24/mo", badge: "Recommended", description: "Unlimited projects, preview deploys and email support.", icon: <Glyph d="M13 2L3 14h8l-1 8 10-12h-8z" /> },
  { value: "team", label: "Team", meta: "$79/mo", description: "SSO, audit logs, roles and a shared billing account.", icon: <Glyph d="M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a3 3 0 0 0-2-2.8M2 21v-2a3 3 0 0 1 2-2.8" /> },
  { value: "enterprise", label: "Enterprise", meta: "Custom", description: "Dedicated region, SLA and a named support engineer.", disabled: true, icon: <Glyph d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1" /> },
];
function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<string[]>(["pro"]);
  const cols = Math.min(4, Math.max(1, props.columns)) as 1 | 2 | 3 | 4;
  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <span id="plan-label" className="text-sm font-medium text-pui-foreground">Choose a plan</span>
      <ChoiceCards aria-labelledby="plan-label" options={PLANS} value={value} onValueChange={setValue} multiple={props.multiple} columns={cols} disabled={props.disabled} />
      <p className="m-0 text-xs text-pui-muted-foreground">Selected: {value.length ? value.join(", ") : "none"}</p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none grid w-60 grid-cols-2 gap-2">
      {["Hobby", "Pro"].map((label) => (
        <div key={label} className={label === "Pro" ? "rounded-pui-lg border-2 border-pui-primary bg-pui-primary/5 p-2.5" : "rounded-pui-lg border border-pui-border bg-pui-surface p-2.5"}>
          <div className="text-xs font-semibold text-pui-foreground">{label}</div>
          <div className="text-[0.625rem] text-pui-muted-foreground">{label === "Pro" ? "$24/mo" : "$0"}</div>
        </div>
      ))}
    </div>
  );
}
function ShippingDemo() {
  const [value, setValue] = useState<string[]>(["standard"]);
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2">
      <span id="ship-label" className="text-sm font-medium text-pui-foreground">Delivery</span>
      <ChoiceCards
        aria-labelledby="ship-label"
        columns={1}
        name="shipping"
        value={value}
        onValueChange={setValue}
        options={[
          { value: "standard", label: "Standard", meta: "Free", description: "Arrives Tue, Nov 18 to Thu, Nov 20" },
          { value: "express", label: "Express", meta: "$9.90", description: "Arrives tomorrow if you order in the next 2h 14m" },
          { value: "pickup", label: "Store pickup", meta: "Free", description: "Ready in 1 hour at Market St." },
        ]}
      />
    </div>
  );
}
function AddOnsDemo() {
  const [value, setValue] = useState<string[]>(["backups"]);
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
      <span id="addon-label" className="text-sm font-medium text-pui-foreground">Add-ons (pick any)</span>
      <ChoiceCards
        aria-labelledby="addon-label"
        multiple
        columns={3}
        value={value}
        onValueChange={setValue}
        options={[
          { value: "backups", label: "Daily backups", meta: "+$5", description: "30-day point-in-time restore." },
          { value: "domain", label: "Custom domain", meta: "+$2", description: "Bring your own domain with TLS." },
          { value: "analytics", label: "Analytics", meta: "+$9", description: "Privacy-friendly traffic insights." },
        ]}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">
        Extra per month: ${value.reduce((sum, v) => sum + ({ backups: 5, domain: 2, analytics: 9 }[v] ?? 0), 0)}
      </p>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ChoiceCards\n  aria-label="Plan"\n  options={[\n    { value: "hobby", label: "Hobby", meta: "$0", description: "One project" },\n    { value: "pro", label: "Pro", meta: "$24/mo", badge: "Recommended" },\n  ]}\n  value={value}\n  onValueChange={setValue}${props.multiple ? "\n  multiple" : ""}${props.columns !== 3 ? `\n  columns={${props.columns}}` : ""}\n/>`,
  propsTable: propDocs<ChoiceCardsProps>()([
    { name: "options", type: "ChoiceOption[]", required: true, description: "{ value, label, description?, icon?, meta?, badge?, disabled? }" },
    { name: "multiple", type: "boolean", default: "false", description: "Checkbox cards instead of radio cards." },
    { name: "value", type: "string[]", description: "Controlled selection; at most one item in single mode." },
    { name: "defaultValue", type: "string[]", default: "[]", description: "Uncontrolled starting selection." },
    { name: "onValueChange", type: "(value: string[]) => void", description: "Called with the new selection." },
    { name: "columns", type: "1 | 2 | 3 | 4", default: "3", description: "Columns from the sm breakpoint up." },
    { name: "name", type: "string", description: "Submits each selected value in a form." },
    { name: "disabled", type: "boolean", default: "false", description: "Disable every card." },
  ]),
  a11y: [
    'Single mode is a role="radiogroup" of role="radio" cards with one tab stop; arrows and Home/End move and select, skipping disabled cards.',
    'Multiple mode is a group of role="checkbox" cards, each in the tab order and toggled with Space.',
    "Name the group with aria-label or aria-labelledby; icons and check marks are decorative.",
  ],
  reducedMotion: "The selection ring jumps to the new card instead of gliding, and the check mark fades instead of popping.",
  examples: [
    { title: "Delivery options", description: "One column with ETAs and prices, submitted under name=\"shipping\".", Demo: ShippingDemo },
    { title: "Add-ons", description: "Multiple mode with a running monthly total.", Demo: AddOnsDemo },
  ],
};
export default item;
