import { PasswordGenerator, type PasswordGeneratorProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { defaultLength: number; symbols: boolean; defaultExcludeAmbiguous: boolean };
const defaults: DemoProps = { defaultLength: 20, symbols: true, defaultExcludeAmbiguous: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "defaultLength", label: "Length", min: 8, max: 64, step: 1 },
  { type: "boolean", prop: "symbols", label: "Symbols on" },
  { type: "boolean", prop: "defaultExcludeAmbiguous", label: "No look-alikes" },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <PasswordGenerator
      key={`${props.defaultLength}-${props.symbols}-${props.defaultExcludeAmbiguous}`}
      defaultLength={props.defaultLength}
      defaultSets={{ symbols: props.symbols }}
      defaultExcludeAmbiguous={props.defaultExcludeAmbiguous}
    />
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72 origin-center scale-[0.8]">
      <PasswordGenerator defaultLength={14} />
    </div>
  );
}
/** Sign-up form: "Suggest a strong password" fills the field with the generated value. */
function SignupDemo() {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-background p-4">
      <label htmlFor="pg-demo-pw" className="text-sm font-medium text-pui-foreground">
        New password
      </label>
      <div className="flex gap-2">
        <input
          id="pg-demo-pw"
          type="text"
          value={value}
          onChange={(e) => setValue(e.currentTarget.value)}
          className="h-9 flex-1 rounded-pui-md border border-pui-input bg-transparent px-3 font-mono text-sm text-pui-foreground"
        />
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="h-9 rounded-pui-md border border-pui-border px-3 text-sm text-pui-foreground hover:bg-pui-muted">
          Suggest
        </button>
      </div>
      {open ? (
        <PasswordGenerator
          defaultLength={18}
          className="max-w-none"
          onUse={(pw) => {
            setValue(pw);
            setOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
/** A digits-only PIN-style code for Wi-Fi guests or door codes. */
function CodeDemo() {
  return <PasswordGenerator label="Door code generator" defaultLength={8} minLength={4} maxLength={12} defaultSets={{ lower: false, upper: false, symbols: false }} />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<PasswordGenerator\n  defaultLength={${props.defaultLength}}${props.symbols ? "" : "\n  defaultSets={{ symbols: false }}"}${props.defaultExcludeAmbiguous ? "\n  defaultExcludeAmbiguous" : ""}\n  onUse={(password) => form.setValue("password", password)}\n/>`,
  propsTable: propDocs<PasswordGeneratorProps>()([
    { name: "defaultLength", type: "number", default: "16", description: "Starting length, clamped to minLength..maxLength." },
    { name: "minLength", type: "number", default: "8", description: "Slider minimum." },
    { name: "maxLength", type: "number", default: "64", description: "Slider maximum." },
    { name: "defaultSets", type: "Partial<Record<\"lower\" | \"upper\" | \"digits\" | \"symbols\", boolean>>", default: "all on", description: "Character sets on at start; the last one on can't be switched off." },
    { name: "defaultExcludeAmbiguous", type: "boolean", default: "false", description: "Leave out 0 O o 1 l I |." },
    { name: "onGenerate", type: "(password: string) => void", description: "Fires with every new password." },
    { name: "onUse", type: "(password: string) => void", description: "Shows a primary button that hands the password over." },
    { name: "useLabel", type: "string", default: "\"Use password\"", description: "Text of that button." },
    { name: "label", type: "string", default: "\"Password generator\"", description: "Accessible name of the group." },
  ]),
  keyboard: [
    { keys: "Arrow keys", action: "Change the length on the slider" },
    { keys: "Enter / Space", action: "Regenerate, copy or toggle a set" },
  ],
  a11y: [
    "The password is an output named \"Generated password\"; the strength line is a status region.",
    "Set toggles are toggle buttons with aria-pressed; the last one on is disabled with a hint.",
    "Randomness comes from crypto.getRandomValues with rejection sampling, and every chosen set appears at least once.",
  ],
  reducedMotion: "Characters, meter and icon appear without the re-type, fill and spin.",
  examples: [
    { title: "Suggest in a form", description: "Opens under the field and fills it on Use password.", Demo: SignupDemo },
    { title: "Digits only", description: "Short numeric codes with a 4-12 range.", Demo: CodeDemo },
  ],
};
export default item;
