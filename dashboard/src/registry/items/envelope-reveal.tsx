import { Button, EnvelopeReveal, type EnvelopeRevealProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { tone: string; size: string; seal: string };
const defaults: DemoProps = { tone: "primary", size: "md", seal: "" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "tone", label: "Seal tone", options: ["primary", "danger", "success", "warning", "info", "neutral"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "text", prop: "seal", label: "Seal text", maxLength: 3 },
];

function Invite() {
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <p className="m-0 text-[0.7em] font-semibold tracking-[0.2em] text-pui-muted-foreground uppercase">You're invited</p>
        <p className="m-0 mt-1 text-[1.35em] font-semibold text-pui-foreground">Maya &amp; Theo's housewarming</p>
        <p className="m-0 mt-1 text-pui-muted-foreground">Saturday, Dec 6 · 7 pm · 14 Alder Lane</p>
      </div>
      <p className="m-0 text-[0.85em] text-pui-muted-foreground">Bring a plant, leave with a cutting.</p>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <EnvelopeReveal
      tone={props.tone as EnvelopeRevealProps["tone"]}
      size={props.size as EnvelopeRevealProps["size"]}
      seal={props.seal || undefined}
      openLabel="Open the invitation"
    >
      <Invite />
    </EnvelopeReveal>
  );
}

function Mini() {
  return (
    <EnvelopeReveal size="sm" defaultOpen seal="A">
      <p className="m-0 font-semibold text-pui-foreground">See you there!</p>
    </EnvelopeReveal>
  );
}

/** Controlled: an RSVP that lives inside the letter. */
function RsvpDemo() {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-4">
      <EnvelopeReveal open={open} onOpenChange={setOpen} seal="RS" tone="danger" openLabel="Open the RSVP card">
        <div className="flex h-full flex-col justify-between gap-2">
          <div>
            <p className="m-0 font-semibold text-pui-foreground">Team winter dinner</p>
            <p className="m-0 text-pui-muted-foreground">Thu, Dec 18 · Lantern House</p>
          </div>
          {answer ? (
            <p className="m-0 font-medium text-pui-foreground" role="status">
              Thanks, you answered “{answer}”.
            </p>
          ) : (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setAnswer("Going")}>
                Going
              </Button>
              <Button size="sm" variant="outline" onClick={() => setAnswer("Can't make it")}>
                Can't make it
              </Button>
            </div>
          )}
        </div>
      </EnvelopeReveal>
      <Button size="sm" variant="ghost" onClick={() => setOpen((o) => !o)}>
        {open ? "Seal it again" : "Open from outside"}
      </Button>
    </div>
  );
}

/** A welcome note for a new teammate, already open. */
function WelcomeDemo() {
  return (
    <EnvelopeReveal defaultOpen seal="JK" tone="success" size="sm" openLabel="Open welcome note">
      <p className="m-0 font-semibold text-pui-foreground">Welcome aboard, Jun!</p>
      <p className="m-0 mt-1 text-pui-muted-foreground">Your laptop is on desk 4B and lunch on Friday is on us.</p>
    </EnvelopeReveal>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<EnvelopeReveal${props.seal ? ` seal="${props.seal}"` : ""}${props.tone !== "primary" ? ` tone="${props.tone}"` : ""}${props.size !== "md" ? ` size="${props.size}"` : ""} openLabel="Open the invitation">\n  <Invite />\n</EnvelopeReveal>`,
  propsTable: propDocs<EnvelopeRevealProps>()([
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial state when uncontrolled." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when opened or closed." },
    { name: "seal", type: "ReactNode", description: "Wax seal content; default a heart." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Seal color." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Envelope width and type size." },
    { name: "openLabel", type: "string", default: '"Open envelope"', description: "Accessible name of the open button." },
    { name: "closeLabel", type: "string", default: '"Close envelope"', description: "Accessible name of the close button." },
  ]),
  a11y: [
    "The envelope is a real button with aria-expanded and aria-controls pointing at the letter.",
    "The letter stays in the accessibility tree while closed; tabbing into it opens the envelope.",
    "Space for the risen letter is reserved, so opening never moves surrounding content.",
  ],
  reducedMotion: "The flap and letter fade instead of flipping and sliding.",
  examples: [
    { title: "RSVP inside", description: "Controlled, with buttons in the letter.", Demo: RsvpDemo },
    { title: "Welcome note", description: "Small and already open.", Demo: WelcomeDemo },
  ],
};
export default item;
