import { ErrorSummary, type ErrorSummaryError, type ErrorSummaryProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  title: string;
};

const defaults: DemoProps = { title: "" };

const controls: ControlSpec<DemoProps>[] = [{ type: "text", prop: "title", label: "Title (blank = automatic)", maxLength: 40 }];

const inputClass =
  "h-9 rounded-pui-md border border-pui-input bg-pui-background px-3 text-sm font-normal text-pui-foreground outline-hidden focus-visible:border-pui-ring focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)] aria-invalid:border-pui-danger";

const fields = [
  { id: "es-name", label: "Full name", check: (v: string) => (v.trim() ? null : "Enter your full name") },
  { id: "es-email", label: "Work email", check: (v: string) => (/.+@.+\..+/.test(v) ? null : "Enter an email address like name@company.com") },
  { id: "es-seats", label: "Seats", check: (v: string) => (Number(v) >= 1 && Number(v) <= 500 ? null : "Seats must be between 1 and 500") },
] as const;

function Preview({ props }: { props: DemoProps }) {
  const [values, setValues] = useState<Record<string, string>>({ "es-name": "Ada Lovelace", "es-seats": "900" });
  const [submits, setSubmits] = useState(0);
  const errors: ErrorSummaryError[] = submits
    ? fields.flatMap((f) => {
        const m = f.check(values[f.id] ?? "");
        return m ? [{ id: f.id, message: m }] : [];
      })
    : [];
  const errorOf = (id: string) => errors.find((e) => e.id === id)?.message;
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setSubmits((n) => n + 1);
      }}
      className="flex w-full max-w-md flex-col gap-4"
    >
      <ErrorSummary errors={errors} focusKey={submits} title={props.title || undefined} />
      {fields.map((f) => {
        const err = errorOf(f.id);
        return (
          <label key={f.id} className="flex flex-col gap-1.5 text-sm font-medium text-pui-foreground">
            {f.label}
            {err ? (
              <span id={`${f.id}-err`} className="text-xs font-normal text-pui-danger-text">
                {err}
              </span>
            ) : null}
            <input
              id={f.id}
              value={values[f.id] ?? ""}
              aria-invalid={err ? true : undefined}
              aria-describedby={err ? `${f.id}-err` : undefined}
              onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
              className={inputClass}
            />
          </label>
        );
      })}
      <button
        type="submit"
        className="h-9 self-start rounded-pui-md bg-pui-primary px-4 text-sm font-medium text-pui-primary-foreground hover:opacity-90"
      >
        Create workspace
      </button>
    </form>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <ErrorSummary
        errors={[
          { id: "m1", message: "Enter an email address" },
          { id: "m2", message: "Choose a plan" },
        ]}
      />
    </div>
  );
}

/** A single problem reads in the singular. */
function SingleDemo() {
  return <ErrorSummary className="max-w-md" errors={[{ id: "card", message: "Your card number is incomplete" }]} />;
}

/** onJump hands navigation to you, e.g. to open the wizard step that holds the field. */
function CustomJumpDemo() {
  const [last, setLast] = useState("nothing yet");
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <ErrorSummary
        title="Fix these before publishing"
        onJump={setLast}
        errors={[
          { id: "cover", message: "Add a cover image (step 2)" },
          { id: "slug", message: "This URL is already taken (step 3)" },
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
    `const [submits, setSubmits] = useState(0);\n\n<form noValidate onSubmit={(e) => { e.preventDefault(); setSubmits((n) => n + 1); }}>\n  <ErrorSummary\n    errors={[{ id: "email", message: "Enter an email address" }]}\n    focusKey={submits}${props.title ? `\n    title="${props.title}"` : ""}\n  />\n  …\n</form>`,
  propsTable: propDocs<ErrorSummaryProps>()([
    { name: "errors", type: "ErrorSummaryError[]", description: "{ id, message }; id is the field's id for the default jump. Nothing renders when empty." },
    { name: "focusKey", type: "string | number", description: "Focus moves to the summary when this changes and errors exist, e.g. a submit counter." },
    { name: "title", type: "ReactNode", default: '"There are N problems"', description: "Heading; singular for one error." },
    { name: "onJump", type: "(id: string) => void", description: "Replaces the default scroll-into-view and focus." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Move through the error links after the summary takes focus" },
    { keys: "Enter", action: "Jump to the field and focus it" },
  ],
  a11y: [
    "role=alert with a heading, so the problem count is announced as soon as it appears.",
    "focusKey moves focus to the summary after submit, the pattern recommended for accessible forms.",
    "Each error is a real link to #id; following it focuses the field.",
  ],
  reducedMotion: "The box and its rows appear without sliding, and jumps scroll instantly.",
  examples: [
    { title: "One problem", description: "Singular heading.", Demo: SingleDemo },
    { title: "Custom navigation", description: "onJump receives the field id.", Demo: CustomJumpDemo },
  ],
};

export default item;
