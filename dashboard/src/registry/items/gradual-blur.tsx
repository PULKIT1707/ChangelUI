import { GradualBlur, type GradualBlurProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  position: NonNullable<GradualBlurProps["position"]>;
  size: string;
  strength: number;
  layers: number;
  curve: NonNullable<GradualBlurProps["curve"]>;
  tint: boolean;
};
const defaults: DemoProps = { position: "bottom", size: "6rem", strength: 12, layers: 6, curve: "exponential", tint: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "position", label: "Edge", options: ["bottom", "top", "left", "right"] },
  { type: "text", prop: "size", label: "Size", maxLength: 12 },
  { type: "number", prop: "strength", label: "Strength", min: 1, max: 64, step: 1 },
  { type: "number", prop: "layers", label: "Layers", min: 2, max: 12, step: 1 },
  { type: "select", prop: "curve", label: "Curve", options: ["exponential", "linear"] },
  { type: "boolean", prop: "tint", label: "Tint" },
];
const ARTICLES = [
  ["Designing calm dashboards", "How to cut noise without hiding the numbers that matter."],
  ["Notes on motion budgets", "A practical way to decide what moves and what stays still."],
  ["Shipping a theme system", "Tokens, fallbacks and the parts we would build differently."],
  ["Forms people finish", "Field order, inline help and errors that point at the fix."],
  ["Empty states that teach", "Turning a blank page into the first step of onboarding."],
  ["The case for fewer modals", "Inline confirmation patterns that keep people in context."],
  ["Readable data tables", "Density, alignment and when to drop the gridlines."],
];
function Feed() {
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-4">
      {ARTICLES.map(([title, body], i) => (
        <li key={title} className="flex gap-3 rounded-pui-lg border border-pui-border bg-pui-surface p-3">
          <span
            aria-hidden="true"
            className="size-12 shrink-0 rounded-pui-md"
            style={{ background: `linear-gradient(135deg, var(--pui-chart-${(i % 5) + 1}), var(--pui-chart-${((i + 2) % 5) + 1}))` }}
          />
          <span className="flex flex-col">
            <span className="text-sm font-semibold text-pui-foreground">{title}</span>
            <span className="text-xs text-pui-muted-foreground">{body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative h-80 w-full max-w-md overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
      <div className="h-full overflow-y-auto" tabIndex={0} role="region" aria-label="Articles">
        <Feed />
      </div>
      <GradualBlur {...props} />
    </div>
  );
}
function HeaderDemo() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
      <div className="h-full overflow-y-auto pt-14" tabIndex={0} role="region" aria-label="Changelog">
        <Feed />
      </div>
      <GradualBlur position="top" size="5rem" strength={10} tint />
      <p className="absolute inset-x-0 top-0 z-20 m-0 px-4 py-3 text-sm font-semibold text-pui-foreground">Reading list</p>
    </div>
  );
}
function GalleryDemo() {
  return (
    <div className="relative h-56 w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
      <div className="flex h-full gap-3 overflow-x-auto p-4" tabIndex={0} role="region" aria-label="Swatches">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className="h-full w-32 shrink-0 rounded-pui-lg"
            style={{ background: `linear-gradient(160deg, var(--pui-chart-${(i % 5) + 1}), var(--pui-primary))` }}
          />
        ))}
      </div>
      <GradualBlur position="right" size="6rem" strength={16} />
    </div>
  );
}
function Mini() {
  return (
    <div className="relative h-24 w-56 overflow-hidden rounded-pui-lg bg-pui-background">
      <div className="grid grid-cols-4 gap-1 p-2">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="h-6 rounded-pui-sm" style={{ background: `var(--pui-chart-${(i % 5) + 1})` }} />
        ))}
      </div>
      <GradualBlur size="3rem" strength={8} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    toJsx<Record<string, unknown>>(
      "GradualBlur",
      { ...props },
      { ...defaults },
      undefined,
      controls as ControlSpec<Record<string, unknown>>[],
    ),
  propsTable: propDocs<GradualBlurProps>()([
    { name: "position", type: '"top" | "bottom" | "left" | "right"', default: '"bottom"', description: "Edge the blur grows toward." },
    { name: "size", type: "string", default: '"6rem"', description: "Depth of the blurred band (any CSS length)." },
    { name: "strength", type: "number", default: "12", description: "Blur in px at the very edge (1..64)." },
    { name: "layers", type: "number", default: "6", description: "Stacked layers (2..12); more is smoother." },
    { name: "curve", type: '"linear" | "exponential"', default: '"exponential"', description: "How the blur ramps up across the band." },
    { name: "tint", type: "boolean", default: "false", description: "Also fade toward the background color." },
    { name: "strategy", type: '"absolute" | "fixed"', default: '"absolute"', description: "Cover the positioned parent or pin to the viewport." },
  ]),
  a11y: ["Decorative and aria-hidden, with pointer-events: none, so content under it stays clickable and scrollable."],
  reducedMotion: "Nothing animates; the blur is static.",
  examples: [
    { title: "Sticky header", description: "Top edge blur with a tint so the title stays legible.", Demo: HeaderDemo },
    { title: "Horizontal gallery", description: "Right edge blur hints there is more to scroll.", Demo: GalleryDemo },
  ],
};
export default item;
