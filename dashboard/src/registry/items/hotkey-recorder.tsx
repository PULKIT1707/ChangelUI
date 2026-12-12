import { formatHotkey, HotkeyRecorder, Kbd, matchesHotkey, type HotkeyBinding, type HotkeyRecorderProps } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  platform: NonNullable<HotkeyRecorderProps["platform"]>;
  size: NonNullable<HotkeyRecorderProps["size"]>;
  requireModifier: boolean;
};

const defaults: DemoProps = { platform: "auto", size: "md", requireModifier: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "platform", label: "Platform", options: ["auto", "mac", "other"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
  { type: "boolean", prop: "requireModifier", label: "Require modifier" },
];

const DEFAULTS: HotkeyBinding[] = [
  { id: "palette", keys: "mod+k", label: "Open command palette" },
  { id: "search", keys: "mod+shift+f", label: "Search all files" },
  { id: "new", keys: "mod+alt+n", label: "New document" },
  { id: "sidebar", keys: "mod+b", label: "Toggle sidebar" },
  { id: "share", keys: null, label: "Share current page" },
];

const DESCRIPTIONS: Record<string, string> = {
  palette: "Jump to any page, file or action.",
  search: "Full-text search across the workspace.",
  new: "Starts a blank document in this folder.",
  sidebar: "Hide the sidebar for more room.",
  share: "Copy a link with view access.",
};

function Preview({ props }: { props: DemoProps }) {
  const [bindings, setBindings] = useState<HotkeyBinding[]>(DEFAULTS);
  const set = (id: string, keys: string | null) => setBindings((list) => list.map((b) => (b.id === id ? { ...b, keys } : b)));
  const changed = bindings.filter((b, i) => b.keys !== DEFAULTS[i]?.keys).length;
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-sm">
      <div className="flex items-center gap-2 border-b border-pui-border px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-pui-foreground">Keyboard shortcuts</div>
          <div className="text-xs text-pui-muted-foreground">Click a shortcut, then press the new keys. Try one that's taken.</div>
        </div>
        <button
          type="button"
          disabled={changed === 0}
          onClick={() => setBindings(DEFAULTS)}
          className="h-7 shrink-0 cursor-pointer rounded-pui-md px-2 text-xs font-medium text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring disabled:cursor-default disabled:opacity-40"
        >
          Restore defaults{changed ? ` (${changed})` : ""}
        </button>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {bindings.map((b, i) => (
          <li key={b.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 border-b border-pui-border px-4 py-3 last:border-0">
            <div className="min-w-0 flex-1 pt-1.5">
              <div className="text-sm font-medium text-pui-foreground">{b.label}</div>
              <div className="text-xs text-pui-muted-foreground">{DESCRIPTIONS[b.id]}</div>
            </div>
            <HotkeyRecorder
              label={b.label}
              value={b.keys}
              onValueChange={(keys) => set(b.id, keys)}
              resetValue={DEFAULTS[i]?.keys ?? null}
              bindings={bindings}
              bindingId={b.id}
              onReassign={(other) => set(other, null)}
              platform={props.platform}
              size={props.size}
              requireModifier={props.requireModifier}
              className="items-end"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-64 flex-col gap-2">
      {[
        ["Command palette", "mod+k"],
        ["New document", "mod+alt+n"],
      ].map(([label, keys]) => (
        <div key={label} className="flex items-center justify-between gap-3 rounded-pui-lg border border-pui-border bg-pui-surface px-3 py-2 text-xs text-pui-foreground">
          {label}
          <HotkeyRecorder label={label} defaultValue={keys} platform="mac" size="sm" />
        </div>
      ))}
    </div>
  );
}

/** Bind what was recorded and try it: the card counts presses of the saved combo. */
function TryItDemo() {
  const [keys, setKeys] = useState<string | null>("mod+shift+l");
  const [hits, setHits] = useState(0);
  const [flash, setFlash] = useState(false);
  // The dashboard renders on the client only, so the platform is known up front.
  const [mac] = useState(() => typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform));
  useEffect(() => {
    if (!keys) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement | null)?.closest("[data-recording]")) return;
      if (!matchesHotkey(event, keys, mac ? "mac" : "other")) return;
      event.preventDefault();
      setHits((h) => h + 1);
      setFlash(true);
      window.setTimeout(() => setFlash(false), 260);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keys, mac]);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-medium text-pui-foreground">Toggle dark mode</span>
        <HotkeyRecorder label="Toggle dark mode" value={keys} onValueChange={setKeys} resetValue="mod+shift+l" />
      </div>
      <div
        className={`flex h-20 items-center justify-center gap-2 rounded-pui-lg border border-dashed text-sm transition-colors duration-200 ${flash ? "border-pui-primary bg-pui-primary/10 text-pui-primary-text" : "border-pui-border bg-pui-muted/30 text-pui-muted-foreground"}`}
      >
        {keys ? (
          <>
            Press
            <Kbd size="md" className="font-sans">
              {formatHotkey(keys, mac ? "mac" : "other")}
            </Kbd>
            anywhere · fired <span className="font-semibold text-pui-foreground tabular-nums">{hits}</span>×
          </>
        ) : (
          "No shortcut set"
        )}
      </div>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<HotkeyRecorder\n  label="Open command palette"\n  value={keys}                       // "mod+k": ⌘ on Apple devices, Ctrl elsewhere\n  onValueChange={setKeys}\n  resetValue="mod+k"\n  bindings={allBindings}             // [{ id, keys, label }] checked for conflicts\n  bindingId="palette"\n  onReassign={(id) => unbind(id)}${props.platform !== "auto" ? `\n  platform="${props.platform}"` : ""}${props.size !== "md" ? `\n  size="${props.size}"` : ""}${props.requireModifier ? "" : "\n  requireModifier={false}"}\n/>\n\n// Bind it:\nwindow.addEventListener("keydown", (e) => {\n  if (keys && matchesHotkey(e, keys, isMac ? "mac" : "other")) openPalette();\n});`,
  propsTable: propDocs<HotkeyRecorderProps>()([
    { name: "value", type: "string | null", description: 'Combo like "mod+shift+k" (or defaultValue); null when unbound.' },
    { name: "onValueChange", type: "(keys) => void", description: "A recorded, cleared or reset combo." },
    { name: "resetValue", type: "string | null", description: "The default; shows a Reset button while the value differs." },
    { name: "bindings", type: "HotkeyBinding[]", description: "Other actions' { id, keys, label }, checked for conflicts." },
    { name: "bindingId", type: "string", description: "This binding's id, so it never conflicts with itself." },
    { name: "onReassign", type: "(bindingId) => void", description: "Reassign on a conflict: unbind the other action." },
    { name: "reserved", type: "ReservedHotkey[] | false", default: "RESERVED_HOTKEYS", description: "Browser combos to refuse (blocked) or note (warn)." },
    { name: "requireModifier", type: "boolean", default: "true", description: "Need ⌘ / Ctrl, Alt or ⌃ (F-keys are fine alone)." },
    { name: "platform", type: '"auto" | "mac" | "other"', default: '"auto"', description: "Key symbols; auto detects Apple devices after mount." },
    { name: "label", type: "string", default: '"Shortcut"', description: "The action, used in the field's accessible name." },
    { name: "placeholder", type: "string", default: '"Not set"', description: "Shown with no combo." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "Field height and key cap size." },
    { name: "disabled", type: "boolean", default: "false", description: "Locks recording, Clear and Reset." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Start recording" },
    { keys: "Any combo (recording)", action: "Save it, or explain why it can't be used" },
    { keys: "Escape (recording)", action: "Cancel and keep the old combo" },
    { keys: "Backspace", action: "Clear the shortcut" },
    { keys: "Enter / Escape (conflict)", action: "Reassign / cancel" },
    { keys: "Tab", action: "Leaves the field, even while recording" },
  ],
  a11y: [
    "The field is a toggle button named with the action and the spoken combo (“Command Shift K”); aria-pressed shows recording.",
    "Refusals, conflicts and saves are announced in a polite status region.",
    "Keys are matched by physical position, so ⌥K records as K on every layout.",
  ],
  reducedMotion: "Key caps fade in without the spring, and the refused-combo shake is off.",
  examples: [{ title: "Try it", description: "matchesHotkey binds whatever the user recorded.", Demo: TryItDemo }],
};

export default item;
