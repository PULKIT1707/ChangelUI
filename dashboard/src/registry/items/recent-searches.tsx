import { RecentSearches, type RecentSearchesProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { maxRecent: number; suggestions: boolean; placeholder: string };
const defaults: DemoProps = { maxRecent: 6, suggestions: true, placeholder: "Search products" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "maxRecent", label: "Max recent", min: 1, max: 10, step: 1 },
  { type: "boolean", prop: "suggestions", label: "Suggestions" },
  { type: "text", prop: "placeholder", label: "Placeholder", maxLength: 40 },
];

const RECENT = ["running shoes", "rain jacket", "trail socks"];
const SUGGESTIONS = [
  "running shoes women",
  "running belt",
  "rain cover for backpack",
  "rain jacket men",
  "trail running vest",
  "thermal base layer",
  "water bottle insulated",
  "wool socks",
];

function Preview({ props }: { props: DemoProps }) {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="flex h-96 w-full max-w-md flex-col gap-3">
      <RecentSearches
        defaultRecent={RECENT}
        suggestions={props.suggestions ? SUGGESTIONS : undefined}
        maxRecent={props.maxRecent}
        placeholder={props.placeholder}
        label="Search products"
        onSearch={setLast}
      />
      <p className="m-0 text-sm text-pui-muted-foreground">
        {last ? (
          <>
            Results for <span className="font-medium text-pui-foreground">“{last}”</span>
          </>
        ) : (
          "Focus the field to see recent searches."
        )}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-56 flex-col gap-1 rounded-pui-lg border border-pui-border bg-pui-surface p-2 text-xs text-pui-muted-foreground">
      <span className="font-medium">Recent</span>
      {RECENT.map((r) => (
        <span key={r}>↺ {r}</span>
      ))}
    </div>
  );
}

function Persisted() {
  return (
    <div className="flex h-80 w-full max-w-md flex-col gap-2">
      <RecentSearches storageKey="pui-demo-recent-docs" placeholder="Search docs" label="Search docs" suggestions={["install", "theming", "dark mode", "server components", "tailwind setup"]} />
      <p className="m-0 text-xs text-pui-muted-foreground">Starts empty and remembers searches in this browser (localStorage), even after a reload.</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<RecentSearches\n  storageKey="shop-recent"${p.suggestions ? "\n  suggestions={popularQueries}" : ""}${p.maxRecent !== 6 ? `\n  maxRecent={${p.maxRecent}}` : ""}\n  placeholder="${p.placeholder}"\n  onSearch={(q) => router.push(\`/search?q=\${q}\`)}\n/>`,
  propsTable: propDocs<RecentSearchesProps>()([
    { name: "onSearch", type: "(query: string) => void", description: "Runs on Enter or when an option is picked." },
    { name: "defaultRecent", type: "string[]", description: "Starting recent searches, newest first." },
    { name: "onRecentChange", type: "(recent: string[]) => void", description: "Called when the list changes (to sync to a server)." },
    { name: "storageKey", type: "string", description: "Persists recents in localStorage under this key." },
    { name: "suggestions", type: "string[]", description: "Filtered while typing, after matching recents." },
    { name: "maxRecent", type: "number", default: "6", description: "How many recents to keep." },
    { name: "placeholder", type: "string", default: '"Search"', description: "Input placeholder." },
    { name: "label", type: "string", default: '"Search"', description: "Accessible label for the field." },
  ]),
  keyboard: [
    { keys: "↑ / ↓", action: "Move through recents and suggestions" },
    { keys: "Enter", action: "Search the highlighted option or the typed text" },
    { keys: "Delete", action: "Remove the highlighted recent search" },
    { keys: "Esc", action: "Close the list, then clear the field" },
  ],
  a11y: [
    "ARIA combobox with a listbox and aria-activedescendant, so focus stays in the field.",
    "Remove buttons have names like “Remove rain jacket from recent searches”.",
  ],
  reducedMotion: "The list fades in without sliding.",
  examples: [{ title: "Remembered across reloads", description: "Persists to localStorage with storageKey.", Demo: Persisted }],
};
export default item;
