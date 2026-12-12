import { EmojiPicker, type EmojiItem, type EmojiPickerProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  columns: number;
  withRecent: boolean;
  searchPlaceholder: string;
};
const defaults: DemoProps = { columns: 8, withRecent: true, searchPlaceholder: "Search emoji" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "columns", label: "Columns", min: 6, max: 10, step: 1 },
  { type: "boolean", prop: "withRecent", label: "Recent section" },
  { type: "text", prop: "searchPlaceholder", label: "Placeholder", maxLength: 30 },
];
function Preview({ props }: { props: DemoProps }) {
  const [recent, setRecent] = useState(["🎉", "👍", "🔥", "🚀"]);
  const [picked, setPicked] = useState<EmojiItem | null>(null);
  const pick = (e: EmojiItem) => {
    setPicked(e);
    setRecent((prev) => [e.char, ...prev.filter((c) => c !== e.char)].slice(0, 16));
  };
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <EmojiPicker columns={props.columns} recent={props.withRecent ? recent : undefined} onSelect={pick} searchPlaceholder={props.searchPlaceholder} />
      <p role="status" className="m-0 text-xs text-pui-muted-foreground">
        {picked ? `Picked ${picked.char} ${picked.name}` : "Pick one, or type “ship” and press Enter."}
      </p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none grid grid-cols-5 gap-1 text-xl">
      {["😀", "🎉", "👍", "🔥", "🚀", "❤️", "👀", "✅", "💡", "🙏"].map((c) => (
        <span key={c} className="flex size-8 items-center justify-center rounded-pui-md bg-pui-muted">{c}</span>
      ))}
    </div>
  );
}
function ReactionsDemo() {
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({ "👍": 4, "🎉": 2 });
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <div className="rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-sm text-pui-surface-foreground">
        <p className="m-0"><span className="font-semibold">Priya</span> shipped the new onboarding flow to 100% of users.</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {Object.entries(counts).map(([c, n]) => (
            <button key={c} type="button" onClick={() => setCounts((p) => ({ ...p, [c]: (p[c] ?? 0) + 1 }))} className="flex cursor-pointer items-center gap-1 rounded-pui-full border border-pui-border bg-pui-background px-2 py-0.5 text-xs text-pui-foreground hover:bg-pui-muted">
              <span aria-hidden="true">{c}</span> {n}
            </button>
          ))}
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="cursor-pointer rounded-pui-full border border-dashed border-pui-border px-2 py-0.5 text-xs text-pui-muted-foreground hover:bg-pui-muted">
            + Add reaction
          </button>
        </div>
      </div>
      {open ? (
        <EmojiPicker
          columns={7}
          label="Add a reaction"
          onSelect={(e) => {
            setCounts((p) => ({ ...p, [e.char]: (p[e.char] ?? 0) + 1 }));
            setOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<EmojiPicker\n  onSelect={(emoji) => insert(emoji.char)}${props.withRecent ? "\n  recent={recentChars}" : ""}${props.columns !== 8 ? `\n  columns={${props.columns}}` : ""}\n/>`,
  propsTable: propDocs<EmojiPickerProps>()([
    { name: "onSelect", type: "(emoji: EmojiItem) => void", description: "Called with { char, name, keywords }." },
    { name: "recent", type: "string[]", description: "Recently used characters, newest first; shown as the first section." },
    { name: "categories", type: "EmojiCategory[]", default: "EMOJI_CATEGORIES", description: "Replace the built-in set." },
    { name: "columns", type: "number", default: "8", description: "Cells per row." },
    { name: "searchPlaceholder", type: "string", default: '"Search emoji"', description: "Also the search field's label." },
    { name: "label", type: "string", default: '"Emoji picker"', description: "Accessible name of the picker." },
    { name: "autoFocus", type: "boolean", default: "false", description: "Focus the search on mount." },
  ]),
  a11y: [
    "Each emoji is a button named by its description, not the glyph, so screen readers say “party popper”.",
    "The grid has one tab stop; arrows move by cell and row, Home/End jump, ArrowUp from the first row returns to search, and ArrowDown from search enters the grid.",
    "Enter in the search picks the first match; category buttons mark the visible section with aria-current.",
  ],
  reducedMotion: "Category jumps scroll instantly, the tab highlight jumps instead of gliding and cells don't scale on hover.",
  examples: [{ title: "Reactions", description: "Opens under a post; picking adds a reaction chip.", Demo: ReactionsDemo }],
};
export default item;
