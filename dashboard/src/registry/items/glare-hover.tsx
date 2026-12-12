import { GlareHover, type GlareHoverProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { opacity: number; width: number; angle: number; duration: number; disabled: boolean };
const defaults: DemoProps = { opacity: 0.4, width: 30, angle: 25, duration: 0.7, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "opacity", label: "Strength", min: 0.1, max: 1, step: 0.05 },
  { type: "number", prop: "width", label: "Band width (%)", min: 5, max: 80, step: 1 },
  { type: "number", prop: "angle", label: "Tilt (°)", min: -60, max: 60, step: 5 },
  { type: "number", prop: "duration", label: "Sweep (s)", min: 0.2, max: 2, step: 0.1 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4 py-6">
      <GlareHover {...props} className="w-full max-w-sm rounded-pui-xl">
        <a
          href="#membership"
          onClick={(e) => e.preventDefault()}
          className="flex aspect-[1.6] flex-col justify-between rounded-pui-xl bg-gradient-to-br from-pui-primary to-pui-chart-4 p-6 text-pui-primary-foreground no-underline outline-none focus-visible:ring-2 focus-visible:ring-pui-ring focus-visible:ring-offset-2"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.2em] opacity-80">Member since 2021</span>
          <span className="flex items-end justify-between">
            <span className="text-2xl font-bold">Gold pass</span>
            <span className="font-mono text-sm tabular-nums opacity-90">•••• 4821</span>
          </span>
        </a>
      </GlareHover>
      <p className="m-0 text-sm text-pui-muted-foreground">Enter the card from different sides, or Tab to it.</p>
    </div>
  );
}

function Mini() {
  return (
    <div className="h-16 w-28 rounded-pui-lg bg-gradient-to-br from-pui-primary to-pui-chart-4" />
  );
}

const products = [
  { name: "Trail runner", price: "$129", tone: "from-pui-chart-2 to-pui-chart-3" },
  { name: "City sneaker", price: "$98", tone: "from-pui-chart-1 to-pui-chart-5" },
  { name: "Court classic", price: "$110", tone: "from-pui-chart-4 to-pui-chart-1" },
];

/** Product tiles where the sweep marks the one under the pointer. */
function ProductDemo() {
  return (
    <ul className="m-0 grid w-full max-w-2xl list-none grid-cols-3 gap-3 p-0">
      {products.map((p) => (
        <li key={p.name}>
          <GlareHover className="rounded-pui-lg" opacity={0.35}>
            <button
              type="button"
              className="flex w-full flex-col gap-2 rounded-pui-lg border border-pui-border bg-pui-surface p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-pui-ring"
            >
              <span className={`block aspect-square w-full rounded-pui-md bg-gradient-to-br ${p.tone}`} />
              <span className="flex justify-between px-1 pb-1 text-sm">
                <span className="font-medium text-pui-foreground">{p.name}</span>
                <span className="tabular-nums text-pui-muted-foreground">{p.price}</span>
              </span>
            </button>
          </GlareHover>
        </li>
      ))}
    </ul>
  );
}

/** A primary CTA with a narrow, quick glint. */
function CtaDemo() {
  return (
    <GlareHover className="rounded-pui-full" width={18} duration={0.5} opacity={0.6}>
      <button
        type="button"
        className="rounded-pui-full bg-pui-foreground px-6 py-3 text-sm font-semibold text-pui-background outline-none focus-visible:ring-2 focus-visible:ring-pui-ring focus-visible:ring-offset-2"
      >
        Start free trial
      </button>
    </GlareHover>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<GlareHover className="rounded-xl"${p.opacity !== 0.4 ? ` opacity={${p.opacity}}` : ""}${p.width !== 30 ? ` width={${p.width}}` : ""}${p.angle !== 25 ? ` angle={${p.angle}}` : ""}${p.duration !== 0.7 ? ` duration={${p.duration}}` : ""}${p.disabled ? " disabled" : ""}>\n  <a href="/membership" className="block rounded-xl">…</a>\n</GlareHover>`,
  propsTable: propDocs<GlareHoverProps>()([
    { name: "color", type: "string", default: '"white"', description: "Sheen color." },
    { name: "opacity", type: "number", default: "0.4", description: "Sheen strength, 0-1." },
    { name: "width", type: "number", default: "30", description: "Light band width as a % of the element." },
    { name: "angle", type: "number", default: "25", description: "Band tilt in degrees." },
    { name: "duration", type: "number", default: "0.7", description: "Seconds per sweep." },
    { name: "disabled", type: "boolean", default: "false", description: "Turn the sweep off." },
  ]),
  a11y: [
    "The sheen is an aria-hidden layer that ignores pointer events, so the wrapped link or button keeps its own role, name and clicks.",
    "Keyboard focus (focus-visible) inside plays the same sweep, so keyboard users get the same feedback.",
  ],
  reducedMotion: "No sweep is played.",
  examples: [
    { title: "Product tiles", description: "Each tile catches the light as the pointer moves across the grid.", Demo: ProductDemo },
    { title: "Primary CTA", description: "A narrow, quick glint on the main button.", Demo: CtaDemo },
  ],
};
export default item;
