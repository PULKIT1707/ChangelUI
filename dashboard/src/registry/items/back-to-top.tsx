import { BackToTop, type BackToTopProps } from "changelui";
import { useRef } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { threshold: number; showProgress: boolean; size: string; label: string };
const defaults: DemoProps = { threshold: 200, showProgress: true, size: "lg", label: "Back to top" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "threshold", label: "Threshold (px)", min: 0, max: 800, step: 50 },
  { type: "boolean", prop: "showProgress", label: "Progress ring" },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "text", prop: "label", label: "Label", maxLength: 30 },
];

const SECTIONS = [
  ["Getting started", "Install the package, add the theme stylesheet and wrap the app in the provider. Every component reads the same tokens, so one theme switch restyles everything."],
  ["Tokens", "Colors, radii, shadows and motion durations are CSS variables. Override them on any element to theme a subtree, such as a marketing section in a darker palette."],
  ["Motion", "Animations use shared springs and easings. Reduced motion is respected everywhere: entrances show their final state and loops stop."],
  ["Accessibility", "Interactive parts have real roles, labels and visible focus. Overlays trap focus and return it to the trigger when they close."],
  ["Server rendering", "The first render matches on the server and the client, so pages hydrate without layout shift or warnings."],
  ["Theming recipes", "Pair a neutral surface with a saturated primary, keep borders subtle, and let shadows carry depth in dark mode."],
] as const;

function Article({ compact = false }: { compact?: boolean }) {
  return (
    <article className="flex flex-col gap-5 p-6 text-pui-foreground">
      <h2 className="m-0 text-xl font-semibold tracking-tight">Handbook</h2>
      {(compact ? SECTIONS.slice(0, 2) : [...SECTIONS, ...SECTIONS]).map(([title, body], i) => (
        <section key={i} className="flex flex-col gap-1.5">
          <h3 className="m-0 text-sm font-semibold">{title}</h3>
          <p className="m-0 text-sm leading-relaxed text-pui-muted-foreground">{body}</p>
        </section>
      ))}
    </article>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label="Handbook, scrollable"
        className="relative h-80 overflow-y-auto rounded-pui-xl border border-pui-border bg-pui-background focus-visible:outline-2 focus-visible:outline-pui-ring"
      >
        <Article />
        <div className="sticky bottom-0 flex justify-end px-4 pb-4">
          <BackToTop
            container={box}
            focusTarget="h2"
            placement="inline"
            threshold={props.threshold}
            showProgress={props.showProgress}
            size={props.size as BackToTopProps["size"]}
            label={props.label || undefined}
          />
        </div>
      </div>
      <p className="m-0 text-center text-xs text-pui-muted-foreground">Scroll the handbook: the button appears and its ring fills.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="relative flex h-28 w-44 items-end justify-end rounded-pui-md border border-pui-border bg-pui-background p-2">
      <div className="absolute inset-x-3 top-3 flex flex-col gap-1.5">
        {[90, 70, 80, 55].map((w, i) => (
          <span key={i} className="h-1.5 rounded-full bg-pui-muted" style={{ width: `${w}%` }} />
        ))}
      </div>
      <span className="relative flex size-9 items-center justify-center rounded-full border-2 border-pui-primary bg-pui-surface text-pui-foreground">
        ↑
      </span>
    </div>
  );
}

/** Sticky placement inside a long changelog panel, focus returning to its heading. */
function ChangelogDemo() {
  const box = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const releases = Array.from({ length: 10 }, (_, i) => `v2.${9 - i}.0`);
  return (
    <div ref={box} tabIndex={0} role="region" aria-label="Changelog, scrollable" className="h-64 overflow-y-auto rounded-pui-xl border border-pui-border bg-pui-surface p-5 focus-visible:outline-2 focus-visible:outline-pui-ring">
      <h3 ref={heading} className="m-0 mb-3 text-base font-semibold text-pui-foreground">Changelog</h3>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {releases.map((v) => (
          <li key={v} className="rounded-pui-lg bg-pui-muted p-3 text-sm">
            <span className="font-mono font-semibold text-pui-foreground">{v}</span>
            <span className="block text-pui-muted-foreground">Faster sync, smaller bundles and a handful of fixes.</span>
          </li>
        ))}
      </ul>
      <BackToTop container={box} focusTarget={heading} placement="sticky" threshold={120} size="md" label="Back to latest release" />
    </div>
  );
}

/** Without the ring: a quiet control for dense reading views. */
function PlainDemo() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} tabIndex={0} role="region" aria-label="Terms, scrollable" className="h-56 overflow-y-auto rounded-pui-xl border border-pui-border bg-pui-background focus-visible:outline-2 focus-visible:outline-pui-ring">
      <Article compact />
      <Article compact />
      <div className="sticky bottom-0 flex justify-end px-4 pb-4">
        <BackToTop container={box} focusTarget="h2" placement="inline" showProgress={false} threshold={80} size="sm" />
      </div>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<BackToTop${props.threshold !== 400 ? ` threshold={${props.threshold}}` : ""}${props.showProgress ? "" : " showProgress={false}"}${props.size !== "lg" ? ` size="${props.size}"` : ""}${props.label && props.label !== "Back to top" ? ` label="${props.label}"` : ""} />`,
  propsTable: propDocs<BackToTopProps>()([
    { name: "threshold", type: "number", default: "400", description: "Pixels scrolled before the button appears." },
    { name: "container", type: "RefObject<HTMLElement | null>", description: "Scroll box to watch and scroll; the window by default." },
    { name: "focusTarget", type: "string | RefObject<HTMLElement | null>", default: '"h1"', description: "Where focus goes after scrolling: a selector or a ref." },
    { name: "label", type: "string", default: '"Back to top"', description: "Accessible name of the icon button." },
    { name: "showProgress", type: "boolean", default: "true", description: "Ring that fills with scroll progress." },
    { name: "placement", type: '"fixed" | "sticky" | "inline"', default: '"fixed"', description: "Viewport corner, sticky in the scroll box, or in normal flow." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"lg"', description: "32, 36 or 44 px." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Scroll to the top and move focus to the target" }],
  a11y: [
    "While hidden the button is aria-hidden and out of the tab order.",
    "After scrolling, focus moves to the first h1 (or focusTarget), so keyboard users start reading at the top instead of on a vanished button.",
    "The progress ring is decorative.",
  ],
  reducedMotion: "Scrolls to the top instantly and appears without sliding.",
  examples: [
    { title: "Changelog", description: "Sticky in a panel, focus returns to the panel heading.", Demo: ChangelogDemo },
    { title: "Plain", description: "No ring, small size, for dense reading views.", Demo: PlainDemo },
  ],
};

export default item;
