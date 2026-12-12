import { SecretField, type SecretFieldProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { visibleStart: number; visibleEnd: number; revealSeconds: number };
const defaults: DemoProps = { visibleStart: 8, visibleEnd: 4, revealSeconds: 15 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "visibleStart", label: "Visible start", min: 0, max: 12, step: 1 },
  { type: "number", prop: "visibleEnd", label: "Visible end", min: 0, max: 8, step: 1 },
  { type: "number", prop: "revealSeconds", label: "Auto-hide (s, 0 = never)", min: 0, max: 60, step: 5 },
];

const KEY = "demo_key_51NwqX7fQ2rTgk9YbLm3PzV8cHsA4f2a";

function Preview({ props }: { props: DemoProps }) {
  const [events, setEvents] = useState<string[]>([]);
  const push = (e: string) => setEvents((l) => [...l.slice(-2), e]);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SecretField
        label="Secret key"
        value={KEY}
        visibleStart={props.visibleStart}
        visibleEnd={props.visibleEnd}
        revealMs={props.revealSeconds * 1000}
        hint="Use this key on your server only. Anyone with it can charge your account."
        onReveal={(r) => push(r ? "revealed" : "hidden")}
        onCopy={() => push("copied")}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">Events: {events.length ? events.join(" · ") : "none yet"}</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <SecretField label="API token" value="ghp_9d0b6c1e2f4a8b7c" visibleStart={4} />
    </div>
  );
}

/** Webhook settings: several secrets, each telling itself apart by its ending. */
function WebhookDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <SecretField label="Signing secret" value="whsec_Q7v2Lm9pXc4Ra8Tn1Ke6" visibleStart={6} />
      <SecretField label="Previous secret" value="whsec_Hb3Zr5Yw0Ud2Ns7Lq4Fj" visibleStart={6} hint="Still accepted until Nov 30." revealMs={0} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<SecretField\n  label="Secret key"\n  value={apiKey}${props.visibleStart ? `\n  visibleStart={${props.visibleStart}}` : ""}${props.visibleEnd !== 4 ? `\n  visibleEnd={${props.visibleEnd}}` : ""}${props.revealSeconds !== 30 ? `\n  revealMs={${props.revealSeconds * 1000}}` : ""}\n  hint="Use this key on your server only."\n/>`,
  propsTable: propDocs<SecretFieldProps>()([
    { name: "value", type: "string", description: "The secret." },
    { name: "label", type: "string", description: "Visible label and accessible name." },
    { name: "hint", type: "ReactNode", description: "Helper text, linked as the description." },
    { name: "visibleStart", type: "number", default: "0", description: "Characters left visible at the start while masked." },
    { name: "visibleEnd", type: "number", default: "4", description: "Characters left visible at the end while masked." },
    { name: "revealMs", type: "number", default: "30000", description: "Auto-hide delay after reveal; 0 never hides." },
    { name: "onReveal", type: "(revealed) => void", description: "Fires on show and hide, including the auto-hide." },
    { name: "onCopy", type: "() => void", description: "Fires after a successful copy." },
  ]),
  keyboard: [{ keys: "Tab / Enter", action: "Reach and press Show and Copy" }],
  a11y: [
    "The masked value reads as “<label>, hidden, ends in 4f2a”, never as a run of dots.",
    "Show is a toggle button (aria-pressed); copy and reveal are announced in a status region.",
    "Copy works while masked, so the secret never has to be on screen.",
  ],
  reducedMotion: "No blur cross-fade, and the countdown bar stays full while the seconds count down as text.",
  examples: [{ title: "Webhook secrets", description: "Two keys; the second never auto-hides.", Demo: WebhookDemo }],
};

export default item;
