import { ReadMore, type ReadMoreProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { lines: number; moreLabel: string; lessLabel: string };
const defaults: DemoProps = { lines: 3, moreLabel: "Read more", lessLabel: "Show less" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "lines", label: "Lines", min: 1, max: 8, step: 1 },
  { type: "text", prop: "moreLabel", label: "More label", maxLength: 24 },
  { type: "text", prop: "lessLabel", label: "Less label", maxLength: 24 },
];

const REVIEW =
  "I bought these for a two-week hiking trip and they held up far better than I expected. The first two days were stiff around the ankle, but after that they were comfortable for twelve-mile days with a full pack. They stayed dry through two creek crossings and an afternoon of steady rain. The laces loosened a few times, so I switched to a double knot. My only real complaint is the weight: they're noticeably heavier than my old trail runners, and I felt it on the long descents. Still, I'd buy them again for anything rocky or wet.";

function Preview({ props }: { props: DemoProps }) {
  return (
    <article className="w-full max-w-md rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <div className="mb-2 flex items-center justify-between">
        <p className="m-0 text-sm font-semibold text-pui-foreground">Sturdy and dry, a bit heavy</p>
        <span className="text-xs text-pui-muted-foreground">★★★★☆</span>
      </div>
      <ReadMore {...props} contentClassName="text-sm leading-6">
        {REVIEW}
      </ReadMore>
      <p className="m-0 mt-3 text-xs text-pui-muted-foreground">Dana R. · Verified purchase · 2 weeks ago</p>
    </article>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56">
      <ReadMore lines={2} contentClassName="text-xs leading-5">
        {REVIEW}
      </ReadMore>
    </div>
  );
}

function Mixed() {
  return (
    <ul className="m-0 grid w-full max-w-md list-none gap-3 p-0">
      {[
        "Fits true to size.",
        "Great for wide feet. I usually need a wide size, but the regular fit worked thanks to the roomy toe box. The heel cup is snug, so no slipping on climbs, and the tongue is padded enough that tight lacing doesn't dig in. After a month of daily walks they still look new.",
        "Arrived a day early, well packed.",
      ].map((text) => (
        <li key={text} className="rounded-pui-lg border border-pui-border p-3">
          <ReadMore lines={2} contentClassName="text-sm leading-6">
            {text}
          </ReadMore>
        </li>
      ))}
    </ul>
  );
}

function Bio() {
  return (
    <div className="flex w-full max-w-sm items-start gap-3">
      <span aria-hidden="true" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-pui-primary/15 text-sm font-semibold text-pui-primary-text">
        MK
      </span>
      <div className="min-w-0">
        <p className="m-0 text-sm font-semibold text-pui-foreground">Mira Kovač</p>
        <ReadMore lines={1} moreLabel="More" lessLabel="Less" contentClassName="text-sm text-pui-muted-foreground">
          Product designer working on maps and offline-first apps. Previously built tools for field researchers, and still collects
          paper trail maps from every park visited.
        </ReadMore>
      </div>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ReadMore${p.lines !== 3 ? ` lines={${p.lines}}` : ""}${p.moreLabel !== "Read more" ? ` moreLabel="${p.moreLabel}"` : ""}${p.lessLabel !== "Show less" ? ` lessLabel="${p.lessLabel}"` : ""}>\n  {review.body}\n</ReadMore>`,
  propsTable: propDocs<ReadMoreProps>()([
    { name: "lines", type: "number", default: "3", description: "Lines shown while collapsed." },
    { name: "expanded", type: "boolean", description: "Controlled state." },
    { name: "defaultExpanded", type: "boolean", default: "false", description: "Initial state when uncontrolled." },
    { name: "onExpandedChange", type: "(expanded: boolean) => void", description: "Called on toggle." },
    { name: "moreLabel", type: "ReactNode", default: '"Read more"', description: "Toggle label while collapsed." },
    { name: "lessLabel", type: "ReactNode", default: '"Show less"', description: "Toggle label while expanded." },
    { name: "contentClassName", type: "string", description: "Classes for the text block." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Expand or collapse" }],
  a11y: [
    "The toggle is a disclosure button with aria-expanded and aria-controls.",
    "Short text that fits shows no toggle at all.",
    "The full text stays in the DOM, so screen readers read all of it.",
  ],
  reducedMotion: "The chevron flips without a spring and collapsing jumps instead of smooth-scrolling.",
  examples: [
    { title: "Only when needed", description: "Short reviews get no toggle; the long one does.", Demo: Mixed },
    { title: "One-line bio", description: "Compact labels in a profile row.", Demo: Bio },
  ],
};
export default item;
