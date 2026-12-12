import { Badge, Button, SelectionToolbar, type SelectionToolbarAction, type SelectionToolbarProps } from "changelui";
import { useEffect, useMemo, useRef, useState, type SVGProps } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  side: NonNullable<SelectionToolbarProps["side"]>;
  showLabels: boolean;
  minLength: number;
  disabled: boolean;
};
const defaults: DemoProps = { side: "top", showLabels: false, minLength: 1, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "side", label: "Side", options: ["top", "bottom"] },
  { type: "boolean", prop: "showLabels", label: "Show labels" },
  { type: "number", prop: "minLength", label: "Min characters", min: 1, max: 20, step: 1 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

function Glyph({ paths, ...props }: SVGProps<SVGSVGElement> & { paths: string[] }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
      {paths.map((p) => (
        <path key={p} d={p} />
      ))}
    </svg>
  );
}
const HighlightGlyph = () => <Glyph paths={["M9 11l-5 5v3h3l5-5", "M15 5l4 4-7 7-4-4z", "M14 20h7"]} />;
const CommentGlyph = () => <Glyph paths={["M4 5h16v11H9l-5 4z", "M8 9.5h8", "M8 12.5h5"]} />;
const LinkGlyph = () => <Glyph paths={["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1", "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"]} />;
const SparkGlyph = () => <Glyph paths={["M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"]} />;
const QuoteGlyph = () => <Glyph paths={["M7 7h4v4c0 3-1.5 5-4 6", "M14 7h4v4c0 3-1.5 5-4 6"]} />;

type Note = { id: number; kind: "highlight" | "comment" | "link" | "ask"; text: string };
const KIND: Record<Note["kind"], { label: string; tone: "warning" | "info" | "neutral" | "primary" }> = {
  highlight: { label: "Highlight", tone: "warning" },
  comment: { label: "Comment", tone: "info" },
  link: { label: "Link copied", tone: "neutral" },
  ask: { label: "Asked AI", tone: "primary" },
};

