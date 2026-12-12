import { MagnetLines, type MagnetLinesProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  rows: number;
  columns: number;
  color: string;
  length: number;
  thickness: number;
  angle: number;
  opacity: number;
  mask: NonNullable<MagnetLinesProps["mask"]>;
};
const defaults: DemoProps = { rows: 9, columns: 14, color: "muted-foreground", length: 0.55, thickness: 0.08, angle: -30, opacity: 0.5, mask: "radial" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "rows", label: "Rows", min: 3, max: 24, step: 1 },
  { type: "number", prop: "columns", label: "Columns", min: 3, max: 36, step: 1 },
  { type: "select", prop: "color", label: "Color", options: ["muted-foreground", "primary", "chart-2", "foreground"] },
  { type: "number", prop: "length", label: "Length", min: 0.2, max: 1, step: 0.05 },
  { type: "number", prop: "thickness", label: "Thickness", min: 0.02, max: 0.3, step: 0.01 },
  { type: "number", prop: "angle", label: "Resting angle (°)", min: -180, max: 180, step: 5 },
  { type: "number", prop: "opacity", label: "Strength", min: 0.1, max: 1, step: 0.05 },
  { type: "select", prop: "mask", label: "Mask", options: ["none", "radial", "fade-x", "fade-y", "fade-bottom"] },
];

function Preview({ props }: { props: DemoProps }) {
  const { color, ...rest } = props;
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background text-center">
      <MagnetLines {...rest} color={`var(--pui-${color})`} />
      <h3 className="relative m-0 text-3xl font-semibold tracking-tight text-pui-foreground">Pull your data together</h3>
      <p className="relative m-0 max-w-sm text-sm text-pui-muted-foreground">Every line turns toward your pointer.</p>
    </div>
  );
}

function Mini() {
  return (
    <div className="relative isolate h-20 w-36 overflow-hidden rounded-pui-lg">
      <MagnetLines rows={5} columns={9} mask="none" />
    </div>
  );
}

/** Sign-in panel with dense, brand-colored filings behind the form. */
function SignInDemo() {
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl items-center justify-center overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
      <MagnetLines rows={14} columns={26} color="var(--pui-primary)" opacity={0.35} thickness={0.12} mask="fade-y" />
      <form onSubmit={(e) => e.preventDefault()} className="relative flex w-72 flex-col gap-3 rounded-pui-lg border border-pui-border bg-pui-background/90 p-5 shadow-sm">
        <h3 className="m-0 text-base font-semibold text-pui-foreground">Welcome back</h3>
        <label className="flex flex-col gap-1 text-sm text-pui-foreground">
          Email
          <input type="email" autoComplete="email" placeholder="you@example.com" className="rounded-pui-md border border-pui-input bg-pui-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-pui-ring" />
        </label>
        <button type="submit" className="rounded-pui-md bg-pui-primary px-3 py-2 text-sm font-semibold text-pui-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-pui-ring focus-visible:ring-offset-2">
          Continue
        </button>
      </form>
    </div>
  );
}

/** Empty state with a sparse grid that keeps the area feeling alive. */
function EmptyDemo() {
  return (
    <div className="relative isolate flex h-56 w-full max-w-xl flex-col items-center justify-center gap-2 overflow-hidden rounded-pui-xl border border-dashed border-pui-border bg-pui-background text-center">
      <MagnetLines rows={6} columns={12} length={0.4} opacity={0.4} />
      <p className="relative m-0 text-sm font-semibold text-pui-foreground">No integrations yet</p>
      <p className="relative m-0 text-xs text-pui-muted-foreground">Connect a source to start syncing.</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<div className="relative isolate overflow-hidden">\n  <MagnetLines${p.rows !== 9 ? ` rows={${p.rows}}` : ""}${p.columns !== 14 ? ` columns={${p.columns}}` : ""}${p.color !== "muted-foreground" ? ` color="var(--pui-${p.color})"` : ""}${p.length !== 0.55 ? ` length={${p.length}}` : ""}${p.thickness !== 0.08 ? ` thickness={${p.thickness}}` : ""}${p.angle !== -30 ? ` angle={${p.angle}}` : ""}${p.opacity !== 0.5 ? ` opacity={${p.opacity}}` : ""}${p.mask !== "radial" ? ` mask="${p.mask}"` : ""} />\n  …\n</div>`,
  propsTable: propDocs<MagnetLinesProps>()([
    { name: "rows", type: "number", default: "9", description: "Rows of lines." },
    { name: "columns", type: "number", default: "14", description: "Columns of lines." },
    { name: "color", type: "string", default: '"var(--pui-muted-foreground)"', description: "Line color." },
    { name: "length", type: "number", default: "0.55", description: "Line length as a share of a cell." },
    { name: "thickness", type: "number", default: "0.08", description: "Line thickness as a share of a cell." },
    { name: "angle", type: "number", default: "-30", description: "Resting angle before the pointer arrives and under reduced motion." },
    { name: "opacity", type: "number", default: "0.5", description: "Line strength, 0-1." },
    { name: "mask", type: "PatternMask", default: '"radial"', description: "Edge mask." },
  ]),
  a11y: ["Decorative and aria-hidden; the layer ignores pointer events, so content on top stays clickable."],
  reducedMotion: "Lines stay at the resting angle.",
  examples: [
    { title: "Sign-in backdrop", description: "Dense, brand-colored filings behind a form.", Demo: SignInDemo },
    { title: "Empty state", description: "A sparse grid that keeps an empty panel feeling alive.", Demo: EmptyDemo },
  ],
};
export default item;
