import { ScrollFade, type ScrollFadeProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { fadeSize: number; buttons: boolean; hideScrollbar: boolean };
const defaults: DemoProps = { fadeSize: 48, buttons: true, hideScrollbar: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "fadeSize", label: "Fade size", min: 8, max: 120, step: 4 },
  { type: "boolean", prop: "buttons", label: "Arrow buttons" },
  { type: "boolean", prop: "hideScrollbar", label: "Hide scrollbar" },
];

const TOPICS = ["All", "Design", "Engineering", "Product", "Marketing", "Sales", "Support", "Finance", "People", "Legal", "Security", "Data", "Research", "Operations", "Partnerships"];

function Chips({ active, onPick }: { active: string; onPick: (t: string) => void }) {
  return (
    <div className="flex w-max gap-2 px-1 py-1">
      {TOPICS.map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={active === t}
          onClick={() => onPick(t)}
          className={
            "shrink-0 rounded-pui-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-pui-ring " +
            (active === t
              ? "border-pui-primary bg-pui-primary text-pui-primary-foreground"
              : "border-pui-border bg-pui-surface text-pui-surface-foreground hover:bg-pui-muted")
          }
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [active, setActive] = useState("All");
  return (
    <div className="w-full max-w-md">
      <ScrollFade label="Topics" fadeSize={props.fadeSize} buttons={props.buttons} hideScrollbar={props.hideScrollbar}>
        <Chips active={active} onPick={setActive} />
      </ScrollFade>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56">
      <ScrollFade>
        <Chips active="Design" onPick={() => {}} />
      </ScrollFade>
    </div>
  );
}

/** Vertical: a settings list in a fixed-height panel. */
function VerticalDemo() {
  const rows = ["Profile", "Account", "Notifications", "Appearance", "Language", "Privacy", "Security", "Billing", "Members", "Integrations", "API keys", "Audit log", "Export data", "Danger zone"];
  return (
    <ScrollFade
      orientation="vertical"
      label="Settings sections"
      buttons
      className="mx-auto h-64 w-full max-w-xs rounded-pui-xl border border-pui-border bg-pui-surface"
    >
      <ul className="m-0 list-none p-2">
        {rows.map((r) => (
          <li key={r} className="rounded-pui-md px-3 py-2 text-sm text-pui-surface-foreground hover:bg-pui-muted">
            {r}
          </li>
        ))}
      </ul>
    </ScrollFade>
  );
}

/** Cards on a tinted background: the mask fades to whatever is behind, no matching gradient needed. */
function CardsDemo() {
  const cards = ["Onboarding", "Billing", "Reports", "Webhooks", "Mobile", "Roles", "Exports", "Audit"];
  return (
    <div className="mx-auto w-full max-w-lg rounded-pui-xl bg-gradient-to-br from-pui-primary/15 to-pui-accent/20 p-4">
      <ScrollFade label="Guides" buttons fadeSize={64}>
        <div className="flex w-max gap-3 py-1">
          {cards.map((c, i) => (
            <div key={c} className="w-40 shrink-0 rounded-pui-lg border border-pui-border bg-pui-surface p-3 shadow-pui-sm">
              <div className="text-xs text-pui-muted-foreground">Guide {i + 1}</div>
              <div className="mt-1 text-sm font-semibold text-pui-surface-foreground">{c}</div>
            </div>
          ))}
        </div>
      </ScrollFade>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ScrollFade label="Topics"${p.buttons ? " buttons" : ""}${p.fadeSize !== 48 ? ` fadeSize={${p.fadeSize}}` : ""}${p.hideScrollbar ? "" : " hideScrollbar={false}"}>\n  <div className="flex w-max gap-2">{chips}</div>\n</ScrollFade>`,
  propsTable: propDocs<ScrollFadeProps>()([
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Scroll axis." },
    { name: "fadeSize", type: "number", default: "48", description: "Deepest fade in px; shrinks near each edge." },
    { name: "buttons", type: "boolean", default: "false", description: "Arrows on the sides with more content." },
    { name: "step", type: "number", default: "0.8", description: "Share of the visible size an arrow scrolls." },
    { name: "label", type: "string", description: "Makes the scroller a focusable, named region." },
    { name: "hideScrollbar", type: "boolean", default: "true", description: "Hide the native scrollbar." },
    { name: "viewportClassName", type: "string", description: "Classes for the scrolling element." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Focus the region (with label)" },
    { keys: "← → / ↑ ↓", action: "Scroll natively" },
  ],
  a11y: [
    'With a label the scroller is role="region", named and focusable, so keyboard users can scroll it with the arrow keys.',
    "Arrow buttons are a pointer shortcut and stay out of the tab order; the fade is purely visual (a CSS mask).",
  ],
  reducedMotion: "Arrow presses jump instead of smooth-scrolling.",
  examples: [
    { title: "Vertical list", description: "A fixed-height panel fades at the top only after you scroll.", Demo: VerticalDemo },
    { title: "Any background", description: "The mask fades into a gradient behind it with no matching overlay.", Demo: CardsDemo },
  ],
};
export default item;
