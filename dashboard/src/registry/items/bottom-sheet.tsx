import { BottomSheet, Button, type BottomSheetProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { snaps: "peek-half-full" | "half-full" | "single"; defaultSnapIndex: number; dismissible: boolean };
const defaults: DemoProps = { snaps: "peek-half-full", defaultSnapIndex: 0, dismissible: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "snaps", label: "Snap points", options: ["peek-half-full", "half-full", "single"] },
  { type: "number", prop: "defaultSnapIndex", label: "Opens at index", min: 0, max: 2, step: 1 },
  { type: "boolean", prop: "dismissible", label: "Dismissible" },
];
const SNAPS: Record<DemoProps["snaps"], number[]> = {
  "peek-half-full": [0.35, 0.65, 0.92],
  "half-full": [0.5, 0.92],
  single: [0.6],
};

const FILTERS = ["Free cancellation", "Breakfast included", "Pool", "Pet friendly", "Parking", "Gym", "Airport shuttle", "Kitchen", "Workspace", "Sea view"];

function FilterBody() {
  const [picked, setPicked] = useState<string[]>(["Pool"]);
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 text-sm font-medium text-pui-surface-foreground">Amenities</legend>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const on = picked.includes(f);
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => setPicked((p) => (on ? p.filter((x) => x !== f) : [...p, f]))}
              className={
                "rounded-pui-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-pui-ring " +
                (on ? "border-pui-primary bg-pui-primary/12 text-pui-primary-text" : "border-pui-border text-pui-surface-foreground hover:bg-pui-muted")
              }
            >
              {f}
            </button>
          );
        })}
      </div>
      <p className="mb-0 mt-5 text-sm leading-relaxed text-pui-muted-foreground">
        Drag the grabber, flick it, or focus it and use the arrow keys. A tap steps up one height. Flick down from the lowest point to close.
      </p>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="mt-3 h-14 rounded-pui-lg bg-pui-muted" />
      ))}
    </fieldset>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [open, setOpen] = useState(false);
  const snaps = SNAPS[props.snaps];
  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={() => setOpen(true)}>Show filters</Button>
      <p className="m-0 text-xs text-pui-muted-foreground">{snaps.map((s) => `${Math.round(s * 100)}%`).join(" · ")}</p>
      <BottomSheet
        key={props.snaps}
        open={open}
        onOpenChange={setOpen}
        snapPoints={snaps}
        defaultSnapIndex={Math.min(props.defaultSnapIndex, snaps.length - 1)}
        dismissible={props.dismissible}
        title="Filters"
        description="128 stays match"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" tone="neutral" onClick={() => setOpen(false)}>
              Clear
            </Button>
            <Button onClick={() => setOpen(false)}>Show 128 stays</Button>
          </div>
        }
      >
        <FilterBody />
      </BottomSheet>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-28 w-40 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-muted">
      <div className="absolute inset-x-0 bottom-0 h-16 rounded-t-pui-lg border-t border-pui-border bg-pui-surface shadow-pui-lg">
        <div className="mx-auto mt-1.5 h-1 w-8 rounded-pui-full bg-pui-muted-foreground/40" />
        <div className="mx-3 mt-2 h-2 w-16 rounded-pui-full bg-pui-muted" />
        <div className="mx-3 mt-1.5 h-2 w-24 rounded-pui-full bg-pui-muted" />
      </div>
    </div>
  );
}

/** Controlled snap: the page drives the height from outside (map + list pattern). */
function ControlledDemo() {
  const [open, setOpen] = useState(false);
  const [snap, setSnap] = useState(0);
  const places = ["Harbor Café", "Linden Books", "North Park", "Atlas Gym", "Juniper Bakery", "Canal Market", "Old Mill Cinema", "River Walk"];
  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        variant="outline"
        onClick={() => {
          setSnap(0);
          setOpen(true);
        }}
      >
        Nearby places
      </Button>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        snapPoints={[0.3, 0.9]}
        snapIndex={snap}
        onSnapIndexChange={setSnap}
        title="Nearby"
        description={snap === 0 ? "Peek: swipe up for the full list" : "8 places within 1 km"}
      >
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {places.map((p, i) => (
            <li key={p}>
              <button
                type="button"
                onClick={() => setSnap(1)}
                className="flex w-full items-center justify-between rounded-pui-lg border border-pui-border px-3 py-2.5 text-left text-sm text-pui-surface-foreground hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-pui-ring"
              >
                {p}
                <span className="text-xs text-pui-muted-foreground">{(i + 2) * 110} m</span>
              </button>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `const [open, setOpen] = useState(false);\n\n<BottomSheet\n  open={open}\n  onOpenChange={setOpen}\n  snapPoints={[${SNAPS[p.snaps].join(", ")}]}${p.defaultSnapIndex ? `\n  defaultSnapIndex={${p.defaultSnapIndex}}` : ""}${p.dismissible ? "" : "\n  dismissible={false}"}\n  title="Filters"\n  footer={<Button onClick={apply}>Show results</Button>}\n>\n  <Filters />\n</BottomSheet>`,
  propsTable: propDocs<BottomSheetProps>()([
    { name: "open", type: "boolean", description: "Controlled visibility (or defaultOpen)." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called on close gestures, Escape and the backdrop." },
    { name: "snapPoints", type: "number[]", default: "[0.35, 0.65, 0.92]", description: "Resting heights as viewport fractions, smallest first." },
    { name: "snapIndex", type: "number", description: "Controlled active snap (or defaultSnapIndex, default 0)." },
    { name: "onSnapIndexChange", type: "(index: number) => void", description: "Called when a drag, tap or key lands on a new height." },
    { name: "title", type: "ReactNode", description: "Heading that names the dialog." },
    { name: "description", type: "ReactNode", description: "Describes the dialog." },
    { name: "footer", type: "ReactNode", description: "Fixed actions under the scroll area." },
    { name: "dismissible", type: "boolean", default: "true", description: "Escape, backdrop and flick-down close it." },
    { name: "container", type: "HTMLElement | null", description: "Portal target." },
  ]),
  keyboard: [
    { keys: "↑ / ↓", action: "Next or previous height (↓ at the lowest closes)" },
    { keys: "Home / End", action: "Lowest or tallest height" },
    { keys: "Esc", action: "Close" },
  ],
  a11y: [
    'role="dialog" with aria-modal, named by the title and described by the description; focus is trapped and returns to the trigger.',
    "The grabber is a real button announcing the current height, so resizing never needs a drag.",
  ],
  reducedMotion: "Heights jump instead of springing, and the sheet fades in and out instead of sliding.",
  examples: [{ title: "Controlled height", description: "Opens at a peek; picking a place expands it from outside.", Demo: ControlledDemo }],
};
export default item;