const HIGHLIGHT = "pui-demo-highlight";
/** Paints ranges with the CSS Custom Highlight API where it exists, so React's DOM is never touched. */
function useRangeHighlights() {
  const ranges = useRef<Range[]>([]);
  useEffect(() => {
    const store = (globalThis.CSS as { highlights?: Map<string, unknown> } | undefined)?.highlights;
    return () => {
      store?.delete(HIGHLIGHT);
    };
  }, []);
  return (range: Range) => {
    const css = globalThis.CSS as { highlights?: Map<string, unknown> } | undefined;
    const Ctor = (globalThis as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
    if (!css?.highlights || !Ctor) return false;
    ranges.current = [...ranges.current, range];
    css.highlights.set(HIGHLIGHT, new Ctor(...ranges.current));
    return true;
  };
}

const ARTICLE = [
  "Seat-based pricing works until a team grows past the plan. Most buyers never read the overage table, so the first invoice after a hiring wave is a surprise and the renewal call starts on the wrong foot.",
  "We moved to pooled usage: every seat adds credits to a shared pool, and the admin sees a forecast two weeks before the pool runs dry. Support tickets about billing dropped by a third in the first quarter.",
  "The remaining complaint is predictability. Finance teams want a ceiling, so the next step is a hard cap with a grace buffer of five percent, announced in the product rather than by email.",
];

function Preview({ props }: { props: DemoProps }) {
  const { showLabels, ...rest } = props;
  const [notes, setNotes] = useState<Note[]>([]);
  const [live, setLive] = useState<string | null>(null);
  const paint = useRangeHighlights();
  const add = (kind: Note["kind"], text: string) => setNotes((list) => [{ id: Date.now() + list.length, kind, text: text.trim() }, ...list].slice(0, 5));
  const actions: SelectionToolbarAction[] = [
      {
        id: "highlight",
        label: "Highlight",
        icon: <HighlightGlyph />,
        showLabel: showLabels,
        onSelect: ({ text, range }) => {
          paint(range);
          add("highlight", text);
        },
      },
      { id: "comment", label: "Comment", icon: <CommentGlyph />, showLabel: showLabels, onSelect: ({ text }) => add("comment", text) },
      {
        id: "link",
        label: "Copy link to text",
        icon: <LinkGlyph />,
        showLabel: showLabels,
        onSelect: ({ text }) => {
          // A text fragment link scrolls the reader straight to this passage.
          const url = `${location.origin}${location.pathname}#:~:text=${encodeURIComponent(text.trim().slice(0, 80))}`;
          void navigator.clipboard?.writeText(url).catch(() => {});
          add("link", text);
        },
      },
      { id: "ask", label: "Ask AI", icon: <SparkGlyph />, showLabel: true, onSelect: ({ text }) => add("ask", text) },
  ];
  return (
    <div className="grid w-full max-w-4xl gap-5 md:grid-cols-[minmax(0,1fr)_16rem]">
      <style>{`::highlight(${HIGHLIGHT}) { background-color: color-mix(in oklab, var(--pui-warning) 38%, transparent); }`}</style>
      <article className="rounded-pui-xl border border-pui-border bg-pui-surface p-6 shadow-pui-sm">
        <p className="mb-1 text-xs font-medium tracking-wide text-pui-muted-foreground uppercase">Pricing memo · 3 min read</p>
        <h3 className="mb-4 text-lg font-semibold tracking-tight text-pui-foreground">Why we pooled seat credits</h3>
        <SelectionToolbar {...rest} actions={actions} onSelectionChange={setLive}>
          <div className="flex flex-col gap-3 text-[15px] leading-7 text-pui-foreground">
            {ARTICLE.map((p) => (
              <p key={p.slice(0, 12)}>{p}</p>
            ))}
          </div>
        </SelectionToolbar>
      </article>
      <aside className="flex flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-muted/40 p-4">
        <div>
          <p className="text-sm font-semibold text-pui-foreground">Your notes</p>
          <p className="text-xs text-pui-muted-foreground">{live ? `Selected: ${live.trim().split(/\s+/).length} words` : "Select any sentence in the memo."}</p>
        </div>
        {notes.length === 0 ? (
          <p className="rounded-pui-lg border border-dashed border-pui-border px-3 py-6 text-center text-xs text-pui-muted-foreground">Highlights, comments and copied links land here.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {notes.map((n) => (
              <li key={n.id} className="flex flex-col gap-1.5 rounded-pui-lg border border-pui-border bg-pui-surface p-2.5">
                <Badge size="sm" variant="soft" tone={KIND[n.kind].tone} className="self-start">
                  {KIND[n.kind].label}
                </Badge>
                <p className="line-clamp-3 border-s-2 border-pui-border ps-2 text-xs leading-5 text-pui-foreground">{n.text}</p>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}

const THREAD = "The export finishes, but the CSV opens with every date shifted by one day. It only happens for teammates in Auckland, so I think the server writes midnight UTC and the sheet reads it as local time.";

function QuoteReplyDemo() {
  const [reply, setReply] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const actions = useMemo<SelectionToolbarAction[]>(
    () => [
      {
        id: "quote",
        label: "Quote reply",
        icon: <QuoteGlyph />,
        showLabel: true,
        onSelect: ({ text }) => {
          setReply((cur) => `${cur}${cur ? "\n" : ""}> ${text.trim()}\n\n`);
          requestAnimationFrame(() => area.current?.focus());
        },
      },
    ],
    [],
  );
  return (
    <div className="flex w-full flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <div className="flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-full bg-pui-info/15 text-xs font-semibold text-pui-info-text" aria-hidden="true">
          MR
        </span>
        <span className="text-sm font-medium text-pui-foreground">Mara Reyes</span>
        <span className="text-xs text-pui-muted-foreground">2h ago</span>
      </div>
      <SelectionToolbar actions={actions} label="Reply actions">
        <p className="text-sm leading-6 text-pui-foreground">{THREAD}</p>
      </SelectionToolbar>
      <label className="flex flex-col gap-1.5 text-xs font-medium text-pui-muted-foreground">
        Reply
        <textarea
          ref={area}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={4}
          placeholder="Select part of the comment to quote it."
          className="resize-none rounded-pui-lg border border-pui-border bg-pui-background p-2.5 font-mono text-xs leading-5 text-pui-foreground outline-none focus-visible:ring-2 focus-visible:ring-pui-ring"
        />
      </label>
    </div>
  );
}

const GLOSSARY: Record<string, string> = {
  idempotent: "Safe to repeat: running it twice has the same effect as running it once.",
  backoff: "Waiting longer after each failed retry, so a struggling service gets room to recover.",
  jitter: "A random offset added to each wait, so many clients do not retry in the same instant.",
};

function DefineDemo() {
  const [answer, setAnswer] = useState<{ term: string; text: string } | null>(null);
  const actions = useMemo<SelectionToolbarAction[]>(
    () => [
      {
        id: "define",
        label: "Define",
        icon: <SparkGlyph />,
        showLabel: true,
        onSelect: ({ text }) => {
          const term = text.trim().toLowerCase().replace(/[^a-z]/g, "");
          setAnswer({ term: text.trim(), text: GLOSSARY[term] ?? "No glossary entry yet. Try idempotent, backoff or jitter." });
        },
      },
      { id: "copy", label: "Copy", showLabel: true, onSelect: ({ text }) => void navigator.clipboard?.writeText(text).catch(() => {}) },
    ],
    [],
  );
  return (
    <div className="flex w-full flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <p className="text-xs text-pui-muted-foreground">
        Editable note: click in it, select with Shift and the arrow keys, then press <kbd className="rounded border border-pui-border px-1 font-mono">Alt+F10</kbd>.
      </p>
      <SelectionToolbar actions={actions} label="Note actions" minLength={3}>
        <div
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Retry policy note"
          className="rounded-pui-lg border border-pui-border bg-pui-background p-3 text-sm leading-6 text-pui-foreground outline-none focus-visible:ring-2 focus-visible:ring-pui-ring"
        >
          Make the upload handler idempotent first. Then retry with exponential backoff and add jitter, so a thousand phones that lost signal together do not hit the API in the same second.
        </div>
      </SelectionToolbar>
      <div aria-live="polite" className="min-h-14 rounded-pui-lg bg-pui-muted/60 px-3 py-2 text-xs leading-5 text-pui-muted-foreground">
        {answer ? (
          <>
            <span className="font-semibold text-pui-foreground">{answer.term}</span>: {answer.text}
            <Button size="sm" variant="link" tone="neutral" className="ms-1 h-auto p-0 text-xs" onClick={() => setAnswer(null)}>
              Clear
            </Button>
          </>
        ) : (
          "Definitions appear here."
        )}
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative w-56 pt-11 text-[11px] leading-5 text-pui-muted-foreground">
      <div className="absolute top-0 left-6 flex items-center gap-0.5 rounded-pui-full bg-pui-foreground p-1 text-pui-background shadow-pui-md">
        {[HighlightGlyph, CommentGlyph, LinkGlyph].map((G, i) => (
          <span key={i} className="grid size-6 place-items-center opacity-80 [&_svg]:size-3.5">
            <G />
          </span>
        ))}
        <span className="flex h-6 items-center gap-1 rounded-pui-full px-2 font-medium [&_svg]:size-3">
          <SparkGlyph /> Ask AI
        </span>
        <span className="absolute -bottom-1 left-16 size-2 rotate-45 bg-pui-foreground" />
      </div>
      Pricing works until a team grows. <span className="rounded-sm bg-pui-primary/25 text-pui-foreground">Every seat adds credits to a shared pool</span>, and admins see a forecast.
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ side, minLength, disabled }) =>
    toJsx<Record<string, unknown>>(
      "SelectionToolbar",
      { side, minLength, disabled },
      { side: "top", minLength: 1, disabled: false },
      "<article>{body}</article>",
    ).replace(
      "<SelectionToolbar",
      `<SelectionToolbar\n  actions={[\n    { id: "quote", label: "Quote", icon: <QuoteIcon />, onSelect: ({ text }) => quote(text) },\n    { id: "comment", label: "Comment", icon: <CommentIcon />, onSelect: ({ text, range }) => comment(text, range) },\n  ]}`,
    ),
  propsTable: propDocs<SelectionToolbarProps>()([
    { name: "actions", type: "SelectionToolbarAction[]", required: true, description: "Buttons: { id, label, icon?, showLabel?, keepOpen?, disabled?, onSelect({ text, range, close }) }." },
    { name: "label", type: "string", default: '"Selection actions"', description: "Accessible name of the toolbar." },
    { name: "side", type: '"top" | "bottom"', default: '"top"', description: "Preferred side of the selection; flips when there is no room." },
    { name: "offset", type: "number", default: "10", description: "Gap between the text and the toolbar in px." },
    { name: "minLength", type: "number", default: "1", description: "Fewest non-space characters that open the toolbar." },
    { name: "disabled", type: "boolean", default: "false", description: "Never open." },
    { name: "announce", type: "string | false", default: '"Selection actions available. Press Alt+F10 to reach them."', description: "Said once when the toolbar appears." },
    { name: "onSelectionChange", type: "(text: string | null) => void", description: "The tracked selection inside the region, or null." },
    { name: "toolbarClassName", type: "string", description: "Classes for the floating toolbar." },
  ]),
  keyboard: [
    { keys: "Shift + Arrows", action: "Select text (editable regions or caret browsing)" },
    { keys: "Alt + F10", action: "Move focus into the toolbar" },
    { keys: "← / →, Home / End", action: "Move between actions" },
    { keys: "Enter / Space", action: "Run the focused action" },
    { keys: "Escape", action: "Hide the toolbar; from inside it, return focus and restore the selection" },
  ],
  a11y: [
    'role="toolbar" with a roving tab stop, so the toolbar is one Tab stop and the arrows move between actions.',
    "A polite status says once that actions are available and how to reach them; moving the selection does not repeat it.",
    "Pointer presses on the toolbar never steal focus or clear the selection; icon-only actions are named by their label.",
  ],
  reducedMotion: "The toolbar fades in place instead of springing up, and jumps between selections instead of gliding.",
  examples: [
    { title: "Quote reply", description: "Select part of a comment and quote it into the reply box.", Demo: QuoteReplyDemo },
    { title: "Keyboard selection", description: "An editable note: Shift and the arrows select, Alt+F10 reaches the toolbar.", Demo: DefineDemo },
  ],
};
export default item;
