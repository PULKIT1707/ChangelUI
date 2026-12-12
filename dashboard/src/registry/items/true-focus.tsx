import { TrueFocus, type TrueFocusProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  mode: NonNullable<TrueFocusProps["mode"]>;
  interval: number;
  blur: number;
  dimOpacity: number;
  text: string;
};

const defaults: DemoProps = { mode: "auto", interval: 1.8, blur: 4, dimOpacity: 0.5, text: "Plan. Build. Ship. Repeat." };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "mode", label: "Mode", options: ["auto", "hover"] },
  { type: "number", prop: "interval", label: "Interval (s)", min: 0.6, max: 4, step: 0.2 },
  { type: "number", prop: "blur", label: "Blur (px)", min: 0, max: 10, step: 1 },
  { type: "number", prop: "dimOpacity", label: "Dim opacity", min: 0.1, max: 1, step: 0.05 },
  { type: "text", prop: "text", label: "Text", maxLength: 60 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4 text-center">
      <TrueFocus
        as="h2"
        mode={props.mode}
        interval={props.interval}
        blur={props.blur}
        dimOpacity={props.dimOpacity}
        className="text-4xl font-bold tracking-tight text-pui-foreground sm:text-5xl"
      >
        {props.text}
      </TrueFocus>
      <p className="text-sm text-pui-muted-foreground">
        {props.mode === "auto" ? "Walks the words on a timer; hover one to hold it." : "Hover a word to bring it into focus."}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none text-xl font-bold text-pui-foreground">
      <TrueFocus mode="auto">Plan Build Ship</TrueFocus>
    </div>
  );
}

/** Multi-word focus groups for a value-prop line on a landing page. */
function GroupsDemo() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <span className="rounded-full border border-pui-border bg-pui-surface px-3 py-1 text-xs font-medium text-pui-muted-foreground">
        Why teams switch
      </span>
      <TrueFocus
        as="p"
        words={["Faster reviews,", "fewer meetings,", "calmer launches."]}
        interval={2.4}
        blur={3}
        className="max-w-xl text-2xl font-semibold text-pui-foreground"
      >
        Faster reviews, fewer meetings, calmer launches.
      </TrueFocus>
    </div>
  );
}

/** A dark hero panel with an accent frame color. */
function HeroDemo() {
  return (
    <div className="dark mx-auto flex w-full max-w-2xl flex-col items-center gap-3 rounded-pui-xl bg-pui-background px-6 py-12 text-center">
      <TrueFocus
        as="h3"
        interval={1.4}
        blur={6}
        dimOpacity={0.35}
        frameClassName="text-[var(--pui-chart-4)]"
        className="text-4xl font-black tracking-tight text-pui-foreground uppercase"
      >
        Read every word
      </TrueFocus>
      <p className="text-sm text-pui-muted-foreground">A faster beat and a stronger blur for a bolder headline.</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ text, ...props }) =>
    toJsx<Record<string, unknown>>("TrueFocus", props, { mode: "auto", interval: 1.8, blur: 4, dimOpacity: 0.5 }, text),
  propsTable: propDocs<TrueFocusProps>()([
    { name: "children", type: "string", description: "The phrase. Split on whitespace unless words is given." },
    { name: "words", type: "string[]", description: "Explicit focus groups that join back to children." },
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "mode", type: '"auto" | "hover"', default: '"auto"', description: "Walk the words on a timer, or only follow the pointer." },
    { name: "interval", type: "number", default: "1.8", description: "Seconds each word stays in focus in auto mode." },
    { name: "blur", type: "number", default: "4", description: "Blur on the words out of focus, in px." },
    { name: "dimOpacity", type: "number", default: "0.5", description: "Opacity of the words out of focus." },
    { name: "frameClassName", type: "string", description: "Classes for the corner frame (its color comes from text-*)." },
  ]),
  a11y: [
    "The phrase is read once from a visually hidden copy; the blurred words and the frame are aria-hidden.",
    "The timer pauses while the text is off screen or hovered, and the effect never hides content from keyboard or screen reader users.",
  ],
  reducedMotion: "Every word stays sharp and the frame and timer are off.",
  examples: [
    { title: "Focus groups", description: "Phrases rather than single words, with a slower beat.", Demo: GroupsDemo },
    { title: "Dark hero", description: "Accent frame color, stronger blur and a faster interval.", Demo: HeroDemo },
  ],
};

export default item;
