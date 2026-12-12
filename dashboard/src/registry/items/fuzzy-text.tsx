import { Badge, Button, FuzzyText, type FuzzyTextProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { intensity: number; hoverIntensity: number; jitter: boolean; text: string };
const defaults: DemoProps = { intensity: 3, hoverIntensity: 12, jitter: true, text: "SIGNAL LOST" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "intensity", label: "Rest intensity", min: 0, max: 12, step: 1 },
  { type: "number", prop: "hoverIntensity", label: "Hover intensity", min: 0, max: 30, step: 1 },
  { type: "boolean", prop: "jitter", label: "Jitter at rest" },
  { type: "text", prop: "text", label: "Text", maxLength: 40 },
];

function Preview({ props }: { props: DemoProps }) {
  const { text, ...rest } = props;
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <FuzzyText as="h2" {...rest} className="font-pui-display text-5xl font-black tracking-tight text-pui-foreground sm:text-6xl">
        {text}
      </FuzzyText>
      <p className="m-0 text-sm text-pui-muted-foreground">Hover the headline to turn the static up.</p>
    </div>
  );
}

function ErrorPageDemo() {
  return (
    <div className="dark flex w-full flex-col items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-background px-6 py-12 text-center">
      <FuzzyText as="p" intensity={5} hoverIntensity={20} className="m-0 font-pui-mono text-7xl font-bold text-pui-foreground">
        404
      </FuzzyText>
      <p className="m-0 max-w-xs text-sm text-pui-muted-foreground">This page drifted off the frequency. Try the home page instead.</p>
      <Button size="sm">Back to home</Button>
    </div>
  );
}

function HoverOnlyDemo() {
  return (
    <div className="flex w-full flex-col items-start gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-6">
      <Badge tone="warning">Live</Badge>
      <FuzzyText as="h3" jitter={false} hoverIntensity={10} className="m-0 font-pui-display text-3xl font-bold text-pui-surface-foreground">
        Late-night radio
      </FuzzyText>
      <p className="m-0 text-sm text-pui-muted-foreground">Crisp at rest, it only buzzes while hovered.</p>
    </div>
  );
}

function Mini() {
  return (
    <FuzzyText trigger="mount" intensity={4} className="font-pui-display text-2xl font-black text-pui-foreground">
      FUZZ
    </FuzzyText>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ text, ...props }) => toJsx<Record<string, unknown>>("FuzzyText", props, { intensity: 3, hoverIntensity: 12, jitter: true }, text),
  propsTable: propDocs<FuzzyTextProps>()([
    { name: "intensity", type: "number", default: "3", description: "Resting distortion in px (0..20)." },
    { name: "hoverIntensity", type: "number", default: "12", description: "Distortion in px while hovered (0..40)." },
    { name: "jitter", type: "boolean", default: "true", description: "Keep jittering at rest; false only fuzzes on hover." },
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "duration", type: "number", default: "0.5", description: "Entrance duration in seconds." },
    { name: "delay", type: "number", default: "0", description: "Start delay in seconds." },
    { name: "trigger", type: '"mount" | "inView"', default: '"inView"', description: "When the entrance starts." },
    { name: "once", type: "boolean", default: "true", description: "Run once, or every time it enters the viewport." },
  ]),
  a11y: ["Real text: it stays selectable and in the accessibility tree.", "The SVG filter definition is aria-hidden."],
  reducedMotion: "Crisp text with no filter and no jitter.",
  examples: [
    { title: "404 page", description: "Loud static on a dark error page.", Demo: ErrorPageDemo, wide: true },
    { title: "Hover only", description: "jitter={false}: crisp until hovered.", Demo: HoverOnlyDemo },
  ],
};
export default item;
