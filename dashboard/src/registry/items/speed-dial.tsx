import { SpeedDial, type SpeedDialAction, type SpeedDialProps } from "changelui";
import { useState } from "react";
import { FileIcon, ImageIcon, LinkIcon, MailIcon, PencilIcon, SendIcon, ShieldIcon, UsersIcon } from "../../lib/demo-icons";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  direction: NonNullable<SpeedDialProps["direction"]>;
  labels: NonNullable<SpeedDialProps["labels"]>;
  size: NonNullable<SpeedDialProps["size"]>;
  tone: NonNullable<SpeedDialProps["tone"]>;
};

const defaults: DemoProps = { direction: "up", labels: "always", size: "md", tone: "primary" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "direction", label: "Direction", options: ["up", "down", "left", "right"] },
  { type: "select", prop: "labels", label: "Labels", options: ["always", "hover"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "neutral", "success", "info"] },
];

const createActions: SpeedDialAction[] = [
  { id: "note", label: "New note", hint: "N", icon: <PencilIcon /> },
  { id: "doc", label: "Upload file", icon: <FileIcon /> },
  { id: "photo", label: "Photo", icon: <ImageIcon /> },
  { id: "link", label: "Save a link", hint: "L", icon: <LinkIcon /> },
];

/** Gives the fan enough room on the side it opens towards. */
const stagePad: Record<DemoProps["direction"], string> = {
  up: "items-end justify-end pt-64",
  down: "items-start justify-end pb-64",
  left: "items-center justify-end",
  right: "items-center justify-start",
};

function Preview({ props }: { props: DemoProps }) {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className={`flex min-h-24 w-full rounded-pui-xl border border-dashed border-pui-border p-6 ${stagePad[props.direction]}`}>
        <SpeedDial {...props} defaultOpen actions={createActions} onAction={(a) => setLast(a.label)} />
      </div>
      <p className="m-0 text-center text-sm text-pui-muted-foreground" aria-live="polite">
        {last ? `Picked: ${last}` : "Pick an action, or use the arrow keys from the button."}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex h-56 items-end">
      <SpeedDial size="sm" defaultOpen actions={createActions.slice(0, 3)} />
    </div>
  );
}

/** A phone-sized inbox with the dial in the corner where the thumb is. */
function MobileDemo() {
  const [toast, setToast] = useState<string | null>(null);
  const mail = ["Design review moved to 3pm", "Your March invoice is ready", "New comment on Roadmap Q2", "Welcome to the beta"];
  return (
    <div className="mx-auto w-full max-w-xs overflow-hidden rounded-[2rem] border border-pui-border bg-pui-surface shadow-pui-lg">
      <div className="border-b border-pui-border px-4 py-3 text-sm font-semibold text-pui-foreground">Inbox</div>
      <ul className="m-0 list-none p-0">
        {mail.map((m) => (
          <li key={m} className="border-b border-pui-border/60 px-4 py-3 text-sm text-pui-muted-foreground">
            {m}
          </li>
        ))}
      </ul>
      <div className="relative flex h-60 items-end justify-end p-4">
        {toast ? <p className="absolute top-3 left-4 m-0 text-xs font-medium text-pui-success-text">{toast}</p> : null}
        <SpeedDial
          label="Compose"
          tone="primary"
          actions={[
            { id: "mail", label: "New email", icon: <MailIcon /> },
            { id: "send", label: "Quick reply", icon: <SendIcon /> },
            { id: "team", label: "Message team", icon: <UsersIcon />, hint: "4" },
          ]}
          onAction={(a) => setToast(`${a.label} opened`)}
        />
      </div>
    </div>
  );
}

/** A canvas toolbar fanning sideways, icon-only with names on hover and for screen readers. */
function SidewaysDemo() {
  return (
    <div className="mx-auto flex h-40 w-full max-w-md items-center rounded-pui-xl bg-pui-muted/50 px-6">
      <SpeedDial
        direction="right"
        tone="neutral"
        size="sm"
        label="Insert"
        actions={[
          { id: "text", label: "Text", icon: <PencilIcon /> },
          { id: "image", label: "Image", icon: <ImageIcon /> },
          { id: "link", label: "Link", icon: <LinkIcon /> },
          { id: "lock", label: "Locked (Pro)", icon: <ShieldIcon />, disabled: true },
        ]}
      />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<SpeedDial\n  label="Create"${props.direction !== "up" ? `\n  direction="${props.direction}"` : ""}${props.labels !== "always" ? `\n  labels="${props.labels}"` : ""}${props.size !== "md" ? `\n  size="${props.size}"` : ""}${props.tone !== "primary" ? `\n  tone="${props.tone}"` : ""}\n  position="bottom-right"\n  actions={[\n    { id: "note", label: "New note", hint: "N", icon: <PencilIcon />, onSelect: newNote },\n    { id: "photo", label: "Photo", icon: <ImageIcon />, onSelect: openCamera },\n  ]}\n/>`,
  propsTable: propDocs<SpeedDialProps>()([
    { name: "actions", type: "SpeedDialAction[]", description: "{ id, label, icon, hint?, tone?, disabled?, onSelect? }. 3-6 work best." },
    { name: "direction", type: '"up" | "down" | "left" | "right"', default: '"up"', description: "Which way the actions fan out." },
    { name: "position", type: '"inline" | "bottom-right" | "bottom-left"', default: '"inline"', description: "In flow, or fixed to a viewport corner." },
    { name: "labels", type: '"always" | "hover"', default: '"always"', description: "Label chips beside vertical fans. Sideways fans use the label as the name." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial open state." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
    { name: "onAction", type: "(action) => boolean | void", description: "Runs after the action's onSelect. Return false to keep the dial open." },
    { name: "label", type: "string", default: '"Quick actions"', description: "Name of the main button and the menu." },
    { name: "icon", type: "ReactNode", default: "plus", description: "Main button icon, turned 45° while open." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Main button color." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "48 / 56 px main button." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Open or close" },
    { keys: "Arrow (fan direction)", action: "Open and focus the first action, then the next one" },
    { keys: "Arrow (back towards the button)", action: "Previous action, then back to the button" },
    { keys: "Home / End", action: "First or last action" },
    { keys: "Escape", action: "Close and return focus to the button" },
  ],
  a11y: [
    'The main button has aria-haspopup="menu" and aria-expanded; the actions are menuitems in a labelled menu, and disabled ones are skipped by the arrow keys.',
    "Icon-only (sideways) actions take their label as the accessible name and a title tooltip.",
  ],
  reducedMotion: "Actions fade in place without the staggered spring, and the plus turns into a close mark instantly.",
  examples: [
    { title: "Mobile compose", description: "The dial sits where the thumb is and closes after each pick.", Demo: MobileDemo },
    { title: "Sideways, icon only", description: "A canvas insert menu that fans right, with a disabled action.", Demo: SidewaysDemo },
  ],
};

export default item;
