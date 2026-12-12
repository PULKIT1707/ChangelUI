import { PaperFold, type PaperFoldProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { panels: number; defaultOpen: boolean };
const defaults: DemoProps = { panels: 3, defaultOpen: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "panels", label: "Panels", min: 2, max: 6, step: 1 },
  { type: "boolean", prop: "defaultOpen", label: "Start open" },
];

const LINES: [string, string][] = [
  ["Oat flat white", "$4.80"],
  ["Sourdough, sliced", "$7.20"],
  ["Heirloom tomatoes 1 lb", "$5.40"],
  ["Free-range eggs, dozen", "$6.90"],
  ["Basil, bunch", "$2.50"],
  ["Sparkling water x6", "$5.10"],
  ["Dark chocolate 70%", "$3.90"],
  ["Paper bag", "$0.10"],
];

function Receipt() {
  return (
    <div className="px-6 py-5 font-mono text-sm">
      <div className="text-center">
        <p className="m-0 text-base font-semibold">CORNER MARKET</p>
        <p className="m-0 text-xs text-pui-muted-foreground">14 Harbor St · Order #4821 · 09:42</p>
      </div>
      <ul className="m-0 mt-4 flex list-none flex-col gap-1.5 border-t border-dashed border-pui-border p-0 pt-3">
        {LINES.map(([name, price]) => (
          <li key={name} className="flex justify-between gap-4">
            <span>{name}</span>
            <span className="tabular-nums">{price}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-col gap-1 border-t border-dashed border-pui-border pt-3">
        <p className="m-0 flex justify-between text-pui-muted-foreground">
          <span>Tax</span>
          <span className="tabular-nums">$2.38</span>
        </p>
        <p className="m-0 flex justify-between text-base font-semibold">
          <span>Total</span>
          <span className="tabular-nums">$38.28</span>
        </p>
      </div>
      <p className="m-0 mt-4 text-center text-xs text-pui-muted-foreground">Paid by card ending 4242 · Thank you!</p>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <PaperFold
      key={`${props.panels}-${props.defaultOpen}`}
      panels={props.panels}
      defaultOpen={props.defaultOpen}
      openLabel="Show full receipt"
      closeLabel="Fold receipt"
      className="w-full max-w-sm"
    >
      <Receipt />
    </PaperFold>
  );
}

function Mini() {
  return (
    <PaperFold aria-hidden="true" panels={3} className="w-40 scale-75" fallbackPanelHeight={48}>
      <div className="px-3 py-2 font-mono text-[10px]">
        <p className="m-0 font-semibold">RECEIPT</p>
        <p className="m-0">Flat white $4.80</p>
        <p className="m-0">Sourdough $7.20</p>
      </div>
    </PaperFold>
  );
}

/** A letter that unfolds in four creases. */
function LetterDemo() {
  return (
    <PaperFold panels={4} openLabel="Read the letter" closeLabel="Fold letter" className="w-full" paperClassName="bg-pui-muted">
      <div className="flex flex-col gap-3 px-6 py-5 font-serif text-sm leading-relaxed">
        <p className="m-0 text-xs uppercase tracking-widest text-pui-muted-foreground">March 3 · Lisbon</p>
        <p className="m-0">Dear Sam,</p>
        <p className="m-0">
          The new studio finally has light in the mornings. I set the desk by the window so the first coffee lands right
          on the sketchbook.
        </p>
        <p className="m-0">
          We open the doors on the 21st. Come early, before the speeches, and I will show you the prints we never
          finished.
        </p>
        <p className="m-0">Until then, write back with all your news.</p>
        <p className="m-0">Warmly, Ines</p>
      </div>
    </PaperFold>
  );
}

/** Terms summary with the full text a click away. */
function TermsDemo() {
  return (
    <PaperFold panels={2} openLabel="Read all terms" closeLabel="Hide terms" className="w-full">
      <div className="flex flex-col gap-2 px-5 py-4 text-sm">
        <p className="m-0 font-semibold">Refund policy</p>
        <p className="m-0 text-pui-muted-foreground">Full refund within 30 days of purchase, no questions asked.</p>
        <p className="m-0 text-pui-muted-foreground">After 30 days, unused months of annual plans are refunded pro rata.</p>
        <p className="m-0 text-pui-muted-foreground">Refunds go back to the original payment method within 5 to 10 business days.</p>
        <p className="m-0 text-pui-muted-foreground">Gift cards and add-on credits are not refundable.</p>
      </div>
    </PaperFold>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<PaperFold${props.panels !== 3 ? ` panels={${props.panels}}` : ""}${props.defaultOpen ? " defaultOpen" : ""} openLabel="Show full receipt" closeLabel="Fold receipt">\n  <Receipt />\n</PaperFold>`,
  propsTable: propDocs<PaperFoldProps>()([
    { name: "panels", type: "number", default: "3", description: "Folded panels, 2 to 6; each is an equal slice of the content height." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial state when uncontrolled." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the toggle is pressed." },
    { name: "openLabel", type: "ReactNode", default: '"Unfold"', description: "Toggle label while folded." },
    { name: "closeLabel", type: "ReactNode", default: '"Fold up"', description: "Toggle label while open." },
    { name: "fallbackPanelHeight", type: "number", default: "112", description: "First panel height in px before the content is measured." },
    { name: "paperClassName", type: "string", description: "Class for the paper surface (color, texture)." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Unfolds or folds the paper" }],
  a11y: [
    "The toggle is a disclosure button with aria-expanded and aria-controls pointing at the content.",
    "The real content is rendered once and stays in the DOM; the folding panels are aria-hidden, inert copies.",
  ],
  reducedMotion: "Opens and closes flat in one step, with no 3D rotation.",
  examples: [
    { title: "Letter", description: "Four creases on a muted paper.", Demo: LetterDemo },
    { title: "Terms", description: "A two-panel summary that unfolds to the full policy.", Demo: TermsDemo },
  ],
};

export default item;
