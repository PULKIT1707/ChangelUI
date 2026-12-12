import { MatchHighlight, type MatchHighlightProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { query: string; mode: "words" | "phrase"; ignoreAccents: boolean };
const defaults: DemoProps = { query: "cafe menu", mode: "words", ignoreAccents: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "query", label: "Query", maxLength: 40 },
  { type: "select", prop: "mode", label: "Mode", options: ["words", "phrase"] },
  { type: "boolean", prop: "ignoreAccents", label: "Ignore accents" },
];

const results = [
  { title: "Café Lumière: seasonal menu", body: "Our winter menu brings back the crème brûlée and a new oat flat white." },
  { title: "Menu builder for restaurants", body: "Design a printable café menu in minutes with drag-and-drop sections." },
  { title: "Opening a neighborhood cafe", body: "Permits, suppliers and how to price your first menu without guessing." },
];

function ResultList({ query, mode, ignoreAccents }: DemoProps) {
  return (
    <ul className="m-0 flex w-full list-none flex-col gap-2 p-0">
      {results.map((r) => (
        <li key={r.title} className="rounded-pui-lg border border-pui-border bg-pui-surface px-4 py-3">
          <p className="m-0 text-sm font-semibold text-pui-foreground">
            <MatchHighlight text={r.title} query={query} mode={mode} ignoreAccents={ignoreAccents} />
          </p>
          <p className="m-0 mt-1 text-xs leading-relaxed text-pui-muted-foreground">
            <MatchHighlight text={r.body} query={query} mode={mode} ignoreAccents={ignoreAccents} />
          </p>
        </li>
      ))}
    </ul>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ResultList {...props} />
    </div>
  );
}

function Mini() {
  return (
    <p aria-hidden="true" className="pointer-events-none m-0 text-sm text-pui-foreground">
      <MatchHighlight text="Café Lumière seasonal menu" query="cafe menu" />
    </p>
  );
}

function LiveSearch() {
  const [q, setQ] = useState("ann");
  const people = ["Anne Müller", "Jóhanna Sigurðardóttir", "Joanna Banks", "Hannah Ng", "Brianna Oduya"];
  const shown = people.filter((p) => p.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="flex w-64 flex-col gap-2">
      <input
        aria-label="Search people"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="h-9 rounded-pui-md border border-pui-input bg-pui-background px-3 text-sm text-pui-foreground outline-none focus-visible:ring-2 focus-visible:ring-pui-ring"
      />
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-sm text-pui-foreground">
        {shown.map((p) => (
          <li key={p} className="rounded-pui-md px-2 py-1.5 hover:bg-pui-muted">
            <MatchHighlight text={p} query={q} />
          </li>
        ))}
        {shown.length === 0 ? <li className="px-2 py-1.5 text-xs text-pui-muted-foreground">No people match</li> : null}
      </ul>
    </div>
  );
}

function CustomMark() {
  return (
    <p className="m-0 max-w-xs text-sm leading-relaxed text-pui-foreground">
      <MatchHighlight
        text="Error: connection timed out after 30s while contacting the payments API. Retrying the connection."
        query={["connection", "timed out"]}
        markClassName="[--pui-highlight:color-mix(in_oklab,var(--pui-danger)_22%,transparent)] font-semibold"
      />
    </p>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) => `<MatchHighlight text={result.title} query={query}${p.mode !== "words" ? ` mode="${p.mode}"` : ""}${p.ignoreAccents ? "" : " ignoreAccents={false}"} />`,
  propsTable: propDocs<MatchHighlightProps>()([
    { name: "text", type: "string", required: true, description: "The text to show." },
    { name: "query", type: "string | string[]", required: true, description: "What was typed, or explicit terms." },
    { name: "mode", type: '"words" | "phrase"', default: '"words"', description: "Each word anywhere, or the exact phrase." },
    { name: "ignoreAccents", type: "boolean", default: "true", description: "cafe matches café." },
    { name: "caseSensitive", type: "boolean", default: "false", description: "Match case exactly." },
    { name: "minLength", type: "number", default: "1", description: "Ignore shorter words." },
    { name: "markClassName", type: "string", description: "Classes for each mark; set --pui-highlight to recolor." },
  ]),
  a11y: [
    "Matches are real <mark> elements, so assistive tech can expose them as highlighted.",
    "The text itself is unchanged; only wrappers are added.",
  ],
  reducedMotion: "Marks appear without the highlighter sweep.",
  examples: [
    { title: "Live filter", description: "Accent-insensitive: try \"johanna\".", Demo: LiveSearch },
    { title: "Custom color and terms", description: "An array of terms with a danger tint for logs.", Demo: CustomMark },
  ],
};
export default item;
