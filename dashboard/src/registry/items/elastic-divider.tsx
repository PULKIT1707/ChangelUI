import { ElasticDivider, type ElasticDividerProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { height: number; strength: number; strokeWidth: number; wobble: number };
const defaults: DemoProps = { height: 64, strength: 0.8, strokeWidth: 1, wobble: 0.6 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "height", label: "Hit area (px)", min: 24, max: 160, step: 8 },
  { type: "number", prop: "strength", label: "Strength", min: 0, max: 1, step: 0.1 },
  { type: "number", prop: "strokeWidth", label: "Line (px)", min: 0.5, max: 4, step: 0.5 },
  { type: "number", prop: "wobble", label: "Wobble", min: 0, max: 1, step: 0.1 },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <h3 className="m-0 text-lg font-semibold text-pui-foreground">Our story</h3>
      <p className="m-0 text-sm text-pui-muted-foreground">A small studio that builds tools for people who make things.</p>
      <ElasticDivider {...props} />
      <h3 className="m-0 text-lg font-semibold text-pui-foreground">What we believe</h3>
      <p className="m-0 text-sm text-pui-muted-foreground">Software should feel as good as a well-made pencil.</p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="w-40">
      <ElasticDivider height={32} />
    </div>
  );
}
/** A thicker brand-colored string between pricing and FAQ. */
function BrandDemo() {
  return (
    <div className="w-full max-w-2xl">
      <ElasticDivider height={96} strokeWidth={3} wobble={0.9} className="text-pui-primary" />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ElasticDivider${props.height !== 64 ? ` height={${props.height}}` : ""}${props.strength !== 0.8 ? ` strength={${props.strength}}` : ""}${props.strokeWidth !== 1 ? ` strokeWidth={${props.strokeWidth}}` : ""}${props.wobble !== 0.6 ? ` wobble={${props.wobble}}` : ""} />`,
  propsTable: propDocs<ElasticDividerProps>()([
    { name: "height", type: "number", default: "64", description: "Height of the hit area in px; the line sits in the middle." },
    { name: "strength", type: "number", default: "0.8", description: "How far the line follows the pointer, 0 to 1." },
    { name: "strokeWidth", type: "number", default: "1", description: "Line width in px. The color is the text color (text-pui-border by default)." },
    { name: "wobble", type: "number", default: "0.6", description: "Wobble after release, 0 to 1." },
  ]),
  a11y: ["A horizontal separator to assistive tech; the drawing is aria-hidden and needs no interaction."],
  reducedMotion: "The line stays straight.",
  examples: [{ title: "Brand string", description: "Thicker primary line with extra wobble.", Demo: BrandDemo }],
};
export default item;
