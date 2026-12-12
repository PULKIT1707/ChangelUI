import { CharCounter, type CharCounterProps } from "changelui";
import { useId, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  max: number;
  warnAt: number;
  variant: "ring" | "text";
  size: "sm" | "md";
};

const defaults: DemoProps = { max: 140, warnAt: 0.8, variant: "ring", size: "md" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "max", label: "Max", min: 20, max: 500, step: 10 },
  { type: "number", prop: "warnAt", label: "Warn at", min: 0.5, max: 1, step: 0.05 },
  { type: "select", prop: "variant", label: "Variant", options: ["ring", "text"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
];

const textarea =
  "min-h-28 w-full resize-none rounded-pui-lg border border-pui-input bg-transparent p-3 text-sm text-pui-foreground outline-none focus-visible:border-pui-ring";

function Composer({ max, warnAt, variant, size, initial }: DemoProps & { initial: string }) {
  const [text, setText] = useState(initial);
  const id = useId();
  const over = [...text].length > max;
  return (
    <div className="flex w-full max-w-md flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-3">
      <label htmlFor={id} className="text-sm font-medium text-pui-foreground">
        What's new?
      </label>
      <textarea id={id} aria-describedby={`${id}-count`} value={text} onChange={(e) => setText(e.currentTarget.value)} className={textarea} />
      <div className="flex items-center justify-end gap-3">
        <CharCounter id={`${id}-count`} value={text} max={max} warnAt={warnAt} variant={variant} size={size} />
        <button
          type="button"
          disabled={over || text.trim() === ""}
          className="h-8 cursor-pointer rounded-pui-full bg-pui-primary px-4 text-sm font-semibold text-pui-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          Post
        </button>
      </div>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return <Composer {...props} initial="Shipping the new onboarding today 🚀 Big thanks to everyone who tested the beta and sent notes." />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex items-center gap-4">
      <CharCounter count={40} max={140} />
      <CharCounter count={128} max={140} />
      <CharCounter count={146} max={140} />
    </div>
  );
}

function States() {
  return (
    <div className="flex items-center gap-6">
      {[60, 120, 140, 152].map((n) => (
        <div key={n} className="flex flex-col items-center gap-1">
          <CharCounter count={n} max={140} />
          <span className="text-[11px] text-pui-muted-foreground">{n} / 140</span>
        </div>
      ))}
    </div>
  );
}

function BioField() {
  const [bio, setBio] = useState("Designer in Porto. I like type, maps and slow coffee ☕️");
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor="bio-field" className="text-sm font-medium text-pui-foreground">
          Bio
        </label>
        <CharCounter id="bio-count" value={bio} max={80} variant="text" size="sm" />
      </div>
      <input id="bio-field" aria-describedby="bio-count" value={bio} onChange={(e) => setBio(e.currentTarget.value)} className="h-9 rounded-pui-md border border-pui-input bg-transparent px-3 text-sm text-pui-foreground outline-none focus-visible:border-pui-ring" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<textarea id="post" aria-describedby="post-count" value={text} onChange={(e) => setText(e.target.value)} />\n<CharCounter\n  id="post-count"\n  value={text}\n  max={${p.max}}${p.warnAt !== 0.8 ? `\n  warnAt={${p.warnAt}}` : ""}${p.variant !== "ring" ? `\n  variant="${p.variant}"` : ""}${p.size !== "md" ? `\n  size="${p.size}"` : ""}\n/>`,
  propsTable: propDocs<CharCounterProps>()([
    { name: "max", type: "number", required: true, description: "The limit." },
    { name: "value", type: "string", description: "Text to count (grapheme-aware: 👋🏽 is 1)." },
    { name: "count", type: "number", description: "Precomputed length when value is not given." },
    { name: "warnAt", type: "number", default: "0.8", description: "Fraction of max where it turns amber." },
    { name: "variant", type: '"ring" | "text"', default: '"ring"', description: "Filling ring or '120 / 280'." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "Ring and text size." },
  ]),
  a11y: [
    "Give it an id and point the field's aria-describedby at it: focus reads \"95 of 140 characters\".",
    "A polite live region speaks only at 20 left, 10 left, the limit and over, never per keystroke.",
    "Color is never the only signal: the remaining number appears near the limit.",
  ],
  reducedMotion: "The ring jumps to its new length and does not pulse when over.",
  examples: [
    { title: "States", description: "Calm, warning, at the limit, over.", Demo: States },
    { title: "Inline text counter", description: "variant=\"text\" next to a label.", Demo: BioField },
  ],
};

export default item;
