import { SelectionFrame, type SelectionFrameProps, type SelectionFrameSize } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { name: string; resizable: boolean; lockAspect: boolean; showSize: boolean; defaultSelected: boolean };
const defaults: DemoProps = { name: "Hero image", resizable: true, lockAspect: true, showSize: true, defaultSelected: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "name", label: "Layer name", maxLength: 30 },
  { type: "boolean", prop: "resizable", label: "Resizable" },
  { type: "boolean", prop: "lockAspect", label: "Lock aspect" },
  { type: "boolean", prop: "showSize", label: "Size badge" },
  { type: "boolean", prop: "defaultSelected", label: "Start selected" },
];
function Art() {
  return (
    <div
      className="size-full min-h-[inherit] rounded-pui-md"
      style={{ background: "linear-gradient(135deg, var(--pui-chart-1), var(--pui-chart-3) 55%, var(--pui-chart-5))" }}
    />
  );
}
function Preview({ props }: { props: DemoProps }) {
  const [size, setSize] = useState<SelectionFrameSize | null>(null);
  return (
    <div className="flex flex-col items-center gap-6 py-6">
      <SelectionFrame
        key={String(props.defaultSelected)}
        name={props.name || "Frame"}
        resizable={props.resizable}
        lockAspect={props.lockAspect}
        showSize={props.showSize}
        defaultSelected={props.defaultSelected}
        onResize={setSize}
        minWidth={80}
        minHeight={50}
        style={{ width: 320, height: 200 }}
      >
        <Art />
      </SelectionFrame>
      <p className="m-0 text-sm text-pui-muted-foreground">
        {size ? `onResize → ${size.width} × ${size.height}` : "Click to select · drag a corner or focus it and use arrow keys (Shift for 10 px)"}
      </p>
    </div>
  );
}
function Mini() {
  return (
    <SelectionFrame name="Frame" defaultSelected style={{ width: 120, height: 64 }}>
      <Art />
    </SelectionFrame>
  );
}
function EditorDemo() {
  return (
    <div className="flex max-w-xl flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-6 text-pui-foreground">
      <p className="m-0 leading-relaxed">Click the image to select it, as in a rich-text editor. Resize from a corner; it keeps its shape unless you hold Shift.</p>
      <SelectionFrame name="photo.jpg" resizable lockAspect minWidth={120} style={{ width: 280, height: 160 }} className="self-start">
        <Art />
      </SelectionFrame>
      <p className="m-0 leading-relaxed text-pui-muted-foreground">Press Escape or click outside to clear the selection.</p>
    </div>
  );
}
function LayersDemo() {
  const [sel, setSel] = useState<string | null>("Button");
  return (
    <div className="flex flex-wrap items-center gap-8 p-6">
      {["Avatar", "Button", "Badge"].map((n) => (
        <SelectionFrame key={n} name={n} selected={sel === n} onSelectedChange={(v) => setSel(v ? n : sel === n ? null : sel)}>
          {n === "Avatar" ? (
            <span className="block size-12 rounded-pui-full bg-pui-primary" />
          ) : n === "Button" ? (
            <span className="inline-flex h-9 items-center rounded-pui-md bg-pui-foreground px-4 text-sm font-semibold text-pui-background">Continue</span>
          ) : (
            <span className="inline-flex h-6 items-center rounded-pui-full bg-pui-muted px-2.5 text-xs font-semibold text-pui-foreground">New</span>
          )}
        </SelectionFrame>
      ))}
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<SelectionFrame name="${p.name || "Frame"}"${p.resizable ? " resizable" : ""}${p.lockAspect ? " lockAspect" : ""}${p.showSize ? "" : " showSize={false}"} onResize={(s) => save(s)}>\n  <img src="/hero.jpg" alt="Team at work" />\n</SelectionFrame>`,
  propsTable: propDocs<SelectionFrameProps>()([
    { name: "children", type: "ReactNode", description: "The element to frame." },
    { name: "name", type: "string", default: '"Frame"', description: "Layer name on the tag above the frame." },
    { name: "selected", type: "boolean", description: "Selected (controlled)." },
    { name: "defaultSelected", type: "boolean", default: "false", description: "Initial selection when uncontrolled." },
    { name: "onSelectedChange", type: "(selected: boolean) => void", description: "Fires on click, Enter, Escape or a click outside." },
    { name: "resizable", type: "boolean", default: "false", description: "Corner handles resize by pointer or arrow keys." },
    { name: "lockAspect", type: "boolean", default: "false", description: "Keep the aspect ratio while resizing (Shift toggles it)." },
    { name: "minWidth", type: "number", default: "48", description: "Smallest width in px." },
    { name: "minHeight", type: "number", default: "48", description: "Smallest height in px." },
    { name: "onResize", type: "(size: { width; height }) => void", description: "Fires while resizing." },
    { name: "showSize", type: "boolean", default: "true", description: "W × H badge under the frame." },
    { name: "color", type: "string", default: "primary token", description: "Frame color." },
  ]),
  a11y: [
    "The frame is a focusable group named with the layer name and \", selected\"; Enter or Space toggles the selection and Escape clears it.",
    "Resize handles are buttons with names like \"Resize Hero image from the bottom right corner\"; arrow keys resize by 1 px, Shift by 10 px.",
  ],
  reducedMotion: "The frame appears and disappears without the scale-in.",
  examples: [
    { title: "Image in an editor", description: "Aspect-locked resize with a minimum width.", Demo: EditorDemo },
    { title: "Layers", description: "Controlled: one selection across several frames.", Demo: LayersDemo },
  ],
};
export default item;
