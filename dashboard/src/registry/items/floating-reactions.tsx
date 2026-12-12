import { FloatingReactions, type FloatingReaction, type FloatingReactionsProps } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { height: number; max: number; showCounts: boolean; live: boolean };
const defaults: DemoProps = { height: 220, max: 24, showCounts: true, live: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "height", label: "Float height (px)", min: 80, max: 400, step: 10 },
  { type: "number", prop: "max", label: "Max floating", min: 4, max: 60, step: 1 },
  { type: "boolean", prop: "showCounts", label: "Counts" },
  { type: "boolean", prop: "live", label: "Simulate audience" },
];
const REACTIONS: FloatingReaction[] = [
  { id: "love", emoji: "❤️", label: "Love" },
  { id: "clap", emoji: "👏", label: "Applause" },
  { id: "fire", emoji: "🔥", label: "Fire" },
  { id: "laugh", emoji: "😂", label: "Laugh" },
  { id: "wow", emoji: "😮", label: "Wow" },
];
const COUNTS = { love: 1280, clap: 642, fire: 233, laugh: 97, wow: 41 };
/** Fake audience: a reaction every ~0.7 s while enabled. */
function useAudience(on: boolean) {
  const [incoming, setIncoming] = useState<{ id: string; key: number } | null>(null);
  useEffect(() => {
    if (!on) return;
    let k = 0;
    const id = setInterval(() => {
      k += 1;
      setIncoming({ id: REACTIONS[(k * 7) % REACTIONS.length]!.id, key: k });
    }, 700);
    return () => clearInterval(id);
  }, [on]);
  return on ? incoming : null;
}
function Preview({ props }: { props: DemoProps }) {
  const incoming = useAudience(props.live);
  return (
    <div className="relative isolate w-full max-w-md overflow-hidden rounded-pui-2xl border border-pui-border bg-pui-muted p-4">
      <div className="mb-2 flex items-center gap-2 text-sm text-pui-foreground">
        <span className="inline-flex items-center gap-1 rounded-pui-sm bg-pui-danger px-1.5 py-0.5 text-[11px] font-bold uppercase text-pui-primary-foreground">Live</span>
        <span className="font-medium">Product keynote</span>
        <span className="ml-auto tabular-nums text-pui-muted-foreground">2.4k watching</span>
      </div>
      <FloatingReactions reactions={REACTIONS} defaultCounts={COUNTS} incoming={incoming} height={props.height} max={props.max} showCounts={props.showCounts} className="w-full" />
    </div>
  );
}
function Mini() {
  return <FloatingReactions reactions={REACTIONS.slice(0, 3)} height={60} showCounts={false} />;
}
function CompactDemo() {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-3">
      <FloatingReactions reactions={REACTIONS.slice(0, 3)} height={140} showCounts={false} onReact={(id) => setLast(id)} label="React to this post" />
      <p className="m-0 text-sm text-pui-muted-foreground">{last ? `onReact("${last}")` : "Tap fast for a combo"}</p>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<FloatingReactions\n  reactions={[\n    { id: "love", emoji: "❤️", label: "Love" },\n    { id: "clap", emoji: "👏", label: "Applause" },\n  ]}\n  defaultCounts={{ love: 1280, clap: 642 }}\n  incoming={lastFromServer}\n  onReact={(id) => send(id)}${p.height !== 220 ? `\n  height={${p.height}}` : ""}${p.max !== 24 ? `\n  max={${p.max}}` : ""}${p.showCounts ? "" : "\n  showCounts={false}"}\n/>`,
  propsTable: propDocs<FloatingReactionsProps>()([
    { name: "reactions", type: "readonly FloatingReaction[]", description: "Buttons in order: { id, emoji, label }." },
    { name: "defaultCounts", type: "Record<string, number>", description: "Starting counts by id." },
    { name: "onReact", type: "(id: string) => void", description: "Fires when the viewer reacts." },
    { name: "incoming", type: "{ id: string; key: string | number } | null", description: "Someone else's reaction; a new key floats it (counts do not change)." },
    { name: "height", type: "number", default: "220", description: "Height in px of the float area." },
    { name: "max", type: "number", default: "24", description: "Most reactions floating at once." },
    { name: "showCounts", type: "boolean", default: "true", description: "Count on each button." },
    { name: "label", type: "string", default: '"Reactions"', description: "Accessible name of the button group." },
  ]),
  a11y: [
    "Each button is named with its label and count (\"Love, 1281\"); the floating emoji are aria-hidden.",
    "Every tap is announced in a polite status region; incoming reactions are not announced, so screen readers are not flooded.",
  ],
  reducedMotion: "Nothing floats; counts and the combo badge still update.",
  examples: [{ title: "Compact", description: "Three reactions, no counts, with onReact.", Demo: CompactDemo }],
};
export default item;
