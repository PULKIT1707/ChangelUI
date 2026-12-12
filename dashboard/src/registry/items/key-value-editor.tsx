import { Button, KeyValueEditor, createPair, type KeyValueEditorProps, type KeyValuePair } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  maxRows: number;
  disabled: boolean;
  addLabel: string;
};
const defaults: DemoProps = { maxRows: 12, disabled: false, addLabel: "Add variable" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "maxRows", label: "Max rows", min: 1, max: 20, step: 1 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
  { type: "text", prop: "addLabel", label: "Add label", maxLength: 24 },
];
const START: KeyValuePair[] = [
  { id: "env-1", key: "DATABASE_URL", value: "postgres://app@db.internal:5432/app" },
  { id: "env-2", key: "STRIPE_SECRET", value: "sk_test_51Hx9Q2" },
  { id: "env-3", key: "NODE_ENV", value: "production" },
  { id: "env-4", key: "NODE_ENV", value: "staging" },
];
const SAMPLE = "# paste me into an empty key field\nexport REDIS_URL=redis://cache:6379\nSENTRY_DSN=\"https://abc@o1.ingest.example.io/42\"\nFEATURE_FLAGS=beta,new-nav # inline comment\n";
function Preview({ props }: { props: DemoProps }) {
  const [pairs, setPairs] = useState(START);
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="m-0 text-sm font-semibold text-pui-surface-foreground">Environment variables</h3>
          <p className="m-0 mt-0.5 text-xs text-pui-muted-foreground">Production · applied on next deploy</p>
        </div>
        <Button
          size="sm"
          variant="outline"
          tone="neutral"
          onClick={() => {
            void navigator.clipboard?.writeText(SAMPLE).then(() => setCopied(true));
            setPairs((prev) => [...prev, createPair()]);
          }}
        >
          {copied ? "Copied, paste in a key" : "Copy sample .env"}
        </Button>
      </div>
      <KeyValueEditor value={pairs} onValueChange={setPairs} maxRows={props.maxRows} disabled={props.disabled} addLabel={props.addLabel} />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none grid w-64 grid-cols-[2fr_3fr] gap-1.5 font-mono text-[0.625rem]">
      {[["API_URL", "https://api.example.com"], ["API_TOKEN", "••••••••"], ["NODE_ENV", "production"]].map(([k, v]) => (
        <div key={k} className="contents">
          <span className="truncate rounded-pui-sm border border-pui-input px-1.5 py-1 text-pui-foreground">{k}</span>
          <span className="truncate rounded-pui-sm border border-pui-input px-1.5 py-1 text-pui-muted-foreground">{v}</span>
        </div>
      ))}
    </div>
  );
}
function HeadersDemo() {
  const [pairs, setPairs] = useState<KeyValuePair[]>([
    { id: "h1", key: "Content-Type", value: "application/json" },
    { id: "h2", key: "Authorization", value: "Bearer eyJhbGciOi" },
  ]);
  return (
    <div className="mx-auto w-full max-w-xl">
      <KeyValueEditor
        value={pairs}
        onValueChange={setPairs}
        keyPattern={/^[A-Za-z0-9-]+$/}
        keyPatternMessage="Header names use letters, digits and -"
        isSecret={(k) => /authorization|api-key/i.test(k)}
        keyPlaceholder="Header"
        addLabel="Add header"
      />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [pairs, setPairs] = useState<KeyValuePair[]>([createPair("API_URL", "")]);\n\n<KeyValueEditor\n  value={pairs}\n  onValueChange={setPairs}${props.maxRows !== 12 ? `\n  maxRows={${props.maxRows}}` : ""}${props.addLabel !== "Add variable" ? `\n  addLabel="${props.addLabel}"` : ""}\n/>`,
  propsTable: propDocs<KeyValueEditorProps>()([
    { name: "value", type: "KeyValuePair[]", description: "{ id, key, value } rows; make new ones with createPair()." },
    { name: "defaultValue", type: "KeyValuePair[]", default: "[]", description: "Uncontrolled starting rows." },
    { name: "onValueChange", type: "(pairs: KeyValuePair[]) => void", description: "Called on every edit, paste, add and remove." },
    { name: "keyPattern", type: "RegExp", default: "/^[A-Za-z_][A-Za-z0-9_]*$/", description: "Keys that fail it are flagged." },
    { name: "keyPatternMessage", type: "string", description: "Message under a key that fails keyPattern." },
    { name: "isSecret", type: "(key: string) => boolean", description: "Masks the value until revealed. Default matches SECRET, TOKEN, PASSWORD and *_KEY." },
    { name: "keyPlaceholder", type: "string", default: '"KEY"', description: "Placeholder of key fields." },
    { name: "valuePlaceholder", type: "string", default: '"value"', description: "Placeholder of value fields." },
    { name: "addLabel", type: "string", default: '"Add variable"', description: "Text of the add button." },
    { name: "maxRows", type: "number", default: "Infinity", description: "Upper bound on rows; pastes are trimmed to fit." },
    { name: "disabled", type: "boolean", default: "false", description: "Disable every field and button." },
  ]),
  a11y: [
    "Every field is labelled by its position and key (“Value 2 (STRIPE_SECRET)”); errors link to their key field with aria-describedby and aria-invalid.",
    "Show/Hide is an aria-pressed toggle; Remove is named after its key.",
    "Adding focuses the new key field, removing focuses the next row (or Add), and Enter in the last value field adds a row.",
    "The row and issue count is a polite status region.",
  ],
  reducedMotion: "Rows and error lines fade in and out without sliding, and rows don't animate to their new positions.",
  examples: [{ title: "HTTP headers", description: "Custom key rule and secret matcher for request headers.", Demo: HeadersDemo }],
};
export default item;
