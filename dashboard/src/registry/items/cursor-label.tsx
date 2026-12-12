import { CursorLabel, type CursorLabelProps } from "changelui";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { label: string; hideCursor: boolean };
const defaults: DemoProps = { label: "View", hideCursor: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "label", label: "Label", maxLength: 16 },
  { type: "boolean", prop: "hideCursor", label: "Hide native cursor" },
];
const WORK = [
  { title: "Harbor rebrand", tag: "Identity" },
  { title: "Field notes app", tag: "Product" },
  { title: "Night market", tag: "Campaign" },
  { title: "Lagoon resort", tag: "Web" },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <CursorLabel label={props.label || "View"} hideCursor={props.hideCursor} className="w-full max-w-3xl">
      <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0">
        {WORK.map((w, i) => (
          <li key={w.title}>
            <a href="#/effects/cursor-label" className="group block rounded-pui-xl no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
              <img src={landscape(SCENES[(i * 2) % SCENES.length]!, i + 1, 480, 300)} alt="" className="block aspect-[16/10] w-full rounded-pui-xl object-cover" />
              <span className="mt-2 flex items-baseline justify-between text-sm">
                <span className="font-semibold text-pui-foreground">{w.title}</span>
                <span className="text-pui-muted-foreground">{w.tag}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </CursorLabel>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative">
      <img src={landscape(SCENES[1]!, 2, 320, 200)} alt="" className="block h-24 w-40 rounded-pui-lg object-cover" />
      <span className="absolute top-12 left-24 rounded-full bg-pui-foreground px-3 py-1 text-xs font-semibold text-pui-background shadow-pui-lg">View</span>
    </div>
  );
}
/** Different actions per child: play a video, drag a slider, open a link. */
function MixedDemo() {
  return (
    <CursorLabel label={null} hideCursor className="grid w-full max-w-2xl grid-cols-3 gap-3">
      <button type="button" data-cursor-label="Play" aria-label="Play showreel" className="aspect-video rounded-pui-lg border-0 bg-cover p-0" style={{ backgroundImage: `url("${landscape(SCENES[3]!, 4, 320, 180)}")` }} />
      <div data-cursor-label="Drag" className="flex aspect-video items-center justify-center rounded-pui-lg bg-pui-muted text-sm text-pui-muted-foreground">
        Gallery strip
      </div>
      <a href="#/effects/cursor-label" data-cursor-label="Open ↗" className="flex aspect-video items-center justify-center rounded-pui-lg border border-pui-border text-sm font-medium text-pui-foreground no-underline">
        Case study
      </a>
    </CursorLabel>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<CursorLabel${props.label !== "View" ? ` label="${props.label}"` : ""}${props.hideCursor ? " hideCursor" : ""}>\n  <a href="/work/harbor">…</a>\n  <button data-cursor-label="Play" aria-label="Play showreel">…</button>\n</CursorLabel>`,
  propsTable: propDocs<CursorLabelProps>()([
    { name: "label", type: "string | null", default: '"View"', description: "Label anywhere in the region; null shows one only over marked children." },
    { name: "hideCursor", type: "boolean", default: "false", description: "Hide the native cursor and center the pill on the pointer while it shows." },
    { name: "labelClassName", type: "string", description: "Extra classes for the label pill." },
  ]),
  a11y: [
    "The pill is decorative and aria-hidden, so every child keeps its own accessible name.",
    "Only mouse and pen pointers show it; touch and keyboard users see the page unchanged.",
  ],
  reducedMotion: "The pill sits on the pointer with no spring lag and fades without scaling.",
  examples: [{ title: "Per-child actions", description: "Play, Drag and Open labels from data-cursor-label.", Demo: MixedDemo }],
};
export default item;
