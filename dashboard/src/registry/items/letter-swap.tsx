import { LetterSwap, type LetterSwapProps } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  duration: number;
  stagger: number;
  from: NonNullable<LetterSwapProps["from"]>;
  direction: NonNullable<LetterSwapProps["direction"]>;
  accent: boolean;
};

const defaults: DemoProps = { duration: 0.35, stagger: 0.025, from: "start", direction: "up", accent: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "duration", label: "Duration (s)", min: 0.1, max: 1, step: 0.05 },
  { type: "number", prop: "stagger", label: "Stagger (s)", min: 0, max: 0.1, step: 0.005 },
  { type: "select", prop: "from", label: "From", options: ["start", "end", "center"] },
  { type: "select", prop: "direction", label: "Direction", options: ["up", "down"] },
  { type: "boolean", prop: "accent", label: "Accent copy" },
];

const NAV = ["Product", "Pricing", "Customers", "Changelog"];

function Preview({ props }: { props: DemoProps }) {
  const swap = props.accent ? "text-pui-primary" : undefined;
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-8">
      <nav aria-label="Demo" className="flex flex-wrap items-center justify-center gap-1 rounded-full border border-pui-border bg-pui-surface px-2 py-1.5 shadow-pui-sm">
        {NAV.map((label) => (
          <a
            key={label}
            href={`#${label.toLowerCase()}`}
            onClick={(event) => event.preventDefault()}
            className="rounded-full px-4 py-2 text-sm font-medium text-pui-surface-foreground no-underline outline-none hover:bg-pui-muted focus-visible:ring-2 focus-visible:ring-pui-ring"
          >
            <LetterSwap duration={props.duration} stagger={props.stagger} from={props.from} direction={props.direction} swapClassName={swap}>
              {label}
            </LetterSwap>
          </a>
        ))}
      </nav>
      <LetterSwap
        as="p"
        duration={props.duration}
        stagger={props.stagger}
        from={props.from}
        direction={props.direction}
        swapClassName={swap}
        className="cursor-default text-5xl font-semibold tracking-tight text-pui-foreground"
      >
        Hover me
      </LetterSwap>
      <p className="text-sm text-pui-muted-foreground">Hover a link or Tab to it: the letters roll in turn.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex flex-col items-center gap-1 text-lg font-semibold text-pui-foreground">
      <LetterSwap active swapClassName="text-pui-primary">
        Get started
      </LetterSwap>
    </div>
  );
}

/** Call-to-action buttons: the label rolls to an italic accent copy. */
function ButtonsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        className="inline-flex h-11 items-center rounded-pui-lg bg-pui-primary px-5 text-sm font-semibold text-pui-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-pui-ring focus-visible:ring-offset-2"
      >
        <LetterSwap from="center" swapClassName="italic">
          Start free trial
        </LetterSwap>
      </button>
      <button
        type="button"
        className="inline-flex h-11 items-center rounded-pui-lg border border-pui-border bg-pui-surface px-5 text-sm font-semibold text-pui-surface-foreground outline-none focus-visible:ring-2 focus-visible:ring-pui-ring"
      >
        <LetterSwap direction="down" stagger={0.04}>
          Book a demo
        </LetterSwap>
      </button>
    </div>
  );
}

/** A settings list where the selected row keeps its swapped accent via `active`. */
function ActiveDemo() {
  const rows = ["Profile", "Notifications", "Billing", "Security"];
  const [selected, setSelected] = useState("Billing");
  return (
    <ul className="mx-auto flex w-full max-w-xs list-none flex-col gap-1 p-0">
      {rows.map((row) => (
        <li key={row}>
          <button
            type="button"
            aria-current={selected === row ? "page" : undefined}
            onClick={() => setSelected(row)}
            className="w-full rounded-pui-md px-3 py-2 text-start text-sm font-medium text-pui-foreground outline-none hover:bg-pui-muted focus-visible:ring-2 focus-visible:ring-pui-ring aria-[current=page]:bg-pui-muted"
          >
            <LetterSwap active={selected === row} swapClassName="text-pui-primary">
              {row}
            </LetterSwap>
          </button>
        </li>
      ))}
    </ul>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ accent, ...props }) =>
    `<a href="/pricing">\n  ${toJsx<Record<string, unknown>>(
      "LetterSwap",
      { ...props, ...(accent ? { swapClassName: "text-pui-primary" } : {}) },
      { duration: 0.35, stagger: 0.025, from: "start", direction: "up" },
      "Pricing",
    ).replace(/\n/g, "\n  ")}\n</a>`,
  propsTable: propDocs<LetterSwapProps>()([
    { name: "children", type: "string", description: "The label. Best for short text: links, buttons, menu items." },
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "duration", type: "number", default: "0.35", description: "Seconds each letter takes to roll." },
    { name: "stagger", type: "number", default: "0.025", description: "Seconds between neighbouring letters." },
    { name: "from", type: '"start" | "end" | "center"', default: '"start"', description: "Where the roll starts." },
    { name: "direction", type: '"up" | "down"', default: '"up"', description: "Which way the letters roll." },
    { name: "active", type: "boolean", description: "Forces the swapped state, for a selected or current item." },
    { name: "swapClassName", type: "string", description: "Classes for the incoming copy only, such as an accent color." },
  ]),
  a11y: [
    "The label is read once from a visually hidden copy; the rolling letters are aria-hidden, so a surrounding link or button keeps a clean name.",
    "The roll also fires when the closest link or button gets keyboard focus (focus-visible), not just on hover.",
  ],
  reducedMotion: "Renders the plain label with no letter copies or transitions.",
  examples: [
    { title: "Buttons", description: "From the center to an italic copy, and rolling down with a slower stagger.", Demo: ButtonsDemo },
    { title: "Current item", description: "The selected row holds its swapped accent through the active prop.", Demo: ActiveDemo },
  ],
};

export default item;
