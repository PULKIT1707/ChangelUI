import { TiltMarquee, type TiltMarqueeProps } from "changelui";
import type { ReactNode } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { tilt: number; speed: number; rows: number; pauseOnHover: boolean };
const defaults: DemoProps = { tilt: 20, speed: 40, rows: 4, pauseOnHover: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "tilt", label: "Tilt (deg)", min: 0, max: 45, step: 1 },
  { type: "number", prop: "speed", label: "Seconds per loop", min: 10, max: 90, step: 5 },
  { type: "number", prop: "rows", label: "Rows", min: 1, max: 6, step: 1 },
  { type: "boolean", prop: "pauseOnHover", label: "Pause on hover" },
];
const BRANDS = ["Northwind", "Lumen", "Quanta", "Halcyon", "Verdant", "Orbital", "Cobalt", "Fable", "Kestrel", "Meridian", "Tandem", "Solace"];
function Logo({ name, i }: { name: string; i: number }) {
  return (
    <span className="flex h-14 items-center gap-2 rounded-pui-lg border border-pui-border bg-pui-surface px-5 text-base font-semibold text-pui-surface-foreground shadow-pui-sm">
      <span aria-hidden="true" className="size-5 rounded-full" style={{ background: `var(--pui-chart-${(i % 8) + 1})` }} />
      {name}
    </span>
  );
}
function logoRows(count: number): ReactNode[][] {
  return Array.from({ length: count }, (_, r) => BRANDS.map((_, i) => BRANDS[(i + r * 5) % BRANDS.length]!).map((name, i) => <Logo key={name} name={name} i={i + r} />));
}
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-4xl">
      <TiltMarquee aria-label="Teams using the product" rows={logoRows(props.rows)} tilt={props.tilt} speed={props.speed} pauseOnHover={props.pauseOnHover} />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-full">
      <TiltMarquee rows={logoRows(3)} height="7rem" gap="0.5rem" />
    </div>
  );
}
const QUOTES = [
  ["Shipped our redesign in a week.", "Ana, Lumen"],
  ["The settings page wrote itself.", "Ravi, Quanta"],
  ["Our users noticed the polish.", "Mei, Fable"],
  ["Dark mode just worked.", "Tom, Cobalt"],
  ["Fewer tickets, happier team.", "Ines, Orbital"],
  ["Accessible by default, finally.", "Kofi, Tandem"],
] as const;
/** A testimonial wall: cards with quotes, three rows, a gentler tilt. */
function TestimonialsDemo() {
  const card = ([quote, who]: readonly [string, string]) => (
    <figure key={who} className="m-0 flex w-64 flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-4 shadow-pui-md">
      <blockquote className="m-0 text-sm text-pui-surface-foreground">“{quote}”</blockquote>
      <figcaption className="text-xs text-pui-muted-foreground">{who}</figcaption>
    </figure>
  );
  const rows = [0, 2, 4].map((start) => [...QUOTES.slice(start), ...QUOTES.slice(0, start)].map(card));
  return <TiltMarquee aria-label="What customers say" rows={rows} tilt={12} speed={55} height="18rem" />;
}
/** A screenshot showcase: image tiles on a steep plane. */
function ScreensDemo() {
  const rows = [0, 1, 2].map((r) =>
    SCENES.map((scene, i) => (
      <img key={scene.name} src={landscape(scene, i + r * 3, 320, 200)} alt={i === 0 && r === 0 ? "Product screenshots" : ""} className="block h-28 w-44 rounded-pui-lg border border-pui-border object-cover shadow-pui-md" />
    )),
  );
  return <TiltMarquee aria-label="Screenshots" rows={rows} tilt={32} speed={30} height="20rem" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<TiltMarquee\n  aria-label="Teams using the product"\n  rows={[logosA, logosB, logosC]} // ReactNode[][]${props.tilt !== 20 ? `\n  tilt={${props.tilt}}` : ""}${props.speed !== 40 ? `\n  speed={${props.speed}}` : ""}${props.pauseOnHover ? "" : "\n  pauseOnHover={false}"}\n/>`,
  propsTable: propDocs<TiltMarqueeProps>()([
    { name: "rows", type: "ReactNode[][]", description: "One array of items per row. Rows alternate direction." },
    { name: "tilt", type: "number", default: "20", description: "Tilt of the plane in degrees; 0 lays it flat." },
    { name: "speed", type: "number", default: "40", description: "Seconds per loop of the first row; other rows are staggered." },
    { name: "gap", type: "string", default: '"1rem"', description: "CSS length between items and rows." },
    { name: "pauseOnHover", type: "boolean", default: "true", description: "Pause every row while the pointer or focus is inside." },
    { name: "height", type: "string", default: '"22rem"', description: "Height of the visible window." },
  ]),
  a11y: [
    "Each row exposes one copy of its items as a list; the looping duplicates are inert and aria-hidden.",
    "Rows pause while the pointer or keyboard focus is inside, so links and buttons stay easy to hit.",
  ],
  reducedMotion: "The plane lies flat and every item wraps into a still, centered grid.",
  examples: [
    { title: "Testimonials", description: "Quote cards on a gentler tilt.", Demo: TestimonialsDemo },
    { title: "Screenshots", description: "Image tiles on a steep plane.", Demo: ScreensDemo },
  ],
};
export default item;
