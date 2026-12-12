import { PinPad, type PinPadProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { length: number; scramble: boolean; disabled: boolean };
const defaults: DemoProps = { length: 4, scramble: false, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "length", label: "Length", min: 4, max: 8, step: 1 },
  { type: "boolean", prop: "scramble", label: "Scramble keys" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Preview({ props }: { props: DemoProps }) {
  const [round, setRound] = useState(0);
  const correct = "1234".padEnd(props.length, "5678").slice(0, props.length);
  return (
    <div className="flex flex-col items-center gap-4">
      <PinPad
        key={`${round}-${props.length}`}
        length={props.length}
        scramble={props.scramble}
        disabled={props.disabled}
        onComplete={async (pin) => {
          await wait(450);
          return pin === correct;
        }}
        secondaryAction={
          <button type="button" onClick={() => setRound((r) => r + 1)} className="cursor-pointer rounded-pui-sm border-0 bg-transparent p-1 text-xs font-medium text-pui-primary-text">
            Reset
          </button>
        }
      />
      <p className="m-0 text-xs text-pui-muted-foreground">
        Demo PIN: <span className="font-mono text-pui-foreground">{correct}</span>. Your keyboard works too.
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none origin-center scale-[0.6]">
      <PinPad label="App locked" />
    </div>
  );
}

/** Kiosk check-in with a six-digit code, scrambled keys and a help link. */
function KioskDemo() {
  const [done, setDone] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-6">
      <PinPad
        length={6}
        scramble
        label="Enter your check-in code"
        successMessage="Checked in. Take your badge."
        onComplete={(pin) => {
          setDone(pin);
          return true;
        }}
        secondaryAction={<span className="text-xs text-pui-muted-foreground">Help</span>}
      />
      {done ? <p className="m-0 text-xs text-pui-muted-foreground">Code {done} accepted.</p> : null}
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<PinPad\n  length={${props.length}}${props.scramble ? "\n  scramble" : ""}${props.disabled ? "\n  disabled" : ""}\n  onComplete={async (pin) => {\n    const ok = await api.unlock(pin);\n    return ok; // false shakes and clears the dots\n  }}\n/>`,
  propsTable: propDocs<PinPadProps>()([
    { name: "length", type: "number", default: "4", description: "Digits in the PIN." },
    { name: "onComplete", type: "(pin: string) => boolean | void | Promise<…>", description: "Return false to reject: dots shake, turn red and clear." },
    { name: "onValueChange", type: "(pin: string) => void", description: "Fires on every digit." },
    { name: "scramble", type: "boolean", default: "false", description: "Shuffle keys on mount and after a wrong PIN." },
    { name: "label", type: "ReactNode", default: "\"Enter PIN\"", description: "Heading; also names the group." },
    { name: "errorMessage", type: "string", default: "\"Wrong PIN. Try again.\"", description: "Shown and announced after a rejected PIN." },
    { name: "successMessage", type: "string", default: "\"Unlocked\"", description: "Shown and announced after an accepted PIN." },
    { name: "secondaryAction", type: "ReactNode", description: "Content of the bottom-left key slot." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables every key." },
  ]),
  keyboard: [
    { keys: "0–9", action: "Enter a digit (while a key has focus)" },
    { keys: "Backspace", action: "Delete the last digit" },
    { keys: "Tab / Enter", action: "Move between keys and press them" },
  ],
  a11y: [
    "A labelled group of real buttons; the dots are hidden and progress is announced instead (\"2 of 4 digits entered\").",
    "Errors and success are announced through a polite live region.",
    "Digits are never exposed in the accessible tree, only the count.",
  ],
  reducedMotion: "No dot pop or shake; the color change and message still show the result.",
  examples: [{ title: "Kiosk check-in", description: "Six digits with scrambled keys.", Demo: KioskDemo }],
};
export default item;
