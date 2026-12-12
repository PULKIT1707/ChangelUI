import { ActionSheet, Button, type ActionSheetAction, type ActionSheetProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { confirmDestructive: boolean; showMessage: boolean; withIcons: boolean };
const defaults: DemoProps = { confirmDestructive: true, showMessage: true, withIcons: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "confirmDestructive", label: "Confirm destructive" },
  { type: "boolean", prop: "showMessage", label: "Message" },
  { type: "boolean", prop: "withIcons", label: "Icons" },
];

function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
const SHARE = "M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5";
const COPY = "M9 9h10v10H9zM5 15V5h10";
const STAR = "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.6 6.7 19.4l1.2-6L3.4 9.3l6-.7z";
const TRASH = "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13";

function photoActions(withIcons: boolean, log: (s: string) => void): ActionSheetAction[] {
  return [
    { id: "share", label: "Share photo", icon: withIcons ? <Glyph d={SHARE} /> : undefined, onSelect: () => log("Shared") },
    { id: "copy", label: "Copy link", icon: withIcons ? <Glyph d={COPY} /> : undefined, onSelect: () => log("Link copied") },
    { id: "fav", label: "Add to favourites", icon: withIcons ? <Glyph d={STAR} /> : undefined, onSelect: () => log("Added to favourites") },
    { id: "delete", label: "Delete photo", destructive: true, icon: withIcons ? <Glyph d={TRASH} /> : undefined, onSelect: () => log("Deleted") },
  ];
}

function Preview({ props }: { props: DemoProps }) {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("Nothing yet");
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-64 flex-col overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
        <div className="h-36 bg-linear-to-br from-pui-primary/40 via-pui-info/30 to-pui-success/30" />
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="m-0 text-sm font-medium text-pui-foreground">Lake at dawn</p>
            <p className="m-0 text-xs text-pui-muted-foreground">Last action: {last}</p>
          </div>
          <Button size="sm" variant="outline" tone="neutral" onClick={() => setOpen(true)}>
            Options
          </Button>
        </div>
      </div>
      <ActionSheet
        open={open}
        onOpenChange={setOpen}
        title="Lake at dawn"
        message={props.showMessage ? "Shared with 3 people · 4.2 MB" : undefined}
        confirmDestructive={props.confirmDestructive}
        actions={photoActions(props.withIcons, setLast)}
      />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-52 flex-col gap-1.5">
      <div className="overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface text-center text-xs">
        <div className="border-b border-pui-border py-1.5 text-pui-muted-foreground">Lake at dawn</div>
        <div className="border-b border-pui-border py-2 text-pui-primary-text">Share photo</div>
        <div className="py-2 text-pui-danger-text">Delete photo</div>
      </div>
      <div className="rounded-pui-lg border border-pui-border bg-pui-surface py-2 text-center text-xs font-semibold text-pui-foreground">Cancel</div>
    </div>
  );
}

function Described() {
  const [open, setOpen] = useState(false);
  const [plan, setPlan] = useState("Keep in sync");
  return (
    <div className="flex flex-col items-start gap-2">
      <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
        Offline: {plan}
      </Button>
      <ActionSheet
        open={open}
        onOpenChange={setOpen}
        title="Make available offline"
        actions={[
          { id: "sync", label: "Keep in sync", description: "Downloads changes automatically", onSelect: () => setPlan("Keep in sync") },
          { id: "once", label: "Download once", description: "Uses 120 MB now, no updates", onSelect: () => setPlan("Download once") },
          { id: "wifi", label: "Wi-Fi only", description: "Unavailable while on a metered network", disabled: true },
          { id: "off", label: "Remove download", destructive: true, onSelect: () => setPlan("Off") },
        ]}
      />
    </div>
  );
}

function Untitled() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="soft" onClick={() => setOpen(true)}>
        Attach…
      </Button>
      <ActionSheet
        open={open}
        onOpenChange={setOpen}
        cancelLabel="Not now"
        actions={[
          { id: "camera", label: "Take photo" },
          { id: "library", label: "Choose from library" },
          { id: "files", label: "Browse files" },
        ]}
      />
    </>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ActionSheet\n  open={open}\n  onOpenChange={setOpen}\n  title="Lake at dawn"${p.showMessage ? `\n  message="Shared with 3 people · 4.2 MB"` : ""}${p.confirmDestructive ? "\n  confirmDestructive" : ""}\n  actions={[\n    { id: "share", label: "Share photo", onSelect: share },\n    { id: "delete", label: "Delete photo", destructive: true, onSelect: remove },\n  ]}\n/>`,
  propsTable: propDocs<ActionSheetProps>()([
    { name: "actions", type: "ActionSheetAction[]", required: true, description: "id, label, description, icon, destructive, disabled, onSelect." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial open state when uncontrolled." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called on open and close." },
    { name: "title", type: "ReactNode", description: "Heading; labels the dialog." },
    { name: "message", type: "ReactNode", description: "Short explanation under the title." },
    { name: "onAction", type: "(id: string) => void", description: "Called with the chosen action's id." },
    { name: "cancelLabel", type: "ReactNode", default: '"Cancel"', description: "Label of the separate cancel button." },
    { name: "confirmDestructive", type: "boolean", default: "false", description: "Destructive actions need a second press within 3 s." },
    { name: "confirmHint", type: "ReactNode", default: '"Press again to confirm"', description: "Shown while armed." },
    { name: "container", type: "Element | DocumentFragment | null", description: "Portal target." },
  ]),
  keyboard: [
    { keys: "↑ / ↓", action: "Move between actions and Cancel" },
    { keys: "Home / End", action: "First / last action" },
    { keys: "Enter / Space", action: "Run the focused action" },
    { keys: "Esc", action: "Close" },
  ],
  a11y: [
    "Modal dialog labelled by its title, with focus trapped and returned on close.",
    "Cancel gets focus first, so pressing Enter right away never runs a destructive action.",
    "The armed state is announced through a polite live region.",
  ],
  reducedMotion: "The sheet fades in place instead of sliding up.",
  examples: [
    { title: "With descriptions", description: "Second lines and a disabled option explain the trade-offs.", Demo: Described },
    { title: "No title", description: "A quick picker with a custom cancel label.", Demo: Untitled },
  ],
};
export default item;
