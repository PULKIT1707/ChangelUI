import { Button, FallingText, type FallingTextProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  text: string;
  trigger: NonNullable<FallingTextProps["trigger"]>;
  gravity: number;
  bounce: number;
};
const defaults: DemoProps = {
  text: "This page wandered off. Click anywhere here and watch the words fall, then flick them back up.",
  trigger: "click",
  gravity: 2400,
  bounce: 0.25,
};
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 160 },
  { type: "select", prop: "trigger", label: "Trigger", options: ["click", "hover", "inView", "mount"] },
  { type: "number", prop: "gravity", label: "Gravity (px/s²)", min: 600, max: 5000, step: 200 },
  { type: "number", prop: "bounce", label: "Bounce", min: 0, max: 0.8, step: 0.05 },
];
function Preview({ props }: { props: DemoProps }) {
  const [reset, setReset] = useState(0);
  const [settled, setSettled] = useState(false);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <FallingText
        key={`${props.trigger}-${props.text}`}
        trigger={props.trigger}
        gravity={props.gravity}
        bounce={props.bounce}
        resetKey={reset}
        highlight={["fall", "flick"]}
        onSettle={() => setSettled(true)}
        className="rounded-pui-xl border border-pui-border bg-pui-surface p-6 text-2xl font-semibold text-pui-surface-foreground"
      >
        {props.text}
      </FallingText>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-pui-muted-foreground" aria-live="polite">
          {settled ? "Settled. Click a word to flick it." : "Words fall into the box and pile up."}
        </span>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setReset((n) => n + 1);
            setSettled(false);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-full">
      <FallingText height="5rem" className="text-sm font-semibold text-pui-foreground">
        Words that drop and pile up
      </FallingText>
    </div>
  );
}
/** A playful 404: the headline drops as soon as it scrolls into view. */
function NotFoundDemo() {
  const [reset, setReset] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-3 rounded-pui-xl border border-pui-border bg-pui-muted p-6 text-center">
      <span className="text-5xl font-bold text-pui-primary">404</span>
      <FallingText as="h3" trigger="inView" height="7rem" resetKey={reset} className="w-full text-xl font-semibold text-pui-foreground">
        We looked everywhere but this page fell through the cracks
      </FallingText>
      <Button size="sm" onClick={() => setReset((n) => n + 1)}>
        Put it back
      </Button>
    </div>
  );
}
/** Empty inbox: words tumble only while hovered, with a low, floaty gravity. */
function EmptyStateDemo() {
  return (
    <div className="w-full rounded-pui-xl border border-dashed border-pui-border p-4">
      <FallingText trigger="hover" gravity={900} bounce={0.45} height="9rem" highlight={["zero"]} className="text-lg text-pui-muted-foreground">
        Inbox zero. Nothing left to read, nothing left to answer. Go outside.
      </FallingText>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<FallingText${props.trigger !== "click" ? ` trigger="${props.trigger}"` : ""}${props.gravity !== 2400 ? ` gravity={${props.gravity}}` : ""}${props.bounce !== 0.25 ? ` bounce={${props.bounce}}` : ""} resetKey={resetCount}>\n  ${props.text}\n</FallingText>`,
  propsTable: propDocs<FallingTextProps>()([
    { name: "children", type: "string", description: "The text. Words are split on whitespace." },
    { name: "as", type: "TextTag", default: '"div"', description: "Rendered tag." },
    { name: "trigger", type: '"click" | "hover" | "inView" | "mount"', default: '"click"', description: "What starts the fall. Click also answers Enter and Space." },
    { name: "gravity", type: "number", default: "2400", description: "Downward acceleration in px/s²." },
    { name: "bounce", type: "number", default: "0.25", description: "Bounce kept on each landing, 0 to 1." },
    { name: "height", type: "string", default: '"14rem"', description: "Height of the box the words fall into." },
    { name: "resetKey", type: "React.Key", description: "Change it to put the words back, ready to fall again." },
    { name: "highlight", type: "string[]", description: "Words to tint with the primary color." },
    { name: "onSettle", type: "() => void", description: "Called once every word has come to rest." },
  ]),
  a11y: [
    "Screen readers read one copy of the sentence as written; the falling words are aria-hidden.",
    "With the click trigger the box is focusable and Enter or Space drops the words, with a visible focus ring.",
  ],
  reducedMotion: "The words stay in place and never fall.",
  examples: [
    { title: "404 page", description: "Falls as soon as it scrolls into view, with a reset button.", Demo: NotFoundDemo },
    { title: "Empty state", description: "Hover to drop, with low gravity and a bouncier landing.", Demo: EmptyStateDemo },
  ],
};
export default item;
