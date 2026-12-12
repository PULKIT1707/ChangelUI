import { ChromaGrid, type ChromaGridItem, type ChromaGridProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { radius: number; columns: "2" | "3" | "4" };
const defaults: DemoProps = { radius: 280, columns: "3" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "radius", label: "Spotlight radius", min: 100, max: 700, step: 20 },
  { type: "select", prop: "columns", label: "Columns", options: ["2", "3", "4"] },
];

const avatar = (hue: number, initials: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 80% 62%)"/><stop offset="1" stop-color="hsl(${(hue + 50) % 360} 75% 45%)"/></linearGradient></defs><rect width="160" height="120" fill="url(#g)"/><circle cx="80" cy="52" r="22" fill="rgba(255,255,255,.85)"/><rect x="44" y="80" width="72" height="40" rx="20" fill="rgba(255,255,255,.85)"/><text x="80" y="60" font-family="sans-serif" font-size="16" font-weight="700" text-anchor="middle" fill="hsl(${hue} 60% 30%)">${initials}</text></svg>`,
  )}`;

const team: ChromaGridItem[] = [
  { title: "Maya Chen", subtitle: "Head of design", meta: "@maya", image: avatar(330, "MC"), accent: "var(--pui-chart-1)", href: "#maya" },
  { title: "Leo Garcia", subtitle: "Staff engineer", meta: "@leo", image: avatar(200, "LG"), accent: "var(--pui-chart-2)", href: "#leo" },
  { title: "Priya Nair", subtitle: "Product lead", meta: "@priya", image: avatar(140, "PN"), accent: "var(--pui-chart-3)", href: "#priya" },
  { title: "Sam Okafor", subtitle: "Research", meta: "@sam", image: avatar(30, "SO"), accent: "var(--pui-chart-4)", href: "#sam" },
  { title: "Iris Novak", subtitle: "Brand", meta: "@iris", image: avatar(270, "IN"), accent: "var(--pui-chart-5)", href: "#iris" },
  { title: "Tom Berg", subtitle: "Platform", meta: "@tom", image: avatar(170, "TB"), accent: "var(--pui-primary)", href: "#tom" },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-3xl">
      <ChromaGrid items={team} radius={props.radius} columns={Number(props.columns) as ChromaGridProps["columns"]} />
    </div>
  );
}

const work: ChromaGridItem[] = [
  { title: "Tidal", subtitle: "Brand system", meta: "2026", accent: "var(--pui-chart-2)" },
  { title: "Fernweh", subtitle: "Travel app", meta: "2025", accent: "var(--pui-chart-3)" },
  { title: "Nocturne", subtitle: "Music player", meta: "2025", accent: "var(--pui-chart-5)" },
  { title: "Kiln", subtitle: "Ceramics shop", meta: "2024", accent: "var(--pui-chart-4)" },
];

function PortfolioDemo() {
  return (
    <div className="dark w-full rounded-pui-xl border border-pui-border bg-pui-background p-5">
      <ChromaGrid items={work} columns={4} radius={200} />
    </div>
  );
}

function Mini() {
  return (
    <div className="w-56">
      <ChromaGrid items={team.slice(0, 2).map((t) => ({ title: t.title, subtitle: t.subtitle, accent: t.accent }))} columns={2} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ radius, columns }) =>
    toJsx<Record<string, unknown>>("ChromaGrid", { radius, columns: Number(columns) }, { radius: 280, columns: 3 }).replace(
      "<ChromaGrid",
      "<ChromaGrid items={team}",
    ),
  propsTable: propDocs<ChromaGridProps>()([
    { name: "items", type: "ChromaGridItem[]", default: "required", description: "Cards: title, subtitle, image, imageAlt, href, accent, meta." },
    { name: "columns", type: "2 | 3 | 4", default: "3", description: "Columns from the sm breakpoint up." },
    { name: "radius", type: "number", default: "280", description: "Radius in px of the colour spotlight (80..800)." },
  ]),
  a11y: [
    "A real list of cards; cards with href are links.",
    "Keyboard focus shows the focused card in full colour with a focus ring.",
    "Grayscale is visual only: text keeps its contrast.",
  ],
  reducedMotion: "Colour follows the pointer with no easing.",
  examples: [{ title: "Dark portfolio", description: "Four text-only cards with accent gradients.", Demo: PortfolioDemo, wide: true }],
};
export default item;
