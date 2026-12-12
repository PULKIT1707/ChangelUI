import { JellyText, type JellyTextProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { text: string; elasticity: number; spread: number; duration: number; stagger: number };
const defaults: DemoProps = { text: "Squishy snacks", elasticity: 1, spread: 2, duration: 0.7, stagger: 0.04 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 40 },
  { type: "number", prop: "elasticity", label: "Elasticity", min: 0.2, max: 2, step: 0.1 },
  { type: "number", prop: "spread", label: "Neighbours that wobble", min: 0, max: 5, step: 1 },
  { type: "number", prop: "duration", label: "Wobble (s)", min: 0.3, max: 1.6, step: 0.1 },
  { type: "number", prop: "stagger", label: "Entrance stagger (s)", min: 0, max: 0.12, step: 0.01 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3 rounded-pui-xl border border-pui-border bg-pui-background px-6 py-14 text-center">
      <JellyText
        as="p"
        elasticity={props.elasticity}
        spread={props.spread}
        duration={props.duration}
        stagger={props.stagger}
        className="font-display text-6xl font-black tracking-tight text-pui-primary"
      >
        {props.text}
      </JellyText>
      <p className="m-0 text-sm text-pui-muted-foreground">Run the pointer across the letters.</p>
    </div>
  );
}

function Mini() {
  return (
    <JellyText trigger="mount" className="text-2xl font-black text-pui-primary">
      Jelly
    </JellyText>
  );
}

/** Kids' app welcome with a candy palette, one word per color. */
function KidsDemo() {
  const words = [
    { text: "Let's", color: "var(--pui-chart-1)" },
    { text: "make", color: "var(--pui-chart-2)" },
    { text: "music!", color: "var(--pui-chart-4)" },
  ];
  return (
    <div className="flex w-full max-w-lg flex-wrap items-baseline justify-center gap-x-4 rounded-pui-xl border border-pui-border bg-pui-surface px-6 py-10">
      {words.map((w, i) => (
        <JellyText key={w.text} as="span" delay={i * 0.25} elasticity={1.4} className="text-5xl font-black" style={{ color: w.color }}>
          {w.text}
        </JellyText>
      ))}
    </div>
  );
}

/** Food delivery promo where only the price wobbles. */
function PromoDemo() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-pui-xl border border-pui-border bg-pui-surface px-5 py-4">
      <div className="flex flex-col">
        <span className="text-sm font-semibold text-pui-foreground">Gummy bear box</span>
        <span className="text-xs text-pui-muted-foreground">Free delivery over $20</span>
      </div>
      <JellyText as="strong" elasticity={0.8} spread={1} className="text-3xl font-black tabular-nums text-pui-success">
        $4.99
      </JellyText>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<JellyText as="h1"${p.elasticity !== 1 ? ` elasticity={${p.elasticity}}` : ""}${p.spread !== 2 ? ` spread={${p.spread}}` : ""}${p.duration !== 0.7 ? ` duration={${p.duration}}` : ""}${p.stagger !== 0.04 ? ` stagger={${p.stagger}}` : ""}>\n  ${p.text}\n</JellyText>`,
  propsTable: propDocs<JellyTextProps>()([
    { name: "children", type: "string", description: "The text." },
    { name: "elasticity", type: "number", default: "1", description: "Squash and stretch amount, 0-2." },
    { name: "spread", type: "number", default: "2", description: "Letters on each side that wobble with the hovered one." },
    { name: "duration", type: "number", default: "0.7", description: "Seconds per wobble." },
    { name: "stagger", type: "number", default: "0.04", description: "Seconds between letters in the entrance." },
    { name: "delay", type: "number", default: "0", description: "Entrance delay in seconds." },
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "trigger", type: '"mount" | "inView"', default: '"inView"', description: "When the letters drop in." },
    { name: "once", type: "boolean", default: "true", description: "Drop in once, or every time it enters the viewport." },
  ]),
  a11y: ["Screen readers get the whole text once from a visually hidden copy; the split letters are aria-hidden.", "Hover only adds motion, so nothing depends on a pointer."],
  reducedMotion: "Letters appear at once and never wobble.",
  examples: [
    { title: "Kids' welcome", description: "One word per color, each dropping in a beat later.", Demo: KidsDemo },
    { title: "Promo price", description: "A small wobble on just the price.", Demo: PromoDemo },
  ],
};
export default item;
