import { CurtainReveal, type CurtainRevealProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { trigger: string; delay: number; duration: number; title: string };
const defaults: DemoProps = { trigger: "mount", delay: 0.4, duration: 1.2, title: "Spring Collection" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "trigger", label: "Trigger", options: ["mount", "inView", "scroll"] },
  { type: "number", prop: "delay", label: "Delay (s)", min: 0, max: 3, step: 0.1 },
  { type: "number", prop: "duration", label: "Duration (s)", min: 0.4, max: 3, step: 0.1 },
  { type: "text", prop: "title", label: "Caption", maxLength: 40 },
];

function Stage({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center gap-3 overflow-hidden bg-pui-muted text-center text-pui-foreground ${compact ? "h-28 p-3" : "h-80 p-8"}`}
    >
      <svg aria-hidden="true" viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-0 size-full opacity-60">
        <path d="M0 150 C80 110 140 170 220 130 S340 90 400 120 V200 H0Z" fill="var(--pui-primary)" opacity="0.25" />
        <path d="M0 170 C90 140 170 190 260 160 S360 140 400 150 V200 H0Z" fill="var(--pui-info)" opacity="0.3" />
        <circle cx="320" cy="56" r="26" fill="var(--pui-warning)" opacity="0.55" />
      </svg>
      <p className={`relative m-0 font-semibold tracking-tight ${compact ? "text-sm" : "text-3xl"}`}>Linen and light</p>
      {compact ? null : (
        <>
          <p className="relative m-0 max-w-sm text-sm text-pui-muted-foreground">
            Twelve pieces cut from washed linen, made for long afternoons. Available in store and online from Friday.
          </p>
          <a
            href="#shop"
            onClick={(e) => e.preventDefault()}
            className="relative inline-flex h-9 items-center rounded-full bg-pui-foreground px-4 text-sm font-medium text-pui-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
          >
            Shop the collection
          </a>
        </>
      )}
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <CurtainReveal
        key={`${props.trigger}-${props.delay}-${props.duration}`}
        trigger={props.trigger as CurtainRevealProps["trigger"]}
        delay={props.delay}
        duration={props.duration}
        caption={props.title || undefined}
        className="w-full rounded-pui-xl border border-pui-border"
      >
        <Stage />
      </CurtainReveal>
      {props.trigger === "scroll" ? (
        <p className="m-0 text-center text-xs text-pui-muted-foreground">Scroll the page: the curtains follow scroll progress.</p>
      ) : null}
    </div>
  );
}

function Mini() {
  return (
    <CurtainReveal aria-hidden="true" trigger="mount" delay={0.8} className="w-44 rounded-pui-md">
      <Stage compact />
    </CurtainReveal>
  );
}

/** Opening-night card with a velvet look via curtainClassName. */
function VelvetDemo() {
  return (
    <CurtainReveal
      caption="Tonight"
      delay={0.6}
      duration={1.6}
      curtainClassName="bg-pui-danger text-pui-danger-foreground"
      className="w-full rounded-pui-xl border border-pui-border"
    >
      <div className="flex h-56 flex-col items-center justify-center gap-2 bg-pui-background p-6 text-center">
        <p className="m-0 text-xs uppercase tracking-[0.3em] text-pui-muted-foreground">Live at the Orpheum</p>
        <p className="m-0 text-2xl font-semibold text-pui-foreground">The Late Quartet</p>
        <p className="m-0 text-sm text-pui-muted-foreground">Doors 7:30 pm · Seats from $28</p>
      </div>
    </CurtainReveal>
  );
}

/** Product launch frame revealed on first view, neutral curtains. */
function LaunchDemo() {
  return (
    <CurtainReveal
      trigger="inView"
      caption="v4.0"
      curtainClassName="bg-pui-foreground text-pui-background"
      className="w-full rounded-pui-xl border border-pui-border"
    >
      <div className="grid h-56 grid-cols-3 gap-3 bg-pui-background p-5">
        {["Faster sync", "Offline mode", "Shared spaces"].map((t, i) => (
          <div key={t} className="flex flex-col justify-end rounded-pui-lg bg-pui-muted p-3">
            <span className="text-2xl font-semibold text-pui-foreground tabular-nums">{["3x", "100%", "∞"][i]}</span>
            <span className="text-xs text-pui-muted-foreground">{t}</span>
          </div>
        ))}
      </div>
    </CurtainReveal>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<CurtainReveal${props.trigger !== "inView" ? ` trigger="${props.trigger}"` : ""}${props.title ? ` caption="${props.title}"` : ""}${props.delay !== 0.3 ? ` delay={${props.delay}}` : ""}${props.duration !== 1.1 ? ` duration={${props.duration}}` : ""}>\n  <HeroMedia />\n</CurtainReveal>`,
  propsTable: propDocs<CurtainRevealProps>()([
    { name: "trigger", type: '"inView" | "mount" | "scroll"', default: '"inView"', description: "When the curtains part; scroll ties them to scroll progress." },
    { name: "delay", type: "number", default: "0.3", description: "Seconds before parting (timed triggers)." },
    { name: "duration", type: "number", default: "1.1", description: "Seconds the parting takes (timed triggers)." },
    { name: "caption", type: "ReactNode", description: "Decorative title printed across the seam that splits with the curtains." },
    { name: "curtainClassName", type: "string", description: "Class for both panels; defaults to the primary color." },
    { name: "container", type: "RefObject<HTMLElement | null>", description: "Scroll box for trigger=\"scroll\"; the window by default." },
  ]),
  a11y: [
    "The curtains are aria-hidden and ignore the pointer, so the content is readable and clickable from the start.",
    "The caption is decorative: put any heading that matters inside the content.",
  ],
  reducedMotion: "No curtains are drawn; the content shows right away.",
  examples: [
    { title: "Velvet", description: "Danger-colored panels and a slower part for an event card.", Demo: VelvetDemo },
    { title: "Launch", description: "Neutral curtains that part when the frame scrolls into view.", Demo: LaunchDemo },
  ],
};

export default item;
