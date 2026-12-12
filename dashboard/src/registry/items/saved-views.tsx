import { Badge, SavedViews, type SavedView, type SavedViewsProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  showCounts: boolean;
  allowEdit: boolean;
};

const defaults: DemoProps = { showCounts: true, allowEdit: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "showCounts", label: "Counts" },
  { type: "boolean", prop: "allowEdit", label: "Rename, delete, default" },
];

type Filters = { status: string; assignee: string };
type View = SavedView & { filters: Filters };

const ISSUES = [
  { title: "Checkout times out on slow cards", status: "Open", assignee: "me" },
  { title: "Dark mode chart legend contrast", status: "Open", assignee: "Ana" },
  { title: "Invite emails land in spam", status: "In review", assignee: "me" },
  { title: "CSV export drops time zone", status: "Done", assignee: "Leo" },
  { title: "Search ignores accents", status: "Open", assignee: "Leo" },
  { title: "Avatar upload rejects HEIC", status: "In review", assignee: "Ana" },
];

const match = (f: Filters) => ISSUES.filter((i) => (f.status === "Any" || i.status === f.status) && (f.assignee === "Anyone" || i.assignee === f.assignee));

const INITIAL: View[] = [
  { id: "all", name: "All issues", locked: true, filters: { status: "Any", assignee: "Anyone" } },
  { id: "mine", name: "Assigned to me", filters: { status: "Any", assignee: "me" } },
  { id: "review", name: "In review", filters: { status: "In review", assignee: "Anyone" } },
  { id: "open-leo", name: "Leo's open", filters: { status: "Open", assignee: "Leo" } },
];

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-2 text-xs text-pui-muted-foreground">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-8 rounded-pui-md border border-pui-input bg-pui-surface px-2 text-sm text-pui-foreground">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [views, setViews] = useState<View[]>(INITIAL);
  const [active, setActive] = useState("mine");
  const [defaultId, setDefaultId] = useState("mine");
  const saved = views.find((v) => v.id === active) ?? views[0]!;
  const [filters, setFilters] = useState<Filters>(saved.filters);
  const dirty = filters.status !== saved.filters.status || filters.assignee !== saved.filters.assignee;
  const rows = match(filters);
  const select = (id: string) => {
    setActive(id);
    setFilters((views.find((v) => v.id === id) ?? views[0]!).filters);
  };
  const edit = props.allowEdit;
  return (
    <div className="w-full max-w-3xl rounded-pui-xl border border-pui-border bg-pui-surface">
      <div className="px-4 pt-2">
        <SavedViews
          views={views.map((v) => ({ ...v, count: props.showCounts ? (v.id === active ? rows.length : match(v.filters).length) : undefined }))}
          value={active}
          onValueChange={select}
          dirty={dirty}
          defaultViewId={defaultId}
          onDefaultViewChange={edit ? setDefaultId : undefined}
          onSave={(id) => setViews((vs) => vs.map((v) => (v.id === id ? { ...v, filters } : v)))}
          onSaveAs={(name) => {
            const id = `v${Date.now()}`;
            setViews((vs) => [...vs, { id, name, filters }]);
            setActive(id);
            return id;
          }}
          onReset={() => setFilters(saved.filters)}
          onRename={edit ? (id, name) => setViews((vs) => vs.map((v) => (v.id === id ? { ...v, name } : v))) : undefined}
          onDelete={edit ? (id) => setViews((vs) => vs.filter((v) => v.id !== id)) : undefined}
        />
      </div>
      <div className="flex flex-wrap gap-4 border-b border-pui-border px-4 py-3">
        <Select label="Status" value={filters.status} options={["Any", "Open", "In review", "Done"]} onChange={(status) => setFilters((f) => ({ ...f, status }))} />
        <Select label="Assignee" value={filters.assignee} options={["Anyone", "me", "Ana", "Leo"]} onChange={(assignee) => setFilters((f) => ({ ...f, assignee }))} />
      </div>
      <ul className="m-0 list-none divide-y divide-pui-border p-0">
        {rows.map((r) => (
          <li key={r.title} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
            <span className="text-pui-foreground">{r.title}</span>
            <span className="flex items-center gap-2 text-xs text-pui-muted-foreground">
              {r.assignee}
              <Badge tone={r.status === "Done" ? "success" : r.status === "Open" ? "info" : "warning"} size="sm">
                {r.status}
              </Badge>
            </span>
          </li>
        ))}
        {rows.length === 0 ? <li className="px-4 py-6 text-center text-sm text-pui-muted-foreground">No issues match these filters.</li> : null}
      </ul>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80">
      <SavedViews views={INITIAL.slice(0, 3).map((v, i) => ({ ...v, count: [42, 7, 3][i] }))} defaultValue="mine" dirty />
    </div>
  );
}

