import { InkWriteText, type InkWriteTextProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { text: string; duration: number; strokeWidth: number; fill: boolean; nib: boolean };
const defaults: DemoProps = { text: "With love, Mira", duration: 1.8, strokeWidth: 2.4, fill: true, nib: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 32 },
  { type: "number", prop: "duration", label: "Duration (s)", min: 0.4, max: 5, step: 0.1 },
  { type: "number", prop: "strokeWidth", label: "Ink width", min: 0.5, max: 8, step: 0.1 },
  { type: "boolean", prop: "fill", label: "Fill after writing" },
  { type: "boolean", prop: "nib", label: "Pen nib" },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4 text-center">
      <InkWriteText as="p" duration={props.duration} strokeWidth={props.strokeWidth} fill={props.fill} nib={props.nib} className="text-6xl text-pui-foreground">
        {props.text || "Sign here"}
      </InkWriteText>
      <p className="m-0 text-sm text-pui-muted-foreground">A pen nib leads, the outline is drawn in ink, then the letters fill. Screen readers get the plain words.</p>
    </div>
  );
}
function Mini() {
  return (
    <InkWriteText trigger="mount" className="text-3xl text-pui-foreground">
      Hello
    </InkWriteText>
  );
}
function CardDemo() {
  return (
    <div className="w-full max-w-sm rounded-pui-xl border border-pui-border bg-pui-surface p-6 text-pui-foreground shadow-sm">
      <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-pui-muted-foreground">Thank-you card</p>
      <p className="m-0 mt-3 text-sm leading-relaxed">Thanks for being one of our first hundred customers. Your order ships tomorrow.</p>
      <InkWriteText as="p" color="var(--pui-primary)" duration={1.4} className="mt-4 text-4xl">
        Jun and the team
      </InkWriteText>
    </div>
  );
}
function HeadlineDemo() {
  return (
    <div className="w-full max-w-md text-center">
      <p className="m-0 text-sm font-medium text-pui-muted-foreground">Spring collection</p>
      <h3 className="m-0 mt-1 text-4xl font-black tracking-tight text-pui-foreground">
        Made <InkWriteText color="var(--pui-danger)" font="Georgia, serif" duration={0.9} delay={0.3} strokeWidth={1.6} className="text-[1.1em] italic">slowly</InkWriteText>
      </h3>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<InkWriteText as="p"${p.duration !== 1.8 ? ` duration={${p.duration}}` : ""}${p.strokeWidth !== 2.4 ? ` strokeWidth={${p.strokeWidth}}` : ""}${p.fill ? "" : " fill={false}"}${p.nib ? "" : " nib={false}"} className="text-6xl">\n  ${p.text || "Sign here"}\n</InkWriteText>`,
  propsTable: propDocs<InkWriteTextProps>()([
    { name: "children", type: "string", description: "The words to write.", required: true },
    { name: "duration", type: "number", default: "1.8", description: "Seconds from the first letter to the last." },
    { name: "color", type: "string", default: "currentColor", description: "Ink color." },
    { name: "strokeWidth", type: "number", default: "2.4", description: "Outline width in percent of the font size." },
    { name: "fill", type: "boolean", default: "true", description: "Fill the letters once written." },
    { name: "nib", type: "boolean", default: "true", description: "A pen nib leads the writing." },
    { name: "font", type: "string", default: "handwriting stack", description: "Font family for the letters." },
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "When the writing starts." },
    { name: "delay", type: "number", default: "0", description: "Start delay in seconds." },
  ]),
  a11y: ["The words are real text in a visually hidden span; the drawing is aria-hidden.", "Size follows font-size, so it scales with the surrounding text and browser zoom."],
  reducedMotion: "No nib and no drawing: the words are shown already inked.",
  examples: [
    { title: "Signed card", description: "A sign-off in the brand color.", Demo: CardDemo },
    { title: "Inside a headline", description: "One written word with a serif italic.", Demo: HeadlineDemo },
  ],
};
export default item;
