import { OverflowToolbar, type OverflowToolbarAction, type OverflowToolbarProps } from "changelui";
import { useState } from "react";
import {
  AlignCenterIcon,
  AlignLeftIcon,
  ArchiveIcon,
  BoldIcon,
  CodeIcon,
  CopyGlyph,
  DownloadIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  PencilIcon,
  StrikeIcon,
  TrashIcon,
  UnderlineIcon,
  UsersIcon,
} from "../../lib/demo-icons";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { width: number; showLabels: boolean; size: NonNullable<OverflowToolbarProps["size"]> };
const defaults: DemoProps = { width: 520, showLabels: false, size: "md" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "width", label: "Toolbar width", min: 160, max: 720, step: 20 },
  { type: "boolean", prop: "showLabels", label: "Show labels" },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
];

type Mark = "bold" | "italic" | "underline" | "strike" | "code";

function useEditorActions() {
  const [marks, setMarks] = useState<Set<Mark>>(() => new Set(["bold"]));
  const [last, setLast] = useState("Bold is on");
  const mark = (id: Mark, label: string, icon: React.ReactNode, priority: number, shortcut?: string): OverflowToolbarAction => ({
    id,
    label,
    icon,
    priority,
    shortcut,
    pressed: marks.has(id),
    onSelect: () => {
      const on = !marks.has(id);
      setMarks((m) => {
        const next = new Set(m);
        if (on) next.add(id);
        else next.delete(id);
        return next;
      });
      setLast(`${label} ${on ? "on" : "off"}`);
    },
  });
  const plain = (id: string, label: string, icon: React.ReactNode, priority: number): OverflowToolbarAction => ({
    id,
    label,
    icon,
    priority,
    onSelect: () => setLast(`${label} clicked`),
  });
  const actions = [
    mark("bold", "Bold", <BoldIcon />, 10, "⌘B"),
    mark("italic", "Italic", <ItalicIcon />, 9, "⌘I"),
    mark("underline", "Underline", <UnderlineIcon />, 4, "⌘U"),
    mark("strike", "Strikethrough", <StrikeIcon />, 1),
    plain("link", "Link", <LinkIcon />, 8),
    plain("list", "Bulleted list", <ListIcon />, 6),
    plain("left", "Align left", <AlignLeftIcon />, 2),
    plain("center", "Align center", <AlignCenterIcon />, 1),
    mark("code", "Inline code", <CodeIcon />, 3),
    plain("image", "Insert image", <ImageIcon />, 5),
  ];
  return { actions, last };
}

function Preview({ props }: { props: DemoProps }) {
  const { actions, last } = useEditorActions();
  const [hidden, setHidden] = useState<string[]>([]);
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <div style={{ width: props.width, maxWidth: "100%" }}>
        <OverflowToolbar actions={actions} label="Formatting" showLabels={props.showLabels} size={props.size} onOverflowChange={setHidden} />
      </div>
      <p className="m-0 text-xs text-pui-muted-foreground">
        {last} · {hidden.length ? `${hidden.length} in More: ${hidden.join(", ")}` : "everything fits"}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex items-center gap-1 rounded-pui-md border border-pui-border bg-pui-surface p-1 [&_svg]:size-3.5">
      {[<BoldIcon key="b" />, <ItalicIcon key="i" />, <LinkIcon key="l" />].map((icon, i) => (
        <span key={i} className={i === 0 ? "grid size-6 place-items-center rounded-pui-sm bg-pui-primary/12 text-pui-primary" : "grid size-6 place-items-center text-pui-foreground"}>
          {icon}
        </span>
      ))}
      <span className="rounded-full bg-pui-primary/12 px-1.5 text-[0.6rem] text-pui-primary">+4</span>
    </div>
  );
}

function RecordDemo() {
  const [log, setLog] = useState("Pick an action");
  const act = (id: string, label: string, icon: React.ReactNode, priority: number, tone?: "danger"): OverflowToolbarAction => ({
    id,
    label,
    icon,
    priority,
    tone,
    onSelect: () => setLog(`${label}: Invoice INV-2041`),
  });
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <OverflowToolbar
        label="Invoice actions"
        showLabels
        size="sm"
        actions={[
          act("edit", "Edit", <PencilIcon />, 10),
          act("share", "Share", <UsersIcon />, 8),
          act("download", "Download PDF", <DownloadIcon />, 7),
          act("duplicate", "Duplicate", <CopyGlyph />, 3),
          act("archive", "Archive", <ArchiveIcon />, 2),
          act("delete", "Delete", <TrashIcon />, 0, "danger"),
        ]}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">{log}</p>
    </div>
  );
}

function NarrowDemo() {
  const { actions } = useEditorActions();
  return (
    <div className="w-56">
      <OverflowToolbar actions={actions} label="Compact formatting" size="sm" showLabels={false} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<OverflowToolbar\n  label="Formatting"\n  actions={[\n    { id: "bold", label: "Bold", icon: <BoldIcon />, priority: 10, pressed: bold, onSelect: toggleBold },\n    { id: "link", label: "Link", icon: <LinkIcon />, priority: 8, onSelect: addLink },\n    { id: "strike", label: "Strikethrough", icon: <StrikeIcon />, priority: 1, onSelect: toggleStrike },\n  ]}${p.showLabels ? "\n  showLabels" : "\n  showLabels={false}"}${p.size !== "md" ? `\n  size="${p.size}"` : ""}\n/>`,
  propsTable: propDocs<OverflowToolbarProps>()([
    {
      name: "actions",
      type: "OverflowToolbarAction[]",
      required: true,
      description: "{ id, label, icon?, priority?, onSelect?, pressed?, disabled?, tone?, shortcut? }. Higher priority stays visible longer.",
    },
    { name: "label", type: "string", default: '"Toolbar"', description: "Accessible name of the toolbar." },
    { name: "moreLabel", type: "string", default: '"More actions"', description: "Name of the More button; the hidden count is appended." },
    { name: "showLabels", type: "boolean", default: "true", description: "Text next to icons. Icon-only buttons get aria-label and a tooltip." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "Button height." },
    { name: "onOverflowChange", type: "(hidden: string[]) => void", description: "Ids currently in the More menu." },
  ]),
  keyboard: [
    { keys: "← →", action: "Move between buttons, including More" },
    { keys: "Home End", action: "First or last button" },
    { keys: "Enter / ↓ on More", action: "Open the overflow menu" },
  ],
  a11y: [
    "role=toolbar with one tab stop (roving tabindex); toggles use aria-pressed and become checkbox items in the menu.",
    "The More button announces how many actions it holds, e.g. “More actions (3)”.",
  ],
  reducedMotion: "Buttons appear and leave at once; the count badge swaps without sliding.",
  examples: [
    { title: "Record actions", description: "Labelled buttons; Delete has the lowest priority, so it is the first into More.", Demo: RecordDemo },
    { title: "Narrow column", description: "Same editor actions in a 224px sidebar.", Demo: NarrowDemo },
  ],
};
export default item;