/** Built-in views only: no editing, just switching, with a dirty state and Reset. */
function ReadOnlyDemo() {
  const [dirty, setDirty] = useState(true);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <SavedViews
        views={[
          { id: "inbox", name: "Inbox", count: 128 },
          { id: "flagged", name: "Flagged", count: 9 },
          { id: "sent", name: "Sent" },
        ]}
        dirty={dirty}
        onReset={() => setDirty(false)}
        onValueChange={() => setDirty(false)}
      />
      <button type="button" onClick={() => setDirty(true)} className="self-start rounded-pui-md border border-pui-border px-2.5 py-1 text-xs text-pui-foreground hover:bg-pui-muted">
        Change a filter
      </button>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: () =>
    `<SavedViews\n  views={views} // { id, name, count?, locked? }[]\n  value={viewId}\n  onValueChange={applyView}\n  dirty={!isEqual(filters, savedFilters)}\n  onSave={(id) => saveView(id, filters)}\n  onSaveAs={(name) => createView(name, filters)}\n  onReset={() => setFilters(savedFilters)}\n  onRename={renameView}\n  onDelete={deleteView}\n  defaultViewId={defaultId}\n  onDefaultViewChange={setDefaultId}\n/>`,
  propsTable: propDocs<SavedViewsProps>()([
    { name: "views", type: "SavedView[]", description: "{ id, name, count?, locked? }; locked views can't be renamed or deleted." },
    { name: "value", type: "string", description: "Controlled active view id." },
    { name: "defaultValue", type: "string", description: "Uncontrolled start view; falls back to defaultViewId, then the first view." },
    { name: "onValueChange", type: "(id) => void", description: "Apply the view's saved filters here." },
    { name: "dirty", type: "boolean", default: "false", description: "The table differs from the active view's saved state." },
    { name: "onSave", type: "(id) => void", description: "Overwrite the active view (hidden for locked views)." },
    { name: "onSaveAs", type: "(name) => string | void", description: "Create a view; return its id to switch to it." },
    { name: "onReset", type: "() => void", description: "Discard unsaved changes." },
    { name: "onRename", type: "(id, name) => void", description: "Enables double-click, F2 and the Rename menu item." },
    { name: "onDelete", type: "(id) => void", description: "Enables Delete view; selection moves to the default view." },
    { name: "defaultViewId", type: "string", description: "Starred view that opens by default." },
    { name: "onDefaultViewChange", type: "(id) => void", description: "Enables Set as default." },
    { name: "label", type: "string", default: '"Saved views"', description: "Accessible name of the tab list." },
  ]),
  keyboard: [
    { keys: "← / →, Home / End", action: "Switch views" },
    { keys: "F2 or double-click", action: "Rename the focused view" },
    { keys: "Enter / Escape", action: "Save or cancel a name" },
    { keys: "↑ / ↓, Escape", action: "Move through or close the view options menu" },
  ],
  a11y: [
    "Views are a tablist with roving focus; the active tab's name includes \"unsaved changes\" when dirty.",
    "The options button has aria-haspopup and aria-expanded; its menu items use role=menuitem and aria-disabled.",
    "Rename and Save as new use labelled inputs and return focus to the tab afterwards.",
  ],
  reducedMotion: "The active underline jumps instead of sliding, and the Save group appears without the slide.",
  examples: [{ title: "Read-only views", description: "No editing callbacks: switch and reset only.", Demo: ReadOnlyDemo }],
};

export default item;
