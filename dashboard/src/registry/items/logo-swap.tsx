import { LogoSwap, type LogoSwapLogo, type LogoSwapProps } from "changelui";
import type * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { slots: number; columns: number; interval: number; showControl: boolean };
const defaults: DemoProps = { slots: 6, columns: 3, interval: 2.4, showControl: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "slots", label: "Slots", min: 2, max: 9, step: 1 },
  { type: "number", prop: "columns", label: "Columns", min: 2, max: 5, step: 1 },
  { type: "number", prop: "interval", label: "Swap every (s)", min: 1, max: 6, step: 0.2 },
  { type: "boolean", prop: "showControl", label: "Pause button" },
];

// Fictional brands with simple original marks; every mark uses currentColor.
const MARKS: Record<string, React.ReactNode> = {
  circle: <circle cx="10" cy="10" r="8" />,
  ring: <path d="M10 2a8 8 0 1 1 0 16a8 8 0 0 1 0-16zm0 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8z" fillRule="evenodd" />,
  tri: <path d="M10 2l8 15H2z" />,
  diamond: <path d="M10 1l9 9l-9 9l-9-9z" />,
  bars: <path d="M2 12h4v6H2zM8 7h4v11H8zM14 2h4v16h-4z" />,
  wave: <path d="M1 12c3-6 6-6 9 0s6 6 9 0v6H1z" />,
  hex: <path d="M10 1l8 4.5v9L10 19l-8-4.5v-9z" />,
  leaf: <path d="M3 17C3 8 9 3 18 3c0 9-5 15-15 14z" />,
  bolt: <path d="M11 1L3 11h6l-2 8l8-10H9z" />,
  square: <rect x="3" y="3" width="14" height="14" rx="4" />,
};
const BRANDS: [string, keyof typeof MARKS, string][] = [
  ["Northwind", "wave", "font-semibold tracking-tight"],
  ["Lumen", "circle", "font-light tracking-[0.18em] uppercase text-sm"],
  ["Halcyon", "leaf", "font-serif text-xl italic"],
  ["Vertex", "tri", "font-bold uppercase tracking-wide"],
  ["Quanta", "hex", "font-medium"],
  ["Orbitly", "ring", "font-semibold lowercase"],
  ["Stackr", "bars", "font-extrabold tracking-tight"],
  ["Pinecrest", "diamond", "font-medium tracking-wide"],
  ["Voltage", "bolt", "font-black uppercase italic"],
  ["Mosaic", "square", "font-semibold"],
];
const LOGOS: LogoSwapLogo[] = BRANDS.map(([name, mark, style]) => ({
  name,
  logo: (
    <span className="inline-flex items-center gap-2 text-lg">
      <svg viewBox="0 0 20 20" className="size-5" fill="currentColor" aria-hidden="true">
        {MARKS[mark]}
      </svg>
      <span className={style}>{name}</span>
    </span>
  ),
}));

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-5">
      <p className="m-0 text-center text-sm font-medium text-pui-muted-foreground">Trusted by teams at 10,000+ companies</p>
      <LogoSwap
        logos={LOGOS}
        slots={props.slots}
        columns={props.columns}
        interval={props.interval}
        showControl={props.showControl}
      />
    </div>
  );
}

function Mini() {
  return <LogoSwap aria-hidden="true" logos={LOGOS.slice(0, 4)} slots={4} columns={2} showControl={false} className="w-40 scale-75" />;
}

/** A wide, single-row strip under a hero. */
function StripDemo() {
  return (
    <LogoSwap logos={LOGOS.slice().reverse()} slots={5} columns={5} interval={1.8} label="Featured customers" className="w-full max-w-4xl" />
  );
}

/** Few logos: nothing rotates and no pause button appears. */
function StaticDemo() {
  return <LogoSwap logos={LOGOS.slice(0, 4)} slots={4} columns={4} className="w-full max-w-2xl" />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<LogoSwap\n  logos={[{ name: "Northwind", logo: <img src="/logos/northwind.svg" alt="" /> }, /* ... */]}${props.slots !== 6 ? `\n  slots={${props.slots}}` : ""}${props.columns !== 3 ? `\n  columns={${props.columns}}` : ""}${props.interval !== 2.4 ? `\n  interval={${props.interval}}` : ""}${props.showControl ? "" : "\n  showControl={false}"}\n/>`,
  propsTable: propDocs<LogoSwapProps>()([
    { name: "logos", type: "LogoSwapLogo[]", description: "Pool of { name, logo? }. More logos than slots makes the grid rotate." },
    { name: "slots", type: "number", default: "6", description: "Logos visible at once." },
    { name: "columns", type: "number", default: "3", description: "Columns from the small breakpoint up (two below it)." },
    { name: "interval", type: "number", default: "2.4", description: "Seconds between swaps; one slot changes per swap." },
    { name: "showControl", type: "boolean", default: "true", description: "Show the pause / play button when the grid rotates." },
    { name: "label", type: "string", default: '"Customers"', description: "Accessible name of the full logo list." },
  ]),
  a11y: [
    "Screen readers get one stable list of every company name; the rotating grid is aria-hidden.",
    "Rotation pauses on hover, on focus, off screen, in a background tab and with the Pause logos button (WCAG 2.2.2).",
    "Pass decorative <img alt=\"\"> marks: the name is already announced from the list.",
  ],
  reducedMotion: "The first slots stay put: no swaps and no pause button.",
  examples: [
    { title: "Single row", description: "Five slots under a hero, faster swaps.", Demo: StripDemo },
    { title: "Small pool", description: "Four logos in four slots stay static.", Demo: StaticDemo },
  ],
};
export default item;
