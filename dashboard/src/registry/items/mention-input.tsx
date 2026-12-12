import {
  Avatar,
  Button,
  MentionInput,
  parseMentions,
  type Mention,
  type MentionInputProps,
  type MentionItem,
  type MentionTrigger,
} from "changelui";
import { useMemo, useState, type ReactNode } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  placeholder: string;
  submitOnEnter: boolean;
  maxRows: number;
  tone: "primary" | "info" | "success" | "warning";
};

const defaults: DemoProps = { placeholder: "Leave a comment…", submitOnEnter: true, maxRows: 6, tone: "primary" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "placeholder", label: "Placeholder", maxLength: 40 },
  { type: "boolean", prop: "submitOnEnter", label: "Enter sends" },
  { type: "number", prop: "maxRows", label: "Max rows", min: 2, max: 12, step: 1 },
  { type: "select", prop: "tone", label: "@ token tone", options: ["primary", "info", "success", "warning"] },
];

const TEAM: { id: string; name: string; role: string; handle: string }[] = [
  { id: "u_priya", name: "Priya Patel", role: "Design lead", handle: "priya" },
  { id: "u_marcus", name: "Marcus Chen", role: "Frontend", handle: "mchen" },
  { id: "u_sofia", name: "Sofía Romero", role: "Product manager", handle: "sofia" },
  { id: "u_jonas", name: "Jonas Berg", role: "Backend", handle: "jberg" },
  { id: "u_amara", name: "Amara Okafor", role: "QA", handle: "amara" },
  { id: "u_lena", name: "Lena Fischer", role: "Copywriter", handle: "lena" },
  { id: "u_kenji", name: "Kenji Watanabe", role: "Data", handle: "kenji" },
  { id: "u_team", name: "design-team", role: "Group · 6 people", handle: "design" },
];

const people: MentionItem[] = TEAM.map((p) => ({
  id: p.id,
  label: p.name,
  description: `${p.role} · @${p.handle}`,
  keywords: [p.handle],
  icon: <Avatar name={p.name} size="xs" />,
}));

