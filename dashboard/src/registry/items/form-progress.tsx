import { FormProgress, type FormProgressField, type FormProgressProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  title: string;
  sticky: boolean;
};

const defaults: DemoProps = { title: "Required fields", sticky: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "title", label: "Title", maxLength: 40 },
  { type: "boolean", prop: "sticky", label: "Sticky" },
];

const inputClass =
  "h-9 rounded-pui-md border border-pui-input bg-pui-background px-3 text-sm font-normal text-pui-foreground outline-hidden focus-visible:border-pui-ring focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]";

const formFields = [
  { id: "fp-company", label: "Company", required: true, placeholder: "Northwind Traders" },
  { id: "fp-email", label: "Billing email", required: true, placeholder: "billing@northwind.example" },
  { id: "fp-vat", label: "VAT number", required: false, placeholder: "Optional" },
  { id: "fp-address", label: "Address", required: true, placeholder: "12 Harbour Road" },
  { id: "fp-city", label: "City", required: true, placeholder: "Lisbon" },
  { id: "fp-po", label: "PO reference", required: false, placeholder: "Optional" },
  { id: "fp-seats", label: "Seats", required: true, placeholder: "25" },
] as const;

function Preview({ props }: { props: DemoProps }) {
  const [values, setValues] = useState<Record<string, string>>({ "fp-company": "Northwind Traders" });
  const fields: FormProgressField[] = formFields.map((f) => ({
    id: f.id,
    label: f.label,
    required: f.required,
    complete: (values[f.id] ?? "").trim() !== "" && (f.id !== "fp-email" || /.+@.+\..+/.test(values[f.id] ?? "")),
  }));
  return (
    <div className="h-[26rem] w-full max-w-xl overflow-y-auto rounded-pui-lg border border-pui-border bg-pui-background p-3">
      <FormProgress fields={fields} title={props.title || undefined} sticky={props.sticky} />
      <form className="mt-4 flex flex-col gap-4 px-1 pb-4" onSubmit={(e) => e.preventDefault()}>
        {formFields.map((f) => (
          <label key={f.id} className="flex flex-col gap-1.5 text-sm font-medium text-pui-foreground">
            <span>
              {f.label} {f.required ? <span className="text-pui-danger-text">*</span> : <span className="font-normal text-pui-muted-foreground">(optional)</span>}
            </span>
            <input
              id={f.id}
              value={values[f.id] ?? ""}
              placeholder={f.placeholder}
              onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
              className={inputClass}
            />
          </label>
        ))}
      </form>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80">
      <FormProgress
        fields={[
          { id: "m1", label: "Name", complete: true },
          { id: "m2", label: "Email", complete: true },
          { id: "m3", label: "Plan", complete: false },
        ]}
      />
    </div>
  );
}

/** Everything done: the jump button turns into a ready state. */
function DoneDemo() {
  return (
    <FormProgress
      title="Checkout"
      fields={[
        { id: "d1", label: "Shipping", complete: true },
        { id: "d2", label: "Payment", complete: true },
        { id: "d3", label: "Review", complete: true },
      ]}
    />
  );
}

/** onJump hands navigation to you, e.g. to open the right wizard step. */
function CustomJumpDemo() {
  const [last, setLast] = useState("nothing yet");
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <FormProgress
        title="Profile"
        onJump={setLast}
        fields={[
          { id: "avatar", label: "Avatar", complete: false },
          { id: "bio", label: "Bio", complete: true },
          { id: "timezone", label: "Time zone", complete: false },
        ]}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">Jumped to: {last}</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<FormProgress\n  fields={[\n    { id: "company", label: "Company", complete: !!company },\n    { id: "email", label: "Billing email", complete: isEmail(email) },\n    { id: "vat", label: "VAT number", complete: !!vat, required: false },\n  ]}${props.title && props.title !== "Required fields" ? `\n  title="${props.title}"` : ""}${props.sticky ? "\n  sticky" : ""}\n/>`,
  propsTable: propDocs<FormProgressProps>()([
    { name: "fields", type: "FormProgressField[]", description: "{ id, label, complete, required? }; id is the input's id for the default jump." },
    { name: "onJump", type: "(id: string) => void", description: "Replaces the default scroll-into-view and focus." },
    { name: "title", type: "string", default: '"Required fields"', description: "Heading and progressbar name." },
    { name: "sticky", type: "boolean", default: "false", description: "Sticks to the top of the scroll container." },
  ]),
  keyboard: [{ keys: "Tab / Enter", action: "Reach Next: <field> or any field tick and jump to it" }],
  a11y: [
    "A labelled group with a progressbar whose value text reads “2 of 5 required fields done”.",
    "The count is a polite live region, so finishing a field is announced.",
    "Each tick is a button named “Email, missing” or “Name, done”, and jumping moves focus into the field.",
  ],
  reducedMotion: "The bar jumps to its width and the page scrolls without smooth scrolling.",
  examples: [
    { title: "All done", description: "The next-missing button becomes Ready to submit.", Demo: DoneDemo },
    { title: "Custom navigation", description: "onJump receives the field id.", Demo: CustomJumpDemo },
  ],
};

export default item;
