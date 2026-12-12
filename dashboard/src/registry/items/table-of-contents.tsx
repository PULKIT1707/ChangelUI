import { TableOfContents, type TableOfContentsProps, type TocItem } from "changelui";
import { useId, useRef } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { showProgress: boolean; nested: boolean; title: string };
const defaults: DemoProps = { showProgress: true, nested: true, title: "On this page" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "title", label: "Title", maxLength: 30 },
  { type: "boolean", prop: "showProgress", label: "Progress + back to top" },
  { type: "boolean", prop: "nested", label: "Nested items" },
];

const SECTIONS: { key: string; label: string; level: 1 | 2 }[] = [
  { key: "install", label: "Installation", level: 1 },
  { key: "npm", label: "With npm", level: 2 },
  { key: "cdn", label: "From a CDN", level: 2 },
  { key: "theme", label: "Theming", level: 1 },
  { key: "tokens", label: "Design tokens", level: 2 },
  { key: "dark", label: "Dark mode", level: 2 },
  { key: "ssr", label: "Server rendering", level: 1 },
  { key: "faq", label: "FAQ", level: 1 },
];

function Article({ nested, showProgress, title, compact = false }: DemoProps & { compact?: boolean }) {
  const base = useId().replace(/:/g, "");
  const box = useRef<HTMLDivElement>(null);
  const visible = SECTIONS.filter((s) => nested || s.level === 1);
  const items: TocItem[] = visible.map((s) => ({ id: `${base}-${s.key}`, label: s.label, level: s.level }));
  return (
    <div className="grid h-[26rem] w-full max-w-3xl grid-cols-[1fr_12rem] gap-6 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
      <div ref={box} aria-label="Article" className="overflow-y-auto px-6 py-5">
        {SECTIONS.map((s) => {
          const H = s.level === 1 ? "h3" : "h4";
          return (
            <section key={s.key} className="mb-6">
              <H id={`${base}-${s.key}`} className={"m-0 mb-2 font-semibold text-pui-foreground outline-hidden " + (s.level === 1 ? "text-lg" : "text-base")}>
                {s.label}
              </H>
              <p className="m-0 text-sm leading-6 text-pui-muted-foreground">
                {compact
                  ? "A short paragraph about this topic."
                  : `Notes on ${s.label.toLowerCase()}: what to set up, the defaults that work for most apps, and the one or two settings worth changing before you ship. Each step lists the command to run and how to check it worked.`}
              </p>
              {compact ? null : (
                <p className="m-0 mt-2 text-sm leading-6 text-pui-muted-foreground">
                  If something looks off, compare your config with the example project and check the browser console for warnings.
                </p>
              )}
            </section>
          );
        })}
      </div>
      <div className="py-5 pr-4">
        <TableOfContents items={items} scrollContainer={box} title={title} showProgress={showProgress} offset={20} />
      </div>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return <Article {...props} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-48">
      <TableOfContents
        showProgress={false}
        items={[
          { id: "mini-a", label: "Installation" },
          { id: "mini-b", label: "With npm", level: 2 },
          { id: "mini-c", label: "Theming" },
          { id: "mini-d", label: "FAQ" },
        ]}
      />
    </div>
  );
}

function Flat() {
  return <Article nested={false} showProgress={false} title="Contents" compact />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<TableOfContents\n  items={[\n    { id: "install", label: "Installation" },${p.nested ? `\n    { id: "npm", label: "With npm", level: 2 },` : ""}\n    { id: "theme", label: "Theming" },\n  ]}${p.title !== "On this page" ? `\n  title="${p.title}"` : ""}\n  offset={64}${p.showProgress ? "" : "\n  showProgress={false}"}\n/>`,
  propsTable: propDocs<TableOfContentsProps>()([
    { name: "items", type: "TocItem[]", required: true, description: "Heading ids, labels and levels (1 to 3)." },
    { name: "title", type: "ReactNode", default: '"On this page"', description: "Label above the list; names the nav." },
    { name: "offset", type: "number", default: "16", description: "Space above a heading after a jump, e.g. a sticky header's height." },
    { name: "scrollContainer", type: "RefObject<HTMLElement | null>", description: "Scroll box holding the headings; default the window." },
    { name: "updateHash", type: "boolean", default: "false", description: "Write #id to the URL on click." },
    { name: "showProgress", type: "boolean", default: "true", description: "Reading progress line and Back to top." },
    { name: "onNavigate", type: "(id: string) => void", description: "Called after a jump." },
  ]),
  keyboard: [{ keys: "Tab / Enter", action: "Jump to a section; focus moves to its heading" }],
  a11y: [
    "A nav labelled by its title; the current section has aria-current=location.",
    "Jumping moves focus to the heading, so keyboard and screen reader users continue from there.",
    "Real links with #id hrefs still work if JavaScript fails.",
  ],
  reducedMotion: "Jumps are instant and the indicator moves without a spring.",
  examples: [{ title: "Flat list", description: "Top-level sections only, without progress.", Demo: Flat, wide: true }],
};
export default item;
