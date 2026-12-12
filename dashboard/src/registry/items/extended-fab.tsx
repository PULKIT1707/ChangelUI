import { ExtendedFab, type ExtendedFabProps } from "changelui";
import { useRef, useState, type ReactNode, type RefObject } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { label: string; tone: NonNullable<ExtendedFabProps["tone"]>; badge: number; forced: "scroll" | "extended" | "collapsed" };
const defaults: DemoProps = { label: "Compose", tone: "primary", badge: 0, forced: "scroll" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "label", label: "Label", maxLength: 24 },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "surface"] },
  { type: "number", prop: "badge", label: "Badge", min: 0, max: 120, step: 1 },
  { type: "select", prop: "forced", label: "State", options: ["scroll", "extended", "collapsed"] },
];

function Pencil() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
    </svg>
  );
}
function Plus() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

const MAIL = Array.from({ length: 16 }, (_, i) => ({
  from: ["Ana", "Lee", "Priya", "Tom", "Sam", "Noor"][i % 6],
  subject: ["Trip photos", "Invoice 2041", "Lunch Friday?", "Design review notes", "Your order shipped", "Re: roadmap"][i % 6],
}));

function Feed({ boxRef, children }: { boxRef: RefObject<HTMLDivElement | null>; children: ReactNode }) {
  return (
    <div className="relative h-96 w-full max-w-sm overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
      <div ref={boxRef} aria-label="Inbox" className="h-full overflow-y-auto">
        <ul className="m-0 list-none p-0">
          {MAIL.map((m, i) => (
            <li key={i} className="border-b border-pui-border px-4 py-3">
              <p className="m-0 text-sm font-medium text-pui-foreground">{m.from}</p>
              <p className="m-0 text-sm text-pui-muted-foreground">{m.subject}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute bottom-4 right-4">{children}</div>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <Feed boxRef={box}>
        <ExtendedFab
          placement="inline"
          scrollContainer={box}
          icon={<Pencil />}
          label={props.label || "Compose"}
          tone={props.tone}
          badge={props.badge}
          extended={props.forced === "scroll" ? undefined : props.forced === "extended"}
        />
      </Feed>
      <p className="m-0 text-xs text-pui-muted-foreground">Scroll the inbox down to tuck the label away, up to bring it back.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <ExtendedFab placement="inline" icon={<Pencil />} label="Compose" extended tabIndex={-1} />
    </div>
  );
}

function States() {
  const [n, setN] = useState(3);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ExtendedFab placement="inline" icon={<Plus />} label="New task" extended />
      <ExtendedFab placement="inline" icon={<Plus />} label="New task" extended={false} />
      <ExtendedFab placement="inline" tone="surface" icon={<Pencil />} label="Drafts" badge={n} extended onClick={() => setN((v) => v + 1)} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ExtendedFab\n  icon={<PencilIcon />}\n  label="${p.label}"${p.tone !== "primary" ? `\n  tone="${p.tone}"` : ""}${p.badge ? `\n  badge={${p.badge}}` : ""}${p.forced !== "scroll" ? `\n  extended={${p.forced === "extended"}}` : ""}\n  onClick={compose}\n/>`,
  propsTable: propDocs<ExtendedFabProps>()([
    { name: "icon", type: "ReactNode", required: true, description: "Always visible." },
    { name: "label", type: "string", required: true, description: "Shown while extended; always the accessible name." },
    { name: "extended", type: "boolean", description: "Forces the state; undefined follows scrolling." },
    { name: "collapseOnScroll", type: "boolean", default: "true", description: "Collapse on scroll down, expand on scroll up or at the top." },
    { name: "scrollContainer", type: "RefObject<HTMLElement | null>", description: "Scroll box to watch; default the window." },
    { name: "placement", type: '"inline" | "bottom-right" | "bottom-left" | "bottom-center"', default: '"bottom-right"', description: "Fixed corner, or inline in the flow." },
    { name: "badge", type: "number", description: "Count on the icon; hidden at 0, 99+ above 99." },
    { name: "tone", type: '"primary" | "surface"', default: '"primary"', description: "Filled or surface style." },
  ]),
  keyboard: [{ keys: "Tab / Enter", action: "Focus extends the label; Enter runs the action" }],
  a11y: [
    "The label stays the accessible name while collapsed, with the badge count appended.",
    "Keyboard focus re-extends it so the visible label matches what's announced.",
    "Fixed placements respect the device safe area.",
  ],
  reducedMotion: "The label appears and disappears without the width animation or press scale.",
  examples: [{ title: "States", description: "Extended, collapsed, and a surface tone with a badge (click it).", Demo: States }],
};
export default item;
