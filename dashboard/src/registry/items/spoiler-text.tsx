import { Button, SpoilerText, type SpoilerTextProps } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { blur: number; duration: number; toggleable: boolean; revealLabel: string };
const defaults: DemoProps = { blur: 6, duration: 0.45, toggleable: false, revealLabel: "Spoiler, press to reveal" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "blur", label: "Blur", min: 2, max: 16, step: 1 },
  { type: "number", prop: "duration", label: "Duration", min: 0.1, max: 1.5, step: 0.05 },
  { type: "boolean", prop: "toggleable", label: "Click to hide again" },
  { type: "text", prop: "revealLabel", label: "Reveal label", maxLength: 60 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-xl rounded-pui-xl border border-pui-border bg-pui-surface p-6 text-pui-surface-foreground">
      <p className="m-0 text-xs font-medium tracking-widest text-pui-muted-foreground uppercase">Episode 7 recap</p>
      <p className="m-0 mt-3 text-base leading-relaxed">
        The heist goes wrong from the first minute, and by the final scene{" "}
        <SpoilerText {...props}>the detective turns out to be the one who planned it all</SpoilerText>. Next week the
        crew has to decide whether{" "}
        <SpoilerText {...props}>they hand her over or split the money</SpoilerText>.
      </p>
    </div>
  );
}

function QuizDemo() {
  return (
    <div className="flex w-full flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-background p-5">
      {[
        ["Which planet has the most moons?", "Saturn, with 146 confirmed"],
        ["What is the hardest natural material?", "Diamond"],
        ["How many hearts does an octopus have?", "Three"],
      ].map(([q, a]) => (
        <div key={q} className="flex flex-col gap-1">
          <p className="m-0 text-sm font-medium text-pui-foreground">{q}</p>
          <p className="m-0 text-sm text-pui-muted-foreground">
            Answer: <SpoilerText toggleable>{a}</SpoilerText>
          </p>
        </div>
      ))}
    </div>
  );
}

function SecretDemo() {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex w-full flex-col items-start gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <p className="m-0 text-sm text-pui-surface-foreground">
        Wi-Fi password:{" "}
        <SpoilerText revealed={shown} onRevealedChange={setShown} revealLabel="Wi-Fi password, press to reveal">
          <code className="font-mono">correct-horse-battery</code>
        </SpoilerText>
      </p>
      <Button size="sm" variant="outline" onClick={() => setShown((s) => !s)}>
        {shown ? "Hide" : "Show"} password
      </Button>
    </div>
  );
}

function Mini() {
  return (
    <p className="m-0 max-w-48 text-sm text-pui-foreground">
      It was <SpoilerText>the butler</SpoilerText> all along.
    </p>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx("SpoilerText", props, defaults, "the detective planned it all", controls),
  propsTable: propDocs<SpoilerTextProps>()([
    { name: "children", type: "ReactNode", description: "The hidden text." },
    { name: "revealed", type: "boolean", description: "Controlled revealed state." },
    { name: "defaultRevealed", type: "boolean", default: "false", description: "Initial state when uncontrolled." },
    { name: "onRevealedChange", type: "(revealed: boolean) => void", description: "Called when the state changes." },
    { name: "toggleable", type: "boolean", default: "false", description: "Clicking revealed text hides it again." },
    { name: "revealLabel", type: "string", default: '"Spoiler, press to reveal"', description: "Accessible name while hidden." },
    { name: "blur", type: "number", default: "6", description: "Blur radius in px while hidden (2..16)." },
    { name: "duration", type: "number", default: "0.45", description: "Reveal duration in seconds." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Reveal (or hide again when toggleable)" }],
  a11y: [
    "Hidden text is aria-hidden; the element is a role=button named by revealLabel until revealed.",
    "When toggleable, aria-pressed reflects the revealed state.",
    "Text can't be selected while hidden.",
  ],
  reducedMotion: "The veil is static and the reveal is instant.",
  examples: [
    { title: "Quiz answers", description: "Toggleable spoilers on a flash-card list.", Demo: QuizDemo },
    { title: "Shared secret", description: "Controlled from an external button.", Demo: SecretDemo },
  ],
};
export default item;
