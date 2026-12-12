import { FloatingLabelInput, type FloatingLabelInputProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  label: string;
  size: "md" | "lg";
  clearable: boolean;
  required: boolean;
  invalid: boolean;
  disabled: boolean;
};

const defaults: DemoProps = { label: "Work email", size: "md", clearable: true, required: true, invalid: false, disabled: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "label", label: "Label", maxLength: 40 },
  { type: "select", prop: "size", label: "Size", options: ["md", "lg"] },
  { type: "boolean", prop: "clearable", label: "Clearable" },
  { type: "boolean", prop: "required", label: "Required" },
  { type: "boolean", prop: "invalid", label: "Error" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

function MailIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-4">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-80">
      <FloatingLabelInput
        label={props.label}
        type="email"
        size={props.size}
        clearable={props.clearable}
        required={props.required}
        disabled={props.disabled}
        defaultValue="maya@studio"
        leadingIcon={<MailIcon />}
        description="We send the invoice here."
        error={props.invalid ? "Add the part after the dot, like studio.com." : undefined}
      />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-56 flex-col gap-2">
      <FloatingLabelInput label="Full name" defaultValue="Maya Lin" tabIndex={-1} />
      <FloatingLabelInput label="Company" tabIndex={-1} />
    </div>
  );
}

function CheckoutForm() {
  const [zip, setZip] = useState("");
  const zipError = zip.length > 0 && !/^\d{5}$/.test(zip) ? "Use 5 digits." : undefined;
  return (
    <form className="grid w-full max-w-md grid-cols-2 gap-3" onSubmit={(e) => e.preventDefault()}>
      <FloatingLabelInput label="First name" autoComplete="given-name" wrapperClassName="col-span-1" />
      <FloatingLabelInput label="Last name" autoComplete="family-name" wrapperClassName="col-span-1" />
      <FloatingLabelInput label="Street address" autoComplete="street-address" wrapperClassName="col-span-2" />
      <FloatingLabelInput label="City" autoComplete="address-level2" />
      <FloatingLabelInput
        label="ZIP code"
        inputMode="numeric"
        autoComplete="postal-code"
        value={zip}
        onChange={(e) => setZip(e.currentTarget.value)}
        error={zipError}
        clearable
        onClear={() => setZip("")}
      />
    </form>
  );
}

function SearchField() {
  return (
    <div className="w-80">
      <FloatingLabelInput
        label="Search orders"
        size="lg"
        clearable
        defaultValue="#40021"
        leadingIcon={
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        }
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
    `<FloatingLabelInput\n  label="${p.label}"\n  type="email"${p.size !== "md" ? `\n  size="${p.size}"` : ""}${p.clearable ? "\n  clearable" : ""}${p.required ? "\n  required" : ""}${p.disabled ? "\n  disabled" : ""}\n  description="We send the invoice here."${p.invalid ? '\n  error="Add the part after the dot, like studio.com."' : ""}\n/>`,
  propsTable: propDocs<FloatingLabelInputProps>()([
    { name: "label", type: "ReactNode", required: true, description: "Real <label>; floats on focus or value." },
    { name: "description", type: "ReactNode", description: "Help text, linked with aria-describedby." },
    { name: "error", type: "ReactNode", description: "Marks the field invalid and replaces the description." },
    { name: "size", type: '"md" | "lg"', default: '"md"', description: "48 or 56 px tall." },
    { name: "leadingIcon", type: "ReactNode", description: "Decorative icon at the start." },
    { name: "clearable", type: "boolean", default: "false", description: "Clear button while there is a value." },
    { name: "onClear", type: "() => void", description: "After the clear button empties the field." },
    { name: "clearLabel", type: "string", default: '"Clear"', description: "Clear button name." },
    { name: "wrapperClassName", type: "string", description: "Outer wrapper classes; className goes to the input." },
  ]),
  a11y: [
    "The label is a real <label for>, so the field keeps its name after you type (unlike a placeholder).",
    "Help and error text are linked with aria-describedby; an error sets aria-invalid.",
    "Clearing fires a normal input event and returns focus to the field.",
  ],
  reducedMotion: "The label moves without a transition and messages appear without sliding.",
  examples: [
    { title: "Checkout address", description: "Autofill-friendly fields with inline validation.", Demo: CheckoutForm, wide: true },
    { title: "Large search field", description: "size=\"lg\" with an icon and clear button.", Demo: SearchField },
  ],
};

export default item;
