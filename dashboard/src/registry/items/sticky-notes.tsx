import { StickyNotes, type StickyNote, type StickyNotesProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { height: number; palette: string; addLabel: string };
const defaults: DemoProps = { height: 380, palette: "classic", addLabel: "Add note" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "height", label: "Height (px)", min: 220, max: 560, step: 20 },
  { type: "select", prop: "palette", label: "Colors", options: ["classic", "calm", "mono"] },
  { type: "text", prop: "addLabel", label: "Add label", maxLength: 20 },
];

const PALETTES: Record<string, StickyNotesProps["colors"]> = {
  classic: ["warning", "info", "success", "danger", "primary"],
  calm: ["info", "success", "primary"],
  mono: ["neutral"],
};

const retro: StickyNote[] = [
  { id: "r1", text: "Release checklist saved us twice this sprint", color: "success", x: 24, y: 24 },
  { id: "r2", text: "Flaky e2e tests on checkout. Who owns them?", color: "danger", x: 220, y: 40 },
  { id: "r3", text: "Pairing on the billing migration was great", color: "success", x: 420, y: 20 },
  { id: "r4", text: "Try async standups for two weeks?", color: "info", x: 120, y: 196 },
  { id: "r5", text: "Design review earlier in the cycle", color: "warning", x: 330, y: 200 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-2xl">
      <StickyNotes
        label="Sprint 42 retro"
        defaultNotes={retro}
        height={props.height}
        colors={PALETTES[props.palette]}
        addLabel={props.addLabel || "Add note"}
      />
    </div>
  );
}

function Mini() {
  return (
    <div className="w-72">
      <StickyNotes
        addLabel={null}
        height={150}
        defaultNotes={[
          { id: "m1", text: "Ship it", color: "warning", x: 8, y: 8 },
          { id: "m2", text: "Fix flaky test", color: "info", x: 100, y: 0 },
        ]}
      />
    </div>
  );
}

/** Controlled: the parent keeps the notes and shows a live summary. */
function ControlledDemo() {
  const [notes, setNotes] = useState<StickyNote[]>([
    { id: "c1", text: "Onboarding email copy", color: "primary", x: 16, y: 16 },
    { id: "c2", text: "", color: "warning", x: 208, y: 24 },
  ]);
  const written = notes.filter((n) => n.text.trim()).length;
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <StickyNotes label="Launch ideas" notes={notes} onNotesChange={setNotes} height={240} />
      <p className="m-0 text-xs text-pui-muted-foreground">
        {written} of {notes.length} notes written. Backspace in an empty note deletes it.
      </p>
    </div>
  );
}

/** An empty board ready for a brainstorm. */
function EmptyDemo() {
  return (
    <div className="w-full max-w-xl">
      <StickyNotes label="Brainstorm" height={220} addLabel="New idea" colors={["info", "success", "primary"]} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<StickyNotes\n  label="Sprint 42 retro"\n  notes={notes}\n  onNotesChange={setNotes}${props.height !== 420 ? `\n  height={${props.height}}` : ""}${props.palette !== "classic" ? `\n  colors={${JSON.stringify(PALETTES[props.palette])}}` : ""}${props.addLabel && props.addLabel !== "Add note" ? `\n  addLabel="${props.addLabel}"` : ""}\n/>`,
  propsTable: propDocs<StickyNotesProps>()([
    { name: "notes", type: "{ id; text; color?: Tone; x?; y? }[]", description: "Controlled notes." },
    { name: "defaultNotes", type: "StickyNote[]", default: "[]", description: "Initial notes when uncontrolled." },
    { name: "onNotesChange", type: "(notes: StickyNote[]) => void", description: "Called after any add, edit, recolor, move or delete." },
    { name: "colors", type: "Tone[]", default: "warning, info, success, danger, primary", description: "Paper colors, in cycle order." },
    { name: "height", type: "number", default: "420", description: "Board height in px." },
    { name: "label", type: "string", default: '"Sticky notes"', description: "Accessible name of the board." },
    { name: "addLabel", type: "string | null", default: '"Add note"', description: "Add button text; null hides the toolbar." },
    { name: "placeholder", type: "string", default: '"Write something…"', description: "Placeholder of an empty note." },
    { name: "createId", type: "() => string", description: "Makes ids for new notes." },
  ]),
  a11y: [
    "The board is a named region and every note a group with a labelled textarea.",
    "Each note's tape strip is a button: drag it, or use arrow keys to move (Shift for 48px steps).",
    "Adds, deletes and color changes are announced; deleting returns focus to the add button.",
  ],
  reducedMotion: "Notes appear and leave with a fade, without the pop or the drag lift.",
  examples: [
    { title: "Controlled", description: "Parent-owned notes with a live summary.", Demo: ControlledDemo },
    { title: "Empty board", description: "A custom add label and calm colors.", Demo: EmptyDemo },
  ],
};
export default item;
