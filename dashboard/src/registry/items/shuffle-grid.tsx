import { ShuffleGrid, type ShuffleGridProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { columns: number; intervalMs: number; mode: string; pauseOnHover: boolean; showControl: boolean };
const defaults: DemoProps = { columns: 4, intervalMs: 1800, mode: "swap", pauseOnHover: true, showControl: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "columns", label: "Columns", min: 2, max: 6, step: 1 },
  { type: "number", prop: "intervalMs", label: "Interval (ms)", min: 600, max: 5000, step: 200 },
  { type: "select", prop: "mode", label: "Mode", options: ["swap", "shuffle"] },
  { type: "boolean", prop: "pauseOnHover", label: "Pause on hover" },
  { type: "boolean", prop: "showControl", label: "Pause button" },
];

const TONES = [
  "bg-pui-primary text-pui-primary-foreground",
  "bg-pui-info text-pui-info-foreground",
  "bg-pui-success text-pui-success-foreground",
  "bg-pui-warning text-pui-warning-foreground",
  "bg-pui-danger text-pui-danger-foreground",
  "bg-pui-muted text-pui-foreground",
];
const LOGOS = ["Northwind", "Lumen", "Acorn", "Halcyon", "Kite", "Meridian", "Orbit", "Quill", "Basalt", "Fable", "Tandem", "Verve"];

function LogoTile({ name, i }: { name: string; i: number }) {
  return (
    <div className="flex h-16 items-center justify-center gap-2 rounded-pui-lg border border-pui-border bg-pui-surface text-sm font-semibold text-pui-foreground">
      <span aria-hidden="true" className={`flex size-6 items-center justify-center rounded-pui-md text-xs ${TONES[i % TONES.length]}`}>
        {name[0]}
      </span>
      {name}
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <p className="m-0 text-center text-sm text-pui-muted-foreground">Trusted by 4,000 teams</p>
      <ShuffleGrid
        role="group"
        aria-label="Customer logos"
        columns={props.columns}
        intervalMs={props.intervalMs}
        mode={props.mode as ShuffleGridProps["mode"]}
        pauseOnHover={props.pauseOnHover}
        showControl={props.showControl}
      >
        {LOGOS.map((name, i) => (
          <LogoTile key={name} name={name} i={i} />
        ))}
      </ShuffleGrid>
    </div>
  );
}

function Mini() {
  return (
    <ShuffleGrid aria-hidden="true" columns={3} intervalMs={1400} showControl={false} className="w-44 gap-1.5">
      {TONES.map((tone, i) => (
        <span key={i} className={`block h-8 rounded-pui-md ${tone}`} />
      ))}
    </ShuffleGrid>
  );
}

/** Product hero: shots trade places with a full reshuffle. */
function ProductDemo() {
  const items = [
    ["Linen shirt", "$68"],
    ["Canvas tote", "$34"],
    ["Wool beanie", "$29"],
    ["Field jacket", "$148"],
    ["Rib socks", "$14"],
    ["Denim cap", "$32"],
  ];
  return (
    <ShuffleGrid role="group" aria-label="Featured products" columns={3} mode="shuffle" intervalMs={3000} className="rounded-pui-xl border border-pui-border bg-pui-background p-4">
      {items.map(([name, price], i) => (
        <a
          key={name}
          href="#product"
          onClick={(e) => e.preventDefault()}
          className="flex flex-col gap-2 rounded-pui-lg p-1 text-pui-foreground no-underline focus-visible:outline-2 focus-visible:outline-pui-ring"
        >
          <span aria-hidden="true" className={`block h-20 rounded-pui-md ${TONES[i % TONES.length]} opacity-80`} />
          <span className="flex justify-between text-sm">
            <span>{name}</span>
            <span className="text-pui-muted-foreground tabular-nums">{price}</span>
          </span>
        </a>
      ))}
    </ShuffleGrid>
  );
}

/** Community wall of avatars swapping two at a time. */
function AvatarsDemo() {
  const people = ["MO", "JB", "PN", "LD", "AK", "KS", "SR", "OH", "TC", "EV"];
  return (
    <ShuffleGrid role="group" aria-label="Community members" columns={5} intervalMs={1200} className="mx-auto max-w-sm gap-2">
      {people.map((p, i) => (
        <span key={p} className={`flex aspect-square items-center justify-center rounded-full text-sm font-semibold ${TONES[i % TONES.length]}`}>
          {p}
        </span>
      ))}
    </ShuffleGrid>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ShuffleGrid${props.columns !== 4 ? ` columns={${props.columns}}` : ""}${props.intervalMs !== 2400 ? ` intervalMs={${props.intervalMs}}` : ""}${props.mode !== "swap" ? ` mode="${props.mode}"` : ""}${props.pauseOnHover ? "" : " pauseOnHover={false}"}${props.showControl ? "" : " showControl={false}"}>\n  {logos.map((logo) => <Logo key={logo.id} {...logo} />)}\n</ShuffleGrid>`,
  propsTable: propDocs<ShuffleGridProps>()([
    { name: "columns", type: "number", default: "4", description: "Grid columns." },
    { name: "intervalMs", type: "number", default: "2400", description: "Milliseconds between moves." },
    { name: "mode", type: '"swap" | "shuffle"', default: '"swap"', description: "Trade two tiles per move, or reorder the whole grid." },
    { name: "paused", type: "boolean", default: "false", description: "Stop moving, for example while a dialog is open." },
    { name: "pauseOnHover", type: "boolean", default: "true", description: "Pause while hovered or while focus is inside." },
    { name: "showControl", type: "boolean", default: "true", description: "Small pause/play button in the corner." },
    { name: "tileClassName", type: "string", description: "Class for each tile wrapper." },
  ]),
  keyboard: [{ keys: "Tab", action: "Focus a tile (shuffling pauses) or the pause button" }],
  a11y: [
    "Tiles keep their DOM and tab order; only the visual position changes (CSS order).",
    "A pause button meets WCAG 2.2.2, and shuffling pauses on hover, focus, hidden tabs and off screen.",
  ],
  reducedMotion: "The grid stays in its original order and the pause button is not shown.",
  examples: [
    { title: "Products", description: "Full reshuffles every 3 seconds in a product hero.", Demo: ProductDemo },
    { title: "Avatars", description: "A community wall swapping two at a time.", Demo: AvatarsDemo },
  ],
};

export default item;
