import { CommentPins, type CommentPin, type CommentPinsProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { showResolved: boolean; currentUser: string };
const defaults: DemoProps = { showResolved: false, currentUser: "Sam Rivera" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "showResolved", label: "Show resolved" },
  { type: "text", prop: "currentUser", label: "Current user", maxLength: 30 },
];
const PINS: CommentPin[] = [
  { id: "a", x: 0.18, y: 0.24, author: "Maya Chen", time: "2h", text: "Can the headline be one line on mobile?" },
  { id: "b", x: 0.72, y: 0.56, author: "Jonas Weber", time: "40m", text: "This button needs more contrast in dark mode." },
  { id: "c", x: 0.42, y: 0.8, author: "Maya Chen", time: "1d", text: "Copy approved.", resolved: true },
];
function Mockup() {
  return (
    <div className="flex h-72 w-[min(36rem,85vw)] flex-col gap-4 rounded-pui-lg border border-pui-border bg-pui-background p-6">
      <div className="flex items-center gap-2">
        <span className="size-6 rounded-pui-md bg-pui-primary" />
        <span className="h-2.5 w-20 rounded-pui-full bg-pui-muted" />
        <span className="ml-auto h-2.5 w-12 rounded-pui-full bg-pui-muted" />
        <span className="h-2.5 w-12 rounded-pui-full bg-pui-muted" />
      </div>
      <p className="m-0 mt-4 text-2xl font-bold tracking-tight text-pui-foreground">Plan your week in minutes</p>
      <p className="m-0 max-w-sm text-sm text-pui-muted-foreground">A calm calendar that finds focus time for you and keeps meetings short.</p>
      <div className="mt-auto flex gap-2">
        <span className="inline-flex h-9 items-center rounded-pui-md bg-pui-foreground px-4 text-sm font-semibold text-pui-background">Start free</span>
        <span className="inline-flex h-9 items-center rounded-pui-md border border-pui-border px-4 text-sm font-medium text-pui-foreground">See a demo</span>
      </div>
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const [adding, setAdding] = useState(false);
  const [pins, setPins] = useState<CommentPin[]>(PINS);
  const open = pins.filter((p) => !p.resolved).length;
  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="flex w-full items-center justify-between gap-3">
        <span className="text-sm text-pui-muted-foreground tabular-nums">
          {open} open · {pins.length - open} resolved
        </span>
        <button
          type="button"
          aria-pressed={adding}
          onClick={() => setAdding((v) => !v)}
          className="h-8 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-3 text-sm font-medium text-pui-foreground hover:bg-pui-muted aria-pressed:border-pui-primary aria-pressed:bg-pui-primary aria-pressed:text-pui-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
        >
          {adding ? "Click the canvas…" : "Add comment"}
        </button>
      </div>
      <CommentPins pins={pins} onPinsChange={setPins} adding={adding} onAddingChange={setAdding} showResolved={props.showResolved} currentUser={props.currentUser || "You"} label="Landing page mockup">
        <Mockup />
      </CommentPins>
    </div>
  );
}
function Mini() {
  return (
    <CommentPins defaultPins={[{ id: "m", x: 0.6, y: 0.5, author: "Maya Chen", text: "Nice" }]}>
      <div className="h-20 w-36 rounded-pui-md bg-pui-muted" />
    </CommentPins>
  );
}
function ChartDemo() {
  return (
    <CommentPins defaultPins={[{ id: "q", x: 0.8, y: 0.3, author: "Ana Lima", time: "5m", text: "Why the spike in week 9?" }]} label="Revenue chart">
      <svg viewBox="0 0 400 160" className="block h-40 w-[min(26rem,80vw)] rounded-pui-lg border border-pui-border bg-pui-background" aria-hidden="true">
        <path d="M10 130 L70 110 L130 118 L190 90 L250 96 L310 40 L390 70" fill="none" stroke="var(--pui-chart-1)" strokeWidth={3} strokeLinejoin="round" />
      </svg>
    </CommentPins>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: () =>
    `const [pins, setPins] = useState<CommentPin[]>([]);\nconst [adding, setAdding] = useState(false);\n\n<CommentPins pins={pins} onPinsChange={setPins} adding={adding} onAddingChange={setAdding} currentUser="Sam Rivera">\n  <img src="/mockup.png" alt="Landing page mockup" />\n</CommentPins>`,
  propsTable: propDocs<CommentPinsProps>()([
    { name: "children", type: "ReactNode", description: "The canvas: an image, a mockup, a chart." },
    { name: "pins", type: "readonly CommentPin[]", description: "Pins (controlled): { id, x, y (0..1), author, text, time?, resolved? }." },
    { name: "defaultPins", type: "readonly CommentPin[]", description: "Initial pins when uncontrolled." },
    { name: "onPinsChange", type: "(pins: CommentPin[]) => void", description: "Fires on add, resolve, reopen and delete." },
    { name: "adding", type: "boolean", description: "Drop mode (controlled): a click on the canvas places a pin." },
    { name: "onAddingChange", type: "(adding: boolean) => void", description: "Drop mode ends after posting or on Escape." },
    { name: "currentUser", type: "string", default: '"You"', description: "Author of new comments." },
    { name: "showResolved", type: "boolean", default: "false", description: "Show resolved pins, faded with a check." },
    { name: "label", type: "string", default: '"Commentable canvas"', description: "Accessible name of the canvas." },
  ]),
  a11y: [
    "Pins are buttons named with number, author, state and text; aria-expanded tracks the thread card.",
    "The card is a labelled dialog: focus moves to Resolve, Escape closes it and returns focus to the pin.",
    "In drop mode the canvas is focusable and Enter places a pin at its center; Enter posts, Shift+Enter adds a line, Escape cancels.",
    "Adding, resolving and deleting are announced in a polite status region.",
  ],
  reducedMotion: "Pins appear in place without the drop bounce; cards open without sliding.",
  examples: [{ title: "On a chart", description: "Uncontrolled, with defaultPins.", Demo: ChartDemo }],
};
export default item;