function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const commands: MentionItem[] = [
  { id: "assign", label: "assign", description: "Assign the issue to someone", icon: <Glyph d="M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M22 11h-6" /> },
  { id: "label", label: "label", description: "Add a label", icon: <Glyph d="M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4zM7 7h.01" /> },
  { id: "due", label: "due", description: "Set a due date", icon: <Glyph d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2" /> },
  { id: "estimate", label: "estimate", description: "Estimate in points", icon: <Glyph d="M12 20V10M18 20V4M6 20v-4" /> },
  { id: "close", label: "close", description: "Close the issue", icon: <Glyph d="M20 6 9 17l-5-5" /> },
];

/** Plain text with mentions tinted, for posted comments. */
function RenderMentions({ value }: { value: string }) {
  const { text, mentions } = parseMentions(value);
  const parts: ReactNode[] = [];
  let at = 0;
  for (const m of mentions) {
    parts.push(text.slice(at, m.start));
    parts.push(
      <span key={m.start} className="rounded-[4px] bg-pui-primary/12 px-0.5 font-medium text-pui-primary-text">
        {text.slice(m.start, m.end)}
      </span>,
    );
    at = m.end;
  }
  parts.push(text.slice(at));
  return <p className="text-sm leading-6 whitespace-pre-wrap text-pui-foreground">{parts}</p>;
}

function ValuePanel({ value, mentions }: { value: string; mentions: readonly Mention[] }) {
  return (
    <div className="grid gap-2 rounded-pui-lg border border-dashed border-pui-border bg-pui-muted/40 p-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-pui-foreground">Value out</span>
        <span className="text-pui-muted-foreground">{mentions.length === 1 ? "1 mention" : `${mentions.length} mentions`}</span>
      </div>
      <code className="block rounded-pui-md bg-pui-background px-2 py-1.5 font-mono text-[0.6875rem] leading-5 break-all text-pui-muted-foreground">{value || "(empty)"}</code>
      {mentions.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {mentions.map((m) => (
            <li key={`${m.start}-${m.id}`} className="inline-flex items-center gap-1 rounded-pui-full border border-pui-border bg-pui-background px-2 py-0.5 text-[0.6875rem] text-pui-foreground">
              <span className="font-medium">
                {m.trigger}
                {m.label}
              </span>
              <span className="text-pui-muted-foreground">→ {m.id}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

const SEED_VALUE = "Can @[Priya Patel](u_priya) check the empty-cart copy before Friday? @[Marcus Chen](u_marcus) has the build.";

function Preview({ props }: { props: DemoProps }) {
  const triggers = useMemo<Record<string, MentionTrigger>>(
    () => ({
      "@": { label: "People", items: people, tone: props.tone },
      "/": { label: "Commands", items: commands, startOfLine: true, tone: "success" },
    }),
    [props.tone],
  );
  const [value, setValue] = useState(SEED_VALUE);
  const [posted, setPosted] = useState<string[]>([]);
  const detail = parseMentions(value);
  const send = () => {
    if (!detail.text.trim()) return false;
    setPosted((p) => [...p, value]);
    setValue("");
  };
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4 shadow-pui-sm">
        <div className="flex items-center gap-2 text-xs text-pui-muted-foreground">
          <span className="rounded-pui-sm bg-pui-muted px-1.5 py-0.5 font-mono text-pui-foreground">SHOP-142</span>
          Checkout: empty cart state
        </div>
        {posted.map((p, i) => (
          <div key={i} className="flex gap-2.5">
            <Avatar name="You" size="sm" />
            <div className="min-w-0 rounded-pui-lg bg-pui-muted/60 px-3 py-2">
              <RenderMentions value={p} />
            </div>
          </div>
        ))}
        <MentionInput
          aria-label="Comment"
          value={value}
          onValueChange={setValue}
          triggers={triggers}
          placeholder={props.placeholder}
          maxRows={props.maxRows}
          submitOnEnter={props.submitOnEnter}
          onSubmit={send}
          footer={
            <>
              <span className="truncate text-xs text-pui-muted-foreground">
                <kbd className="font-sans font-semibold text-pui-foreground">@</kbd> mention · <kbd className="font-sans font-semibold text-pui-foreground">/</kbd> command at line start ·{" "}
                {props.submitOnEnter ? "Enter sends" : "⌘/Ctrl + Enter sends"}
              </span>
              <Button size="sm" className="ms-auto" disabled={!detail.text.trim()} onClick={send}>
                Comment
              </Button>
            </>
          }
        />
      </div>
      <ValuePanel value={value} mentions={detail.mentions} />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <MentionInput aria-label="Comment" defaultValue="Ping @[Priya Patel](u_priya) about /[due](due) dates" minRows={2} triggers={{ "@": { items: people }, "/": { items: commands, tone: "success" } }} />
    </div>
  );
}

const FILES = [
  "src/checkout/cart.tsx",
  "src/checkout/empty-cart.tsx",
  "src/checkout/summary.tsx",
  "src/lib/currency.ts",
  "src/lib/format-price.ts",
  "docs/checkout.md",
  "tests/checkout/cart.test.tsx",
  "package.json",
];

/** Server-side search: "#" waits on a fake 350ms request and shows Searching… meanwhile. */
function searchFiles(query: string): Promise<MentionItem[]> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      const q = query.toLowerCase();
      resolve(
        FILES.filter((f) => f.toLowerCase().includes(q)).map((f) => ({
          id: f,
          label: f.split("/").pop() ?? f,
          description: f,
          icon: <Glyph d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6" />,
        })),
      );
    }, 350);
  });
}

function AgentPromptDemo() {
  const [value, setValue] = useState("Refactor #[empty-cart.tsx](src/checkout/empty-cart.tsx) to use the shared currency helper");
  const triggers = useMemo<Record<string, MentionTrigger>>(
    () => ({
      "#": { label: "Files", items: searchFiles, tone: "info", emptyText: "No files match" },
      "/": {
        label: "Modes",
        startOfLine: true,
        tone: "warning",
        items: [
          { id: "plan", label: "plan", description: "Write a plan first" },
          { id: "fix", label: "fix", description: "Fix and run the tests" },
          { id: "explain", label: "explain", description: "Explain, don't edit" },
        ],
      },
    }),
    [],
  );
  const files = parseMentions(value).mentions.filter((m) => m.trigger === "#");
  return (
    <div className="flex w-full flex-col gap-2">
      <MentionInput
        aria-label="Prompt"
        value={value}
        onValueChange={setValue}
        triggers={triggers}
        minRows={3}
        placeholder="Ask the agent… # adds a file"
        className="rounded-pui-xl bg-pui-surface"
        footer={<span className="text-xs text-pui-muted-foreground">{files.length ? `Context: ${files.map((f) => f.label).join(", ")}` : "No files in context"}</span>}
      />
    </div>
  );
}

function FormDemo() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="flex w-full flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(String(new FormData(e.currentTarget).get("note") ?? ""));
      }}
    >
      <label htmlFor="handoff-note" className="text-sm font-medium text-pui-foreground">
        Handoff note
      </label>
      <MentionInput
        id="handoff-note"
        name="note"
        defaultValue="Over to @[Jonas Berg](u_jonas) for the API part."
        triggers={{ "@": { label: "People", items: people } }}
        minRows={2}
      />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" variant="outline" tone="neutral">
          Submit form
        </Button>
        {sent !== null ? <code className="min-w-0 truncate font-mono text-[0.6875rem] text-pui-muted-foreground">note={sent}</code> : null}
      </div>
    </form>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [value, setValue] = useState("");\n\n<MentionInput\n  aria-label="Comment"\n  value={value}\n  onValueChange={(markup, { text, mentions }) => setValue(markup)}\n  triggers={{\n    "@": { label: "People", items: people${props.tone !== "primary" ? `, tone: "${props.tone}"` : ""} },\n    "/": { label: "Commands", items: commands, startOfLine: true },\n    "#": { label: "Files", items: (query) => api.searchFiles(query) },\n  }}${props.maxRows !== 8 ? `\n  maxRows={${props.maxRows}}` : ""}${props.submitOnEnter ? "" : "\n  submitOnEnter={false}"}\n  onSubmit={({ value, mentions }) => post(value, mentions)}\n  placeholder="${props.placeholder}"\n/>\n\n// value: "Can @[Priya Patel](u_priya) check this?"\nparseMentions(value).mentions; // [{ trigger: "@", id: "u_priya", label: "Priya Patel", start: 4, end: 16 }]`,
  propsTable: propDocs<MentionInputProps>()([
    { name: "triggers", type: "Record<string, MentionTrigger>", required: true, description: "Per trigger character: items (array or (query) => items | Promise), label, startOfLine, tone, limit, emptyText." },
    { name: "value", type: "string", description: "Plain text with trigger[label](id) for each mention (or defaultValue)." },
    { name: "onValueChange", type: "(value, { text, mentions }) => void", description: "Markup plus the visible text and parsed mentions with offsets." },
    { name: "onSubmit", type: "({ value, text, mentions }) => void | false", description: "Enter (or Mod+Enter); return false to keep the text." },
    { name: "submitOnEnter", type: "boolean", default: "true", description: "When false, Enter adds a line and Mod+Enter sends." },
    { name: "minRows", type: "number", default: "2", description: "Starting height in lines." },
    { name: "maxRows", type: "number", default: "8", description: "Grows with the text up to this, then scrolls." },
    { name: "footer", type: "ReactNode", description: "Row inside the field under the text (hints, buttons)." },
    { name: "name", type: "string", description: "Hidden input with the markup for native forms." },
    { name: "id", type: "string", description: "Goes to the textarea (as do aria-label / labelledby / describedby and the ref)." },
    { name: "disabled", type: "boolean", default: "false", description: "Also readOnly and invalid." },
  ]),
  keyboard: [
    { keys: "@ / # (any trigger)", action: "Opens the menu at the caret; keep typing to filter" },
    { keys: "↑ / ↓", action: "Choose a suggestion" },
    { keys: "Enter or Tab", action: "Insert it as a token (plus a space)" },
    { keys: "Escape", action: "Close the menu and keep the text" },
    { keys: "Backspace / Delete", action: "Removes a whole token next to the caret" },
    { keys: "← / →", action: "Jump over a token" },
    { keys: "⌘Z / Ctrl+Z", action: "Native undo, tokens included" },
    { keys: "Enter / Shift+Enter", action: "Send (with onSubmit) / new line" },
  ],
  a11y: [
    "A native textarea, so screen readers, spellcheck, IME and autofill work as usual.",
    "aria-autocomplete, aria-controls and aria-activedescendant point at the suggestion listbox; focus never leaves the field.",
    "A polite status says how many suggestions there are and what was inserted.",
    "Tokens are tinted, not bolded, so wrapping matches the text exactly.",
  ],
  reducedMotion: "The menu fades in without scaling and the highlight jumps instead of sliding.",
  examples: [
    { title: "Agent prompt with #files", description: "Async file search shows Searching… while the request runs; / picks a mode at line start.", Demo: AgentPromptDemo },
    { title: "In a native form", description: "name renders a hidden input with the markup.", Demo: FormDemo },
  ],
};

export default item;
