import { ClayButton, type ClayButtonProps } from "changelui";
import * as React from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  tone: NonNullable<ClayButtonProps["tone"]>;
  size: NonNullable<ClayButtonProps["size"]>;
  label: string;
  loading: boolean;
  disabled: boolean;
};
const defaults: DemoProps = { tone: "primary", size: "md", label: "Get started", loading: false, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "tone", label: "Tone", options: ["neutral", "primary", "success", "warning", "danger", "info"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "text", prop: "label", label: "Label", maxLength: 40 },
  { type: "boolean", prop: "loading", label: "Loading" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
function Sparkle() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7Z" />
    </svg>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const { label, ...rest } = props;
  return (
    <div className="flex flex-col items-center gap-6 rounded-pui-2xl bg-pui-muted px-16 py-12">
      <ClayButton {...rest} icon={<Sparkle />}>
        {label || "Button"}
      </ClayButton>
      <p className="m-0 text-sm text-pui-muted-foreground">Hover to lift, press to squish.</p>
    </div>
  );
}
function Mini() {
  return (
    <ClayButton tone="primary" size="sm">
      Clay
    </ClayButton>
  );
}
function TonesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {(["primary", "success", "warning", "danger", "info", "neutral"] as const).map((t) => (
        <ClayButton key={t} tone={t} size="sm">
          {t[0]!.toUpperCase() + t.slice(1)}
        </ClayButton>
      ))}
    </div>
  );
}
function SaveDemo() {
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle");
  const save = () => {
    setState("saving");
    setTimeout(() => setState("saved"), 1200);
    setTimeout(() => setState("idle"), 2800);
  };
  return (
    <div className="flex flex-col items-center gap-2">
      <ClayButton tone={state === "saved" ? "success" : "primary"} loading={state === "saving"} loadingLabel="Saving" onClick={save}>
        {state === "saved" ? "Saved" : "Save changes"}
      </ClayButton>
      <p className="m-0 text-xs text-pui-muted-foreground" aria-live="polite">
        {state === "saved" ? "Your changes are saved." : "The width stays the same while it loads."}
      </p>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ label, ...props }) => toJsx<Record<string, unknown>>("ClayButton", props, { tone: "primary", size: "md", loading: false, disabled: false }, label),
  propsTable: propDocs<ClayButtonProps>()([
    { name: "tone", type: "Tone", default: '"primary"', description: "Clay color." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Height, padding and text size (lg is 56 px)." },
    { name: "loading", type: "boolean", default: "false", description: "Bouncing dots, same width, clicks blocked." },
    { name: "loadingLabel", type: "string", default: '"Working"', description: "Text read while loading." },
    { name: "icon", type: "ReactNode", description: "Icon before the label." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Press the button" }],
  a11y: [
    "A native button with a visible focus ring.",
    "Loading sets aria-busy and aria-disabled and announces the loading label; the label keeps the width, so nothing jumps.",
    "Disabled uses the native attribute and lower saturation as well as opacity.",
  ],
  reducedMotion: "No lift or squish, and the loading dots fade instead of bouncing.",
  examples: [
    { title: "Tones", Demo: TonesDemo },
    { title: "Save with loading", description: "Loading, then a success tone for a moment.", Demo: SaveDemo },
  ],
};
export default item;
