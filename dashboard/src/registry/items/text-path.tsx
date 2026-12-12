import { TextPath, type TextPathProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { text: string; shape: string; animate: string; align: string; speed: number; fontSize: number; showPath: boolean };
const defaults: DemoProps = {
  text: "Fresh roasts every Friday",
  shape: "wave",
  animate: "flow",
  align: "center",
  speed: 10,
  fontSize: 30,
  showPath: true,
};
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 48 },
  { type: "select", prop: "shape", label: "Shape", options: ["wave", "arc", "circle", "swoosh"] },
  { type: "select", prop: "animate", label: "Animate", options: ["none", "flow", "scroll"] },
  { type: "select", prop: "align", label: "Align (still)", options: ["start", "center", "end"] },
  { type: "number", prop: "speed", label: "Speed (s)", min: 3, max: 30, step: 1 },
  { type: "number", prop: "fontSize", label: "Font size", min: 14, max: 48, step: 2 },
  { type: "boolean", prop: "showPath", label: "Show path" },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-2">
      <TextPath
        key={`${props.shape}-${props.animate}`}
        shape={props.shape as TextPathProps["shape"]}
        animate={props.animate as TextPathProps["animate"]}
        align={props.align as TextPathProps["align"]}
        speed={props.speed}
        fontSize={props.fontSize}
        showPath={props.showPath}
        className={props.shape === "circle" ? "max-w-xs text-pui-primary" : "text-pui-primary"}
      >
        {props.text || "Text on a path"}
      </TextPath>
      {props.animate === "scroll" ? <p className="m-0 text-xs text-pui-muted-foreground">Scroll the page to move the text along the path.</p> : null}
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="w-44">
      <TextPath shape="wave" fontSize={44} className="text-pui-primary">
        along the curve
      </TextPath>
    </div>
  );
}

/** Callout that follows a hand-drawn arrow toward a product shot. */
function CalloutDemo() {
  return (
    <div className="relative grid grid-cols-[1fr_auto] items-end gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-6">
      <TextPath
        path="M 10 150 C 120 40, 260 30, 380 110"
        viewBox="0 0 400 170"
        align="start"
        fontSize={22}
        showPath
        className="text-pui-foreground"
      >
        New: a quieter grinder, 40% less noise →
      </TextPath>
      <div className="flex size-28 items-center justify-center rounded-pui-lg bg-pui-muted text-4xl" aria-hidden="true">
        ☕
      </div>
    </div>
  );
}

/** Rotating seal for a sale badge, flowing around a circle. */
function SealDemo() {
  return (
    <div className="flex items-center justify-center gap-8 rounded-pui-xl border border-pui-border bg-pui-background p-6">
      <div className="relative w-44">
        <TextPath shape="circle" animate="flow" speed={14} fontSize={24} separator=" ✦ " className="text-pui-foreground">
          Summer sale · up to 40% off
        </TextPath>
        <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-pui-primary" aria-hidden="true">
          40%
        </span>
      </div>
      <p className="m-0 max-w-48 text-sm text-pui-muted-foreground">The seal keeps turning while visible and stops in background tabs.</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<TextPath${props.shape !== "wave" ? ` shape="${props.shape}"` : ""}${props.animate !== "none" ? ` animate="${props.animate}"` : ""}${props.align !== "center" ? ` align="${props.align}"` : ""}${props.showPath ? " showPath" : ""}>\n  ${props.text || "Text on a path"}\n</TextPath>`,
  propsTable: propDocs<TextPathProps>()([
    { name: "children", type: "string", required: true, description: "The text set along the path." },
    { name: "shape", type: '"wave" | "arc" | "circle" | "swoosh"', default: '"wave"', description: "Preset path; ignored when path is set." },
    { name: "path", type: "string", description: "Custom SVG path data; pair it with viewBox." },
    { name: "viewBox", type: "string", default: '"0 0 600 200"', description: "viewBox for a custom path." },
    { name: "animate", type: '"none" | "flow" | "scroll"', default: '"none"', description: "Still, a marquee along the path, or tied to scroll." },
    { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "Where still text sits on the path." },
    { name: "speed", type: "number", default: "10", description: "Seconds for one phrase to flow past." },
    { name: "separator", type: "string", default: '" · "', description: "Text between repeats when flowing." },
    { name: "fontSize", type: "number", default: "28", description: "Font size in viewBox units." },
    { name: "showPath", type: "boolean", default: "false", description: "Dashed guide that draws itself in on view." },
    { name: "container", type: "RefObject<HTMLElement | null>", description: "Scroll box for animate=\"scroll\"." },
  ]),
  a11y: [
    "The text is in the DOM once as visually hidden text; the SVG copy and its repeats are aria-hidden.",
    "Flowing text pauses in background tabs and while off screen.",
  ],
  reducedMotion: "Flow and scroll modes render still text at the chosen alignment.",
  examples: [
    { title: "Callout", description: "A custom path aimed at a product shot.", Demo: CalloutDemo },
    { title: "Seal", description: "A sale seal flowing around a circle.", Demo: SealDemo },
  ],
};

export default item;
