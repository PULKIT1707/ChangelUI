import { KeycapButton, type KeycapButtonProps } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { keys: string; caption: string; size: NonNullable<KeycapButtonProps["size"]>; bindShortcut: boolean };
const defaults: DemoProps = { keys: "shift+n", caption: "New issue", size: "md", bindShortcut: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "keys", label: "Keys", maxLength: 24 },
  { type: "text", prop: "caption", label: "Caption", maxLength: 30 },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "boolean", prop: "bindShortcut", label: "Bind shortcut" },
];
function Preview({ props }: { props: DemoProps }) {
  const [count, setCount] = React.useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <KeycapButton keys={props.keys || "k"} size={props.size} bindShortcut={props.bindShortcut} onClick={() => setCount((c) => c + 1)}>
        {props.caption || undefined}
      </KeycapButton>
      <p className="m-0 text-sm text-pui-muted-foreground" aria-live="polite">
        {count === 0 ? "Click it, or press the shortcut." : `Pressed ${count} ${count === 1 ? "time" : "times"}.`}
      </p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <KeycapButton keys="mod+k" bindShortcut={false} tabIndex={-1}>
        Search
      </KeycapButton>
    </div>
  );
}
/** Editor toolbar where each action teaches its shortcut. */
function ToolbarDemo() {
  const [last, setLast] = React.useState("Nothing yet");
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <div className="flex flex-wrap gap-2">
        <KeycapButton keys="alt+b" size="sm" onClick={() => setLast("Bold")}>
          Bold
        </KeycapButton>
        <KeycapButton keys="alt+i" size="sm" onClick={() => setLast("Italic")}>
          Italic
        </KeycapButton>
        <KeycapButton keys="alt+shift+l" size="sm" onClick={() => setLast("Insert link")}>
          Link
        </KeycapButton>
      </div>
      <p className="m-0 text-xs text-pui-muted-foreground" aria-live="polite">
        Last action: {last}
      </p>
    </div>
  );
}
/** Empty-state hint with icon-only caps. */
function HintDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-3 rounded-pui-xl border border-dashed border-pui-border px-8 py-6 text-center">
      <p className="m-0 text-sm text-pui-foreground">No shortcuts memorized yet?</p>
      <div className="flex items-center gap-2 text-sm text-pui-muted-foreground">
        Press <KeycapButton keys="?" size="sm" onClick={() => setOpen((o) => !o)} /> for the cheat sheet
      </div>
      {open ? <p className="m-0 text-xs text-pui-muted-foreground">Cheat sheet opened.</p> : null}
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<KeycapButton keys="${props.keys}"${props.size !== "md" ? ` size="${props.size}"` : ""}${props.bindShortcut ? "" : " bindShortcut={false}"} onClick={createIssue}>${props.caption ? `\n  ${props.caption}\n` : ""}</KeycapButton>`,
  propsTable: propDocs<KeycapButtonProps>()([
    { name: "keys", type: "string", required: true, description: '"+"-separated shortcut; "mod" is Cmd on Apple devices, Ctrl elsewhere.' },
    { name: "children", type: "ReactNode", description: "Caption; without it the spoken keys are the name." },
    { name: "bindShortcut", type: "boolean", default: "true", description: "The shortcut presses and clicks the button page-wide." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Cap and caption size." },
    { name: "disabled", type: "boolean", description: "Disables the button and its shortcut." },
    { name: "type", type: '"button" | "submit" | "reset"', default: '"button"', description: "Native button type." },
  ]),
  keyboard: [
    { keys: "The shortcut", action: "Presses the caps and clicks the button" },
    { keys: "Enter / Space", action: "Activates it when focused" },
  ],
  a11y: [
    "A real button with aria-keyshortcuts; the caps are aria-hidden and a caption or the spoken keys name it.",
    "Plain-key shortcuts are ignored while typing in a field.",
  ],
  reducedMotion: "The caps drop their shadow without the spring.",
  examples: [
    { title: "Toolbar", description: "Every action shows and answers to its shortcut.", Demo: ToolbarDemo },
    { title: "Inline hint", description: "Icon-only caps inside a sentence.", Demo: HintDemo },
  ],
};
export default item;
