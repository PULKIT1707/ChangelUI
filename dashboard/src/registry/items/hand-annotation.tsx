import { HandAnnotation, type HandAnnotationProps, type HandAnnotationType } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { type: HandAnnotationType; strokeWidth: number; padding: number; passes: number; seed: number; duration: number };
const defaults: DemoProps = { type: "circle", strokeWidth: 2, padding: 6, passes: 2, seed: 1, duration: 0.7 };
const TYPES: HandAnnotationType[] = ["underline", "circle", "box", "highlight", "strike", "cross", "bracket"];
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "type", label: "Type", options: TYPES },
  { type: "number", prop: "strokeWidth", label: "Stroke (px)", min: 1, max: 6, step: 0.5 },
  { type: "number", prop: "padding", label: "Padding (px)", min: 0, max: 16, step: 1 },
  { type: "number", prop: "passes", label: "Passes", min: 1, max: 3, step: 1 },
  { type: "number", prop: "seed", label: "Seed", min: 1, max: 50, step: 1 },
  { type: "number", prop: "duration", label: "Duration (s)", min: 0.2, max: 2, step: 0.1 },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <p key={`${props.type}-${props.seed}-${props.passes}`} className="m-0 max-w-xl text-center text-3xl font-semibold leading-snug text-pui-foreground">
      Ship the feature your users <HandAnnotation {...props}>actually asked for</HandAnnotation>, not the one in the deck.
    </p>
  );
}
function Mini() {
  return (
    <span className="text-lg font-semibold text-pui-foreground">
      <HandAnnotation type="circle" trigger="mount" padding={6}>
        Note
      </HandAnnotation>
    </span>
  );
}
function AllTypes() {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-x-10 gap-y-6 p-0 text-lg text-pui-foreground sm:grid-cols-4">
      {TYPES.map((t, i) => (
        <li key={t}>
          <HandAnnotation type={t} delay={i * 0.15} seed={i + 3}>
            {t}
          </HandAnnotation>
        </li>
      ))}
    </ul>
  );
}
function ReviewDemo() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex max-w-lg flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-foreground">
      <p className="m-0 leading-relaxed">
        Pricing is <HandAnnotation type="strike" show={on} color="var(--pui-danger)">$49</HandAnnotation>{" "}
        <HandAnnotation type="highlight" show={on} delay={0.4}>$29 per month</HandAnnotation> for the first year, and you can{" "}
        <HandAnnotation type="underline" show={on} delay={0.8} color="var(--pui-success)">cancel any time</HandAnnotation>.
      </p>
      <button
        type="button"
        aria-pressed={on}
        onClick={() => setOn((v) => !v)}
        className="h-8 w-fit cursor-pointer rounded-pui-md border border-pui-border bg-pui-background px-3 text-sm font-medium text-pui-foreground hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
      >
        {on ? "Hide notes" : "Show notes"}
      </button>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    toJsx<Record<string, unknown>>("HandAnnotation", { ...props }, { type: "underline", strokeWidth: 2, padding: 4, passes: 2, seed: 1, duration: 0.7 }, "actually asked for", controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<HandAnnotationProps>()([
    { name: "type", type: '"underline" | "circle" | "box" | "highlight" | "strike" | "cross" | "bracket"', default: '"underline"', description: "The mark to draw." },
    { name: "color", type: "string", default: "primary (warning for highlight)", description: "Stroke or fill color." },
    { name: "strokeWidth", type: "number", default: "2", description: "Stroke width in px (stays the same however wide the text is)." },
    { name: "padding", type: "number", default: "4", description: "Space between the text and the mark in px." },
    { name: "passes", type: "number", default: "2", description: "Strokes per mark (1 to 3); more looks more hand-drawn." },
    { name: "seed", type: "number", default: "1", description: "Wobble seed, so a mark looks the same on every render." },
    { name: "duration", type: "number", default: "0.7", description: "Seconds to draw the mark." },
    { name: "show", type: "boolean", default: "true", description: "Set false to hide the mark; it draws again when set back." },
    { name: "delay", type: "number", default: "0", description: "Seconds before drawing; chain several marks with it." },
    { name: "trigger", type: '"mount" | "inView"', default: '"inView"', description: "When the drawing starts." },
  ]),
  a11y: ["The mark is an aria-hidden svg; the text stays real, selectable text.", "A mark is emphasis only. If it carries meaning (a price change), say it in the text too."],
  reducedMotion: "The mark appears fully drawn at once.",
  examples: [
    { title: "Every mark", description: "Chained with delay.", Demo: AllTypes },
    { title: "Price note", description: "Strike, highlight and underline toggled with show.", Demo: ReviewDemo },
  ],
};
export default item;
