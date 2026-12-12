import { GlowInput, type GlowInputProps } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { size: string; speed: number; invalid: boolean; placeholder: string };
const defaults: DemoProps = { size: "lg", speed: 4, invalid: false, placeholder: "Search docs, components and guides" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "size", label: "Size", options: ["md", "lg"] },
  { type: "number", prop: "speed", label: "Rotation (s)", min: 1, max: 10, step: 0.5 },
  { type: "boolean", prop: "invalid", label: "Invalid" },
  { type: "text", prop: "placeholder", label: "Placeholder", maxLength: 60 },
];

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="9" cy="9" r="5.5" />
      <path d="M13.2 13.2L17 17" />
    </svg>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-pui-sm border border-pui-border bg-pui-muted px-1.5 py-0.5 font-mono text-[11px] text-pui-muted-foreground">
      {children}
    </kbd>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [last, setLast] = React.useState<string | null>(null);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <GlowInput
        aria-label="Search documentation"
        type="search"
        size={props.size as "md" | "lg"}
        speed={props.speed}
        invalid={props.invalid}
        placeholder={props.placeholder}
        leading={<SearchIcon />}
        trailing={<Kbd>Enter</Kbd>}
        onSubmitValue={(v) => setLast(v.trim() || "(empty)")}
      />
      <p aria-live="polite" className="m-0 min-h-5 text-sm text-pui-muted-foreground">
        {last ? `Searched for "${last}"` : "Focus the field to see the glow; press Enter to submit."}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <GlowInput aria-hidden="true" tabIndex={-1} readOnly placeholder="Search..." leading={<SearchIcon />} wrapperClassName="w-44" />
  );
}

/** A prompt box with a send button and validation. */
function PromptDemo() {
  const [value, setValue] = React.useState("");
  const [sent, setSent] = React.useState<string[]>([]);
  const [error, setError] = React.useState(false);
  const submit = (v: string) => {
    if (!v.trim()) {
      setError(true);
      return;
    }
    setError(false);
    setSent((s) => [v.trim(), ...s].slice(0, 3));
    setValue("");
  };
  return (
    <div className="flex w-full flex-col gap-2">
      <GlowInput
        aria-label="Ask the assistant"
        aria-describedby="glow-prompt-hint"
        placeholder="Ask anything about your workspace"
        value={value}
        invalid={error}
        onChange={(e) => {
          setValue(e.target.value);
          if (error) setError(false);
        }}
        onSubmitValue={submit}
        trailing={
          <button
            type="button"
            onClick={() => submit(value)}
            className="inline-flex h-7 cursor-pointer items-center rounded-pui-md bg-pui-primary px-2.5 text-xs font-medium text-pui-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
          >
            Send
          </button>
        }
      />
      <p id="glow-prompt-hint" className={`m-0 text-xs ${error ? "text-pui-danger-text" : "text-pui-muted-foreground"}`}>
        {error ? "Type a question first." : "Press Enter or Send."}
      </p>
      {sent.length ? (
        <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm text-pui-foreground">
          {sent.map((s, i) => (
            <li key={`${s}-${i}`} className="truncate rounded-pui-md bg-pui-muted px-2.5 py-1.5">
              {s}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Compact size in a toolbar-style filter row. */
function CompactDemo() {
  return (
    <div className="flex w-full items-center gap-2">
      <GlowInput aria-label="Filter invoices" size="md" placeholder="Filter invoices" leading={<SearchIcon />} wrapperClassName="flex-1" />
      <GlowInput aria-label="Customer email" size="md" type="email" placeholder="customer@example.com" wrapperClassName="flex-1" speed={6} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<GlowInput\n  aria-label="Search documentation"\n  placeholder="${props.placeholder}"\n  leading={<SearchIcon />}${props.size !== "md" ? `\n  size="${props.size}"` : ""}${props.speed !== 4 ? `\n  speed={${props.speed}}` : ""}${props.invalid ? "\n  invalid" : ""}\n  onSubmitValue={(value) => search(value)}\n/>`,
  propsTable: propDocs<GlowInputProps>()([
    { name: "leading", type: "ReactNode", description: "Content before the field, e.g. a search icon." },
    { name: "trailing", type: "ReactNode", description: "Content after the field, e.g. a key hint or a send button." },
    { name: "onSubmitValue", type: "(value: string) => void", description: "Called on Enter with the current value; the glow pulses once." },
    { name: "invalid", type: "boolean", default: "false", description: "Danger-colored ring and aria-invalid." },
    { name: "speed", type: "number", default: "4", description: "Seconds per glow rotation while focused." },
    { name: "size", type: '"md" | "lg"', default: '"md"', description: "Field height and text size." },
    { name: "wrapperClassName", type: "string", description: "Class for the outer wrapper; className goes to the input." },
  ]),
  keyboard: [{ keys: "Enter", action: "Calls onSubmitValue and pulses the ring" }],
  a11y: [
    "A native input: give it a visible label or aria-label; every input attribute passes through.",
    "The glow is the focus indicator and appears on any focus, so keyboard users always see it.",
    "invalid sets aria-invalid; pair it with an error message linked through aria-describedby.",
  ],
  reducedMotion: "The glow becomes a still gradient ring and the submit pulse is skipped.",
  examples: [
    { title: "Prompt box", description: "Send button, empty-submit validation and a short history.", Demo: PromptDemo },
    { title: "Compact filters", description: "The md size side by side in a filter row.", Demo: CompactDemo },
  ],
};

export default item;
