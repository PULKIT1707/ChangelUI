import { AssigneePicker, type AssigneePerson, type AssigneePickerProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { compact: boolean; allowUnassigned: boolean; withMe: boolean };
const defaults: DemoProps = { compact: false, allowUnassigned: true, withMe: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "compact", label: "Compact (avatar only)" },
  { type: "boolean", prop: "allowUnassigned", label: "Allow unassigned" },
  { type: "boolean", prop: "withMe", label: "Current user" },
];

const PEOPLE: AssigneePerson[] = [
  { id: "maya", name: "Maya Singh", detail: "Product design", status: "online" },
  { id: "jonas", name: "Jonas Weber", detail: "Frontend", status: "busy" },
  { id: "amara", name: "Amara Okafor", detail: "Backend", status: "online" },
  { id: "hugo", name: "Hugo Laurent", detail: "QA", status: "away" },
  { id: "sofia", name: "Sofía Ramírez", detail: "Support lead", status: "offline" },
  { id: "kai", name: "Kai Nakamura", detail: "Data", status: "online" },
];

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<string | null>("jonas");
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <p className="m-0 text-xs font-medium text-pui-muted-foreground">PRJ-482</p>
      <p className="m-0 text-base font-semibold text-pui-foreground">Checkout button jumps on slow networks</p>
      <div className="grid grid-cols-[96px_1fr] items-center gap-y-2 text-sm">
        <span className="text-pui-muted-foreground">Assignee</span>
        <AssigneePicker
          people={PEOPLE}
          value={value}
          onValueChange={setValue}
          currentUserId={props.withMe ? "maya" : undefined}
          suggestedIds={["jonas", "amara"]}
          allowUnassigned={props.allowUnassigned}
          compact={props.compact}
          className="justify-self-start"
        />
        <span className="text-pui-muted-foreground">Status</span>
        <span className="text-pui-foreground">In progress</span>
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <AssigneePicker people={PEOPLE} defaultValue="maya" tabIndex={-1} />
    </div>
  );
}

function TableCells() {
  const rows = ["Rate limit the export API", "Dark mode for invoices", "Flaky login test", "Update onboarding copy"];
  return (
    <table className="w-full max-w-md border-collapse text-sm text-pui-foreground">
      <tbody>
        {rows.map((r, i) => (
          <tr key={r} className="border-b border-pui-border last:border-b-0">
            <td className="py-2 pr-3">{r}</td>
            <td className="w-10 py-2 text-right">
              <AssigneePicker people={PEOPLE} defaultValue={i === 2 ? null : (PEOPLE[i]?.id ?? null)} compact label={`Assignee for ${r}`} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<AssigneePicker\n  people={members}\n  value={assigneeId}\n  onValueChange={setAssigneeId}${p.withMe ? "\n  currentUserId={me.id}" : ""}\n  suggestedIds={recentAssignees}${p.allowUnassigned ? "" : "\n  allowUnassigned={false}"}${p.compact ? "\n  compact" : ""}\n/>`,
  propsTable: propDocs<AssigneePickerProps>()([
    { name: "people", type: "AssigneePerson[]", required: true, description: "{ id, name, detail?, avatarUrl?, status? }" },
    { name: "value", type: "string | null", description: "Selected id; null is unassigned." },
    { name: "defaultValue", type: "string | null", default: "null", description: "Initial id." },
    { name: "onValueChange", type: "(id: string | null) => void", description: "Called on pick." },
    { name: "currentUserId", type: "string", description: "Adds Assign to me and a (you) tag." },
    { name: "suggestedIds", type: "string[]", description: "Listed first under Suggested." },
    { name: "allowUnassigned", type: "boolean", default: "true", description: "Offer Unassigned." },
    { name: "compact", type: "boolean", default: "false", description: "Avatar-only trigger for tables." },
    { name: "label", type: "string", default: '"Assignee"', description: "Used in the trigger's name." },
    { name: "placeholder", type: "string", default: '"Unassigned"', description: "Text when nobody is assigned." },
    { name: "searchPlaceholder", type: "string", default: '"Search people"', description: "Search field text." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Open from the trigger" },
    { keys: "↑ / ↓ · Home / End", action: "Move through people" },
    { keys: "Enter", action: "Assign and close" },
    { keys: "Esc", action: "Close without changes" },
  ],
  a11y: [
    "The trigger is named \"Assignee: Maya Singh\", so the value is read even in compact mode.",
    "Search is a combobox with aria-activedescendant over a listbox; the current pick is aria-selected.",
    "Focus returns to the trigger after picking.",
  ],
  reducedMotion: "The list fades without scaling.",
  examples: [{ title: "In a table", description: "Compact avatar triggers with their own labels.", Demo: TableCells }],
};
export default item;
