import { EditorTabs, type EditorTab, type EditorTabsProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { pinned: boolean; allowNew: boolean; many: boolean };
const defaults: DemoProps = { pinned: true, allowNew: true, many: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "pinned", label: "Pinned tab" },
  { type: "boolean", prop: "allowNew", label: "New tab button" },
  { type: "boolean", prop: "many", label: "Many tabs (overflow)" },
];

const FileGlyph = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5" />
  </svg>
);
const base: EditorTab[] = [
  { id: "readme", title: "README.md", description: "docs/README.md", icon: <FileGlyph /> },
  { id: "app", title: "app.tsx", description: "src/app.tsx", icon: <FileGlyph />, dirty: true },
  { id: "router", title: "router.ts", description: "src/router.ts", icon: <FileGlyph /> },
  { id: "styles", title: "index.css", description: "src/index.css", icon: <FileGlyph />, dirty: true },
];
const extra: EditorTab[] = ["billing.ts", "invoice-table.tsx", "use-session.ts", "pricing.json", "auth-guard.tsx", "seed.sql"].map((t) => ({
  id: t,
  title: t,
  description: `src/${t}`,
  icon: <FileGlyph />,
}));

const preview: Record<string, string> = {
  readme: "# Project\n\nInstall, then start the app.",
  app: "export function App() {\n  return <Shell />;\n}",
  router: 'export const routes = ["/", "/settings"];',
  styles: '@import "tailwindcss";',
  inbox: "Pinned: team inbox",
};

function Editor({ props }: { props: DemoProps }) {
  const [tabs, setTabs] = useState<EditorTab[]>(() => [
    ...(props.pinned ? [{ id: "inbox", title: "Inbox", pinned: true }] : []),
    ...base,
    ...(props.many ? extra : []),
  ]);
  const [active, setActive] = useState("app");
  const [count, setCount] = useState(1);
  const current = tabs.find((t) => t.id === active);
  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-pui-xl border border-pui-border">
      <EditorTabs
        tabs={tabs}
        value={active}
        onValueChange={setActive}
        onClose={(id) => setTabs((list) => list.filter((t) => t.id !== id))}
        onNew={
          props.allowNew
            ? () => {
                const id = `untitled-${count}`;
                setCount((c) => c + 1);
                setTabs((list) => [...list, { id, title: `Untitled-${count}`, icon: <FileGlyph />, dirty: true }]);
                setActive(id);
              }
            : undefined
        }
      >
        <pre className="m-0 h-48 overflow-auto p-4 font-mono text-sm text-pui-surface-foreground">
          {current ? (preview[current.id] ?? `// ${current.title}`) : "No open files"}
        </pre>
      </EditorTabs>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return <Editor key={`${props.pinned}-${props.many}`} props={props} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-44 border-b border-pui-border bg-pui-muted/40 text-[0.6rem] text-pui-muted-foreground">
      <span className="border-e border-pui-border px-2 py-1.5">README</span>
      <span className="relative flex items-center gap-1 border-e border-pui-border bg-pui-surface px-2 py-1.5 font-medium text-pui-surface-foreground">
        <span className="absolute inset-x-0 top-0 h-0.5 bg-pui-primary" />
        app.tsx
        <span className="size-1.5 rounded-pui-full bg-current" />
      </span>
      <span className="px-2 py-1.5">router.ts</span>
    </div>
  );
}

function QueryDemo() {
  const [tabs, setTabs] = useState<EditorTab[]>([
    { id: "q1", title: "Weekly revenue", dirty: true },
    { id: "q2", title: "Churned accounts" },
    { id: "q3", title: "Signups by source" },
  ]);
  return (
    <div className="mx-auto w-full max-w-xl overflow-hidden rounded-pui-xl border border-pui-border">
      <EditorTabs label="Saved queries" tabs={tabs} defaultValue="q1" onClose={(id) => setTabs((l) => l.filter((t) => t.id !== id))}>
        <p className="m-0 p-4 text-sm text-pui-muted-foreground">Middle-click a tab or press Delete on a focused tab to close it.</p>
      </EditorTabs>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<EditorTabs\n  tabs={tabs} // { id, title, icon?, dirty?, pinned?, description? }[]\n  value={active}\n  onValueChange={setActive}\n  onClose={(id) => setTabs((t) => t.filter((x) => x.id !== id))}${p.allowNew ? "\n  onNew={openUntitled}" : ""}\n>\n  <Editor file={active} />\n</EditorTabs>`,
  propsTable: propDocs<EditorTabsProps>()([
    { name: "tabs", type: "EditorTab[]", required: true, description: "Open tabs; pinned ones are shown first." },
    { name: "value", type: "string", description: "Active tab id (with onValueChange)." },
    { name: "defaultValue", type: "string", default: "first tab", description: "Initial active tab." },
    { name: "onValueChange", type: "(id: string) => void", description: "Called on click, arrows, the all-tabs menu and when the active tab closes." },
    { name: "onClose", type: "(id: string, tab: EditorTab) => void", description: "Remove the tab here; the active tab has already moved to its neighbor." },
    { name: "onNew", type: "() => void", description: "Shows a New tab button." },
    { name: "children", type: "ReactNode", description: "Active tab content, rendered in a tabpanel." },
    { name: "label", type: "string", default: '"Open documents"', description: "Accessible name of the tab list." },
    { name: "labels", type: "Partial<Record<…, string>>", description: "Override any label (translations)." },
  ]),
  keyboard: [
    { keys: "← →", action: "Move to and open the previous or next tab" },
    { keys: "Home End", action: "First or last tab" },
    { keys: "Delete", action: "Close the focused tab" },
    { keys: "Middle click", action: "Close a tab" },
  ],
  a11y: [
    "A real tablist with roving tabindex and automatic activation; the panel is labelled by the active tab.",
    "Unsaved tabs are named “<title>, unsaved changes”; pinned tabs keep their full title as the accessible name.",
    "Close buttons are named “Close <title>” and stay out of the Tab order; Delete closes from the keyboard.",
  ],
  reducedMotion: "The active indicator jumps instead of sliding and the strip scrolls without smoothing.",
  examples: [{ title: "Saved queries, no icons", description: "Plain text tabs in a data tool.", Demo: QueryDemo }],
};
export default item;
