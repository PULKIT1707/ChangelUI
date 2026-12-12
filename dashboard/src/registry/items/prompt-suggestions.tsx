import { PromptSuggestions, Textarea, type PromptSuggestionGroup, type PromptSuggestionsProps } from "changelui";
import { useRef, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { limit: number; title: string };
const defaults: DemoProps = { limit: 4, title: "Try asking" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "limit", label: "Per page", min: 2, max: 6, step: 2 },
  { type: "text", prop: "title", label: "Title", maxLength: 30 },
];
const groups: PromptSuggestionGroup[] = [
  {
    id: "write",
    label: "Write",
    suggestions: [
      "Draft a friendly follow-up email to [client name] about the overdue invoice",
      "Turn these meeting notes into 5 action items: [paste notes]",
      "Write a product update announcing [feature] for non-technical users",
      "Rewrite this paragraph to sound more confident: [paste text]",
      "Suggest 10 subject lines for a newsletter about [topic]",
      "Summarize [paste a link] in 3 bullet points",
    ],
  },
  {
    id: "code",
    label: "Code",
    suggestions: [
      "Explain what this regex matches: [paste regex]",
      "Convert this callback code to async/await: [paste code]",
      "Write unit tests for a function that [describe behavior]",
      "Why does this SQL query run slowly? [paste query]",
    ],
  },
  {
    id: "plan",
    label: "Plan",
    suggestions: [
      "Plan a 3-day trip to [city] on a budget",
      "Make a weekly study schedule for [subject] with 5 hours a week",
      "Break down launching [project] into milestones",
      "Compare [option A] and [option B] in a table",
    ],
  },
];
function ChatDemo({ props }: { props: DemoProps }) {
  const [draft, setDraft] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <div className="text-center">
        <h3 className="m-0 text-xl font-semibold text-pui-foreground">What can I help with?</h3>
      </div>
      <PromptSuggestions
        groups={groups}
        limit={props.limit}
        title={props.title || null}
        onPick={(text, pick) => {
          setDraft(text);
          requestAnimationFrame(() => {
            const el = area.current;
            if (!el) return;
            el.focus();
            if (pick.slot) el.setSelectionRange(pick.slot.start, pick.slot.end);
          });
        }}
      />
      <Textarea ref={area} aria-label="Message" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask anything" />
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  return <ChatDemo props={props} />;
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none grid w-44 grid-cols-2 gap-1.5">
      {["Draft an email to", "Summarize", "Plan a trip to", "Explain"].map((t, i) => (
        <span key={t} className="rounded-pui-md border border-pui-border bg-pui-surface px-1.5 py-1 text-[0.6rem] text-pui-surface-foreground">
          {t} {i % 2 === 0 ? <span className="rounded-pui-sm bg-pui-primary/12 px-0.5 text-pui-primary">…</span> : null}
        </span>
      ))}
    </div>
  );
}
function SingleDemo() {
  const [picked, setPicked] = useState("");
  return (
    <div className="flex flex-col gap-3">
      <PromptSuggestions
        title="Ask about this dashboard"
        groups={[{ id: "data", label: "Data questions", suggestions: ["Why did signups drop last week?", "Which plan churns the most?", "Forecast revenue for [next quarter]", "Show top 5 accounts by usage"] }]}
        onPick={(t) => setPicked(t)}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">Picked: {picked || "nothing yet"}</p>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<PromptSuggestions\n  groups={groups}${p.limit !== 4 ? `\n  limit={${p.limit}}` : ""}\n  onPick={(text, { slot }) => {\n    setDraft(text);\n    if (slot) textarea.setSelectionRange(slot.start, slot.end);\n  }}\n/>`,
  propsTable: propDocs<PromptSuggestionsProps>()([
    { name: "groups", type: "PromptSuggestionGroup[]", required: true, description: "Topics ({ id, label, icon?, suggestions }). Wrap fill-in parts in [brackets]." },
    { name: "onPick", type: "(text, { text, slot?, group }) => void", description: "Clean text plus the first fill-in range for selection." },
    { name: "limit", type: "number", default: "4", description: "Suggestions per page; More ideas pages through the rest." },
    { name: "defaultGroup", type: "string", description: "Initially selected topic." },
    { name: "title", type: "ReactNode | null", default: '"Try asking"', description: "Line above the tabs; null hides it." },
    { name: "labels", type: "Partial<Record<…, string>>", description: "Override “More ideas” and the tab list name." },
  ]),
  keyboard: [
    { keys: "← →", action: "Switch topic" },
    { keys: "Home / End", action: "First or last topic" },
    { keys: "Tab, Enter", action: "Reach and pick a suggestion" },
  ],
  a11y: [
    "Topics are a tablist with roving focus; suggestions are buttons in a list inside the tab panel.",
    "Fill-in parts are styled but read as plain text, so the button name matches what lands in the composer.",
  ],
  reducedMotion: "Suggestions fade in without rising, and the active-tab pill jumps instead of sliding.",
  examples: [{ title: "Single topic", description: "No tabs when there is only one group.", Demo: SingleDemo }],
};
export default item;
