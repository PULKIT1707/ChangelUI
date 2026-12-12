import { RetroWindow, type RetroWindowProps } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { title: string; variant: NonNullable<RetroWindowProps["variant"]>; draggable: boolean; minimizable: boolean; maximizable: boolean; status: boolean };
const defaults: DemoProps = { title: "Notes.txt", variant: "classic", draggable: true, minimizable: true, maximizable: true, status: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "title", label: "Title", maxLength: 30 },
  { type: "select", prop: "variant", label: "Variant", options: ["classic", "platinum"] },
  { type: "boolean", prop: "draggable", label: "Draggable" },
  { type: "boolean", prop: "minimizable", label: "Minimize" },
  { type: "boolean", prop: "maximizable", label: "Maximize" },
  { type: "boolean", prop: "status", label: "Status bar" },
];
function NoteIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.4}>
      <path d="M3.5 1.5h6l3 3v10h-9z" />
      <path d="M5.5 7.5h5M5.5 10h5" />
    </svg>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const [key, setKey] = useState(0);
  return (
    <div className="relative h-80 w-full max-w-2xl overflow-hidden rounded-pui-xl border border-pui-border bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--pui-chart-2)_35%,transparent),transparent_60%),var(--pui-muted)] p-6">
      <RetroWindow
        key={key}
        title={props.title || "Untitled"}
        icon={<NoteIcon />}
        variant={props.variant}
        draggable={props.draggable}
        minimizable={props.minimizable}
        maximizable={props.maximizable}
        status={props.status ? <><span>Ln 3, Col 18</span><span className="ml-auto">UTF-8</span></> : undefined}
        onClose={() => setKey((k) => k + 1)}
        className="w-80"
      >
        <p className="m-0 font-mono text-sm leading-relaxed">
          Shopping list
          <br />- oat milk
          <br />- new glaze brushes
        </p>
      </RetroWindow>
    </div>
  );
}
function Mini() {
  return (
    <RetroWindow title="Hello" minimizable={false} closable={false} className="w-40 min-w-0">
      <p className="m-0 text-xs">Hi there!</p>
    </RetroWindow>
  );
}
function DialogDemo() {
  const [open, setOpen] = useState(true);
  return open ? (
    <RetroWindow title="Save changes?" variant="platinum" minimizable={false} onClose={() => setOpen(false)} className="w-80">
      <p className="m-0 text-sm">Do you want to save the changes you made to “Moodboard”?</p>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={() => setOpen(false)} className="h-8 cursor-pointer rounded-pui-sm border border-pui-foreground/60 bg-pui-background px-3 text-sm text-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
          Don’t save
        </button>
        <button type="button" onClick={() => setOpen(false)} className="h-8 cursor-pointer rounded-pui-sm border-2 border-pui-foreground bg-pui-background px-3 text-sm font-semibold text-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
          Save
        </button>
      </div>
    </RetroWindow>
  ) : (
    <button type="button" onClick={() => setOpen(true)} className="h-9 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-4 text-sm text-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
      Reopen dialog
    </button>
  );
}
function ProgressDemo() {
  return (
    <RetroWindow title="Copying files…" status="12 of 48 files" minimizable maximizable={false} closable={false} className="w-80">
      <p className="m-0 mb-2 text-sm">From Desktop to Backup</p>
      <div role="progressbar" aria-label="Copy progress" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} className="h-4 w-full bg-pui-muted p-0.5">
        <div className="h-full w-1/4 bg-[repeating-linear-gradient(90deg,var(--pui-primary)_0_8px,transparent_8px_10px)]" />
      </div>
    </RetroWindow>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ status, ...p }) =>
    `${toJsx<Record<string, unknown>>("RetroWindow", { ...p }, { title: "Untitled", variant: "classic", draggable: false, minimizable: true, maximizable: false }, undefined, controls as ControlSpec<Record<string, unknown>>[]).replace(/ ?\/>$/, status ? ' status="Ln 3, Col 18">' : ">")}\n  <p>Shopping list</p>\n</RetroWindow>`,
  propsTable: propDocs<RetroWindowProps>()([
    { name: "title", type: "ReactNode", default: '"Untitled"', description: "Title bar text; names the window." },
    { name: "icon", type: "ReactNode", description: "Small icon before the title." },
    { name: "variant", type: '"classic" | "platinum"', default: '"classic"', description: "Beveled 90s chrome or a striped title bar." },
    { name: "status", type: "ReactNode", description: "Status bar content under the body." },
    { name: "draggable", type: "boolean", default: "false", description: "Drag by the title bar; arrow keys move it when the title bar is focused (Shift for bigger steps)." },
    { name: "defaultPosition", type: "{ x: number; y: number }", default: "{ x: 0, y: 0 }", description: "Starting offset when draggable." },
    { name: "minimizable", type: "boolean", default: "true", description: "Minimize button that folds the body away." },
    { name: "maximizable", type: "boolean", default: "false", description: "Maximize button (and title bar double-click) that fills the positioned parent." },
    { name: "closable", type: "boolean", default: "true", description: "Show the close button." },
    { name: "onClose", type: "() => void", description: "Called by close; without it the window hides itself." },
    { name: "minimized", type: "boolean", description: "Controlled minimized state." },
    { name: "onMinimizedChange", type: "(minimized: boolean) => void", description: "Called when minimize or restore is pressed." },
  ]),
  a11y: [
    "A section named by its title. Window buttons are real buttons with labels; minimize reports aria-expanded and controls the body.",
    "The draggable title bar is focusable and moves with the arrow keys, so dragging never needs a pointer.",
  ],
  reducedMotion: "The window appears and moves without the pop-in or spring.",
  examples: [
    { title: "Save dialog", description: "Platinum chrome with the close button on the left.", Demo: DialogDemo },
    { title: "Progress window", description: "A status bar and no close button while busy.", Demo: ProgressDemo },
  ],
};
export default item;
