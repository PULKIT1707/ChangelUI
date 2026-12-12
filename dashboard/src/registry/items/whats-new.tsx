import { WhatsNew, WhatsNewList, type WhatsNewEntry, type WhatsNewProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  markReadOnClose: boolean;
  changelog: boolean;
  align: NonNullable<WhatsNewProps["align"]>;
};

const defaults: DemoProps = { markReadOnClose: true, changelog: true, align: "end" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "markReadOnClose", label: "Mark read on close" },
  { type: "boolean", prop: "changelog", label: "Changelog link" },
  { type: "select", prop: "align", label: "Align", options: ["start", "center", "end"] },
];

const ENTRIES: WhatsNewEntry[] = [
  { id: "2025-11-12-bulk", release: "v2.4", date: "Nov 12", tag: "new", title: "Bulk edit for tasks", body: "Select rows and change status, assignee or due date in one go.", href: "#/components/bulk-action-bar" },
  { id: "2025-11-12-search", release: "v2.4", date: "Nov 12", tag: "improved", title: "Search is 3× faster", body: "Results now stream in as you type, even in large workspaces." },
  { id: "2025-11-12-tz", release: "v2.4", date: "Nov 12", tag: "fixed", title: "Due dates respect your time zone", body: "Tasks due at midnight no longer show up a day early." },
  { id: "2025-10-30-views", release: "v2.3", date: "Oct 30", tag: "new", title: "Saved views", body: "Save filters and columns as a tab and share it with your team." },
  { id: "2025-10-30-csv", release: "v2.3", date: "Oct 30", tag: "fixed", title: "CSV export keeps accents", body: "Names like José and Zoë export correctly." },
];

function Preview({ props }: { props: DemoProps }) {
  const [seen, setSeen] = useState<string>(ENTRIES[3]!.id);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div className="flex items-center justify-between rounded-pui-xl border border-pui-border bg-pui-surface px-4 py-2.5">
        <span className="text-sm font-semibold text-pui-foreground">Acme Tasks</span>
        <div className="flex items-center gap-2">
          <WhatsNew
            entries={ENTRIES}
            lastSeenId={seen}
            onSeen={setSeen}
            markReadOnClose={props.markReadOnClose}
            align={props.align}
            changelogHref={props.changelog ? "#/components/whats-new" : undefined}
          />
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-pui-muted-foreground">
        <span>Last seen: {ENTRIES.find((e) => e.id === seen)?.title ?? "nothing yet"}</span>
        <button type="button" onClick={() => setSeen(ENTRIES[3]!.id)} className="rounded-pui-md border border-pui-border px-2 py-0.5 text-xs text-pui-foreground hover:bg-pui-muted">
          Reset to v2.3
        </button>
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface">
      <WhatsNewList entries={ENTRIES.slice(0, 2)} lastSeenId={ENTRIES[1]!.id} />
    </div>
  );
}

/** The list on its own in a sidebar card, with local mark-all-read. */
function InlineDemo() {
  const [seen, setSeen] = useState<string | undefined>(undefined);
  return (
    <div className="w-full max-w-sm overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
      <WhatsNewList entries={ENTRIES} lastSeenId={seen} onMarkAllRead={() => setSeen(ENTRIES[0]!.id)} title="Product updates" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: () =>
    `<WhatsNew\n  entries={entries} // newest first: { id, title, release?, date?, tag?, body?, href? }\n  lastSeenId={user.lastSeenUpdate}\n  onSeen={(id) => saveLastSeen(id)}\n  changelogHref="/changelog"\n/>\n\n// Or without a backend:\n<WhatsNew entries={entries} storageKey="whats-new-seen" />`,
  propsTable: propDocs<WhatsNewProps>()([
    { name: "entries", type: "WhatsNewEntry[]", description: "Newest first. Grouped by release, else by date." },
    { name: "lastSeenId", type: "string", description: "Controlled newest seen id; entries above it are unread." },
    { name: "defaultLastSeenId", type: "string", description: "Uncontrolled start. With nothing, every entry is unread." },
    { name: "onSeen", type: "(id) => void", description: "Called with the newest id after mark all read or close." },
    { name: "storageKey", type: "string", description: "Persist the seen id in localStorage (read after mount)." },
    { name: "markReadOnClose", type: "boolean", default: "true", description: "Closing the panel marks everything read." },
    { name: "open", type: "boolean", description: "Controlled panel state; pair with onOpenChange, or use defaultOpen." },
    { name: "label", type: "string", default: '"What\'s new"', description: "Trigger text." },
    { name: "title", type: "ReactNode", default: '"What\'s new"', description: "Panel heading." },
    { name: "changelogHref", type: "string", description: "Adds a View full changelog link." },
    { name: "align", type: '"start" | "center" | "end"', default: '"end"', description: "Panel alignment to the trigger." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Open the panel" },
    { keys: "Tab", action: "Move through Mark all read and links" },
    { keys: "Escape", action: "Close and return to the button" },
  ],
  a11y: [
    'The trigger is named with the unread count ("What\'s new, 2 unread") and has aria-haspopup=dialog.',
    "Unread entries carry a visually hidden \"(unread)\"; each release is a labelled section with a heading.",
    "The list is a region named by its heading.",
    "An id that is no longer in the list counts as all read, so trimming old entries never relights the dot.",
  ],
  reducedMotion: "The unread dot doesn't pulse and entries appear without the stagger.",
  examples: [{ title: "Inline list", description: "WhatsNewList on its own, with no seen id yet so everything is unread.", Demo: InlineDemo }],
};

export default item;
