import { BookCover, type BookCoverProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { title: string; author: string; color: string; width: number; thickness: number; angle: number; hoverAngle: number };
const defaults: DemoProps = {
  title: "The Calm Interface",
  author: "Ada Lindqvist",
  color: "var(--pui-primary)",
  width: 200,
  thickness: 30,
  angle: 26,
  hoverAngle: 6,
};
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "title", label: "Title", maxLength: 40 },
  { type: "text", prop: "author", label: "Author", maxLength: 30 },
  { type: "select", prop: "color", label: "Color", options: ["var(--pui-primary)", "var(--pui-chart-2)", "var(--pui-chart-4)", "var(--pui-chart-5)"] },
  { type: "number", prop: "width", label: "Width (px)", min: 100, max: 280, step: 10 },
  { type: "number", prop: "thickness", label: "Thickness (px)", min: 8, max: 60, step: 2 },
  { type: "number", prop: "angle", label: "Rest angle", min: -45, max: 45, step: 1 },
  { type: "number", prop: "hoverAngle", label: "Hover angle", min: -45, max: 45, step: 1 },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="grid w-full place-items-center py-6">
      <BookCover {...props} href="#/effects/book-cover" />
    </div>
  );
}
function Mini() {
  return <BookCover title="Field Notes" width={80} thickness={14} />;
}
const SHELF = [
  { title: "Designing for Trust", author: "R. Osei", color: "var(--pui-chart-1)" },
  { title: "Small Teams, Big Bets", author: "L. Moreau", color: "var(--pui-chart-4)" },
  { title: "The Quiet Launch", author: "K. Tanaka", color: "var(--pui-chart-2)" },
  { title: "Notes on Taste", author: "P. Ruiz", color: "var(--pui-chart-5)" },
];
function ShelfDemo() {
  return (
    <ul aria-label="Reading list" className="m-0 flex list-none flex-wrap items-end justify-center gap-8 border-b-4 border-pui-border p-0 pb-3">
      {SHELF.map((b) => (
        <li key={b.title}>
          <BookCover {...b} width={120} thickness={20} href={`#/effects/book-cover?b=${encodeURIComponent(b.title)}`} />
        </li>
      ))}
    </ul>
  );
}
function DownloadDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 rounded-pui-xl border border-pui-border bg-pui-surface p-6 sm:flex-row">
      <BookCover color="var(--pui-chart-3)" width={130} thickness={18} angle={-20} hoverAngle={0}>
        <span className="flex size-full flex-col justify-end p-3 text-white">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-80">2026 report</span>
          <span className="text-base font-bold leading-tight">State of Remote Design</span>
        </span>
      </BookCover>
      <div className="flex flex-col gap-2">
        <p className="m-0 text-lg font-semibold text-pui-foreground">Free 48-page report</p>
        <p className="m-0 text-sm text-pui-muted-foreground">Survey results from 2,100 designers, with charts you can reuse.</p>
        <a href="#/effects/book-cover" className="mt-1 w-fit rounded-pui-md bg-pui-primary px-4 py-2 text-sm font-semibold text-pui-primary-foreground no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
          Download PDF
        </a>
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
    toJsx<Record<string, unknown>>("BookCover", { ...props, href: "/books/calm" }, { color: "var(--pui-primary)", width: 180, thickness: 28, angle: 26, hoverAngle: 6 }, undefined, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<BookCoverProps>()([
    { name: "title", type: "string", description: "Printed on the default cover and used as the accessible name." },
    { name: "author", type: "string", description: "Author line on the default cover." },
    { name: "src", type: "string", description: "Cover image URL; replaces the typographic cover." },
    { name: "children", type: "ReactNode", description: "Custom cover content; wins over src." },
    { name: "color", type: "string", default: '"var(--pui-primary)"', description: "Cover and spine color." },
    { name: "width", type: "number", default: "180", description: "Cover width in px; height is 1.5x." },
    { name: "thickness", type: "number", default: "28", description: "Spine thickness in px." },
    { name: "angle", type: "number", default: "26", description: "Resting turn in degrees; positive shows the spine." },
    { name: "hoverAngle", type: "number", default: "6", description: "Turn on hover and focus." },
    { name: "href", type: "string", description: "Render the whole book as one link." },
  ]),
  a11y: [
    "With href the book is a single link named 'Title by Author'; without it, a titled book is role=img with that name.",
    "Keyboard focus turns the book the same way hover does, and shows the focus ring.",
  ],
  reducedMotion: "The book stays at its resting angle and does not lift or shine.",
  examples: [
    { title: "Bookshelf", description: "A list of linked books on a shelf.", Demo: ShelfDemo },
    { title: "Report download", description: "Custom cover content, turned the other way.", Demo: DownloadDemo },
  ],
};
export default item;
