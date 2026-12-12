import { Menubar, type MenubarMenu, type MenubarProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  showShortcuts: boolean;
  disableHelp: boolean;
};

const defaults: DemoProps = { showShortcuts: true, disableHelp: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "showShortcuts", label: "Shortcuts" },
  { type: "boolean", prop: "disableHelp", label: "Disable Help menu" },
];

type Theme = "light" | "dark" | "system";

function useEditorMenus(showShortcuts: boolean, disableHelp: boolean, log: (s: string) => void) {
  const [wrap, setWrap] = useState(true);
  const [minimap, setMinimap] = useState(false);
  const [theme, setTheme] = useState<Theme>("system");
  const [zoom, setZoom] = useState("100");
  const k = (s: string) => (showShortcuts ? s : undefined);
  const menus: MenubarMenu[] = [
    {
      label: "File",
      items: [
        { label: "New file", shortcut: k("⌘N"), onSelect: () => log("New file") },
        { label: "Open…", shortcut: k("⌘O"), onSelect: () => log("Open…") },
        {
          type: "submenu",
          label: "Open recent",
          items: [
            { label: "roadmap.md", onSelect: () => log("Opened roadmap.md") },
            { label: "pricing.tsx", onSelect: () => log("Opened pricing.tsx") },
            { type: "separator" },
            { label: "Clear recent", onSelect: () => log("Cleared recent files") },
          ],
        },
        { type: "separator" },
        { label: "Save", shortcut: k("⌘S"), onSelect: () => log("Saved") },
        { label: "Save as…", shortcut: k("⇧⌘S"), onSelect: () => log("Save as…") },
        {
          type: "submenu",
          label: "Export",
          items: [
            { label: "PDF", onSelect: () => log("Exported PDF") },
            { label: "HTML", onSelect: () => log("Exported HTML") },
            { type: "submenu", label: "Image", items: [{ label: "PNG", onSelect: () => log("Exported PNG") }, { label: "SVG", onSelect: () => log("Exported SVG") }] },
          ],
        },
        { type: "separator" },
        { label: "Close window", shortcut: k("⌘W"), danger: true, onSelect: () => log("Closed window") },
      ],
    },
    {
      label: "Edit",
      items: [
        { label: "Undo", shortcut: k("⌘Z"), onSelect: () => log("Undo") },
        { label: "Redo", shortcut: k("⇧⌘Z"), disabled: true },
        { type: "separator" },
        { label: "Cut", shortcut: k("⌘X"), onSelect: () => log("Cut") },
        { label: "Copy", shortcut: k("⌘C"), onSelect: () => log("Copy") },
        { label: "Paste", shortcut: k("⌘V"), onSelect: () => log("Paste") },
        { type: "separator" },
        { label: "Find…", shortcut: k("⌘F"), onSelect: () => log("Find…") },
      ],
    },
    {
      label: "View",
      items: [
        { type: "checkbox", label: "Word wrap", shortcut: k("⌥Z"), checked: wrap, onCheckedChange: (c) => { setWrap(c); log(`Word wrap ${c ? "on" : "off"}`); } },
        { type: "checkbox", label: "Minimap", checked: minimap, onCheckedChange: (c) => { setMinimap(c); log(`Minimap ${c ? "on" : "off"}`); } },
        { type: "separator" },
        {
          type: "radio-group",
          label: "Theme",
          value: theme,
          onValueChange: (v) => { setTheme(v as Theme); log(`Theme: ${v}`); },
          options: [
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "system", label: "System" },
          ],
        },
        { type: "separator" },
        {
          type: "submenu",
          label: "Zoom",
          items: [{ type: "radio-group", label: "Zoom", value: zoom, onValueChange: (v) => { setZoom(v); log(`Zoom ${v}%`); }, options: ["75", "100", "125", "150"].map((v) => ({ value: v, label: `${v}%` })) }],
        },
      ],
    },
    {
      label: "Help",
      disabled: disableHelp,
      items: [
        { label: "Keyboard shortcuts", shortcut: k("⌘/"), onSelect: () => log("Shortcuts") },
        { label: "Release notes", onSelect: () => log("Release notes") },
      ],
    },
  ];
  return { menus, state: { wrap, minimap, theme, zoom } };
}

function Preview({ props }: { props: DemoProps }) {
  const [last, setLast] = useState("Click a menu, or Tab to the bar and press ↓.");
  const { menus, state } = useEditorMenus(props.showShortcuts, props.disableHelp, setLast);
  return (
    <div className="flex w-full max-w-2xl flex-col overflow-visible rounded-pui-xl border border-pui-border bg-pui-background">
      <div className="flex items-center gap-3 border-b border-pui-border px-3 py-2">
        <Menubar menus={menus} label="Editor" className="border-0 bg-transparent p-0 shadow-none" />
        <span className="ms-auto truncate text-xs text-pui-muted-foreground">notes.md</span>
      </div>
      <div className="flex min-h-56 flex-col justify-end gap-1 px-4 py-3 font-mono text-xs text-pui-muted-foreground">
        <span>
          wrap: {String(state.wrap)} · minimap: {String(state.minimap)} · theme: {state.theme} · zoom: {state.zoom}%
        </span>
        <span className="text-pui-foreground" aria-live="polite">
          {last}
        </span>
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <Menubar menus={["File", "Edit", "View", "Help"].map((label) => ({ label, items: [] }))} />
    </div>
  );
}

/** A compact, standalone bar for a design tool. */
function CompactDemo() {
  const [grid, setGrid] = useState(true);
  const [snap, setSnap] = useState(true);
  const menus: MenubarMenu[] = [
    { label: "Canvas", items: [{ type: "checkbox", label: "Show grid", checked: grid, onCheckedChange: setGrid }, { type: "checkbox", label: "Snap to grid", checked: snap, onCheckedChange: setSnap }] },
    { label: "Arrange", items: [{ type: "label", label: "Layer" }, { label: "Bring to front", shortcut: "⌘]" }, { label: "Send to back", shortcut: "⌘[" }, { type: "separator" }, { label: "Group", shortcut: "⌘G" }] },
  ];
  return <Menubar menus={menus} label="Design tool" />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: () =>
    `<Menubar\n  menus={[\n    {\n      label: "File",\n      items: [\n        { label: "Save", shortcut: "⌘S", onSelect: save },\n        { type: "submenu", label: "Export", items: [{ label: "PDF", onSelect: exportPdf }] },\n        { type: "separator" },\n      ],\n    },\n    {\n      label: "View",\n      items: [\n        { type: "checkbox", label: "Word wrap", checked: wrap, onCheckedChange: setWrap },\n        { type: "radio-group", label: "Theme", value: theme, onValueChange: setTheme, options },\n      ],\n    },\n  ]}\n/>`,
  propsTable: propDocs<MenubarProps>()([
    { name: "menus", type: "MenubarMenu[]", description: '{ label, items, disabled? }. Items: actions { label, shortcut?, icon?, danger?, onSelect }, "checkbox", "radio-group", "submenu", "separator" and "label".' },
    { name: "label", type: "string", default: '"Menu bar"', description: "Accessible name of the bar." },
  ]),
  keyboard: [
    { keys: "← / →, Home / End", action: "Move across the bar; switches menus when one is open" },
    { keys: "↓ / Enter / Space, ↑", action: "Open a menu on its first or last item" },
    { keys: "↑ / ↓, letters", action: "Move through items, type-ahead" },
    { keys: "→ / ←", action: "Open or close a submenu" },
    { keys: "Enter / Space", action: "Run, toggle or pick an item" },
    { keys: "Escape, Tab", action: "Close one level, or close everything" },
  ],
  a11y: [
    "role=menubar with a roving tabindex: one Tab stop for the whole bar.",
    "Bar entries and submenu items have aria-haspopup=menu, aria-expanded and aria-controls.",
    "Toggles are menuitemcheckbox, theme options are menuitemradio inside a labelled group; disabled items use aria-disabled.",
    "Shortcuts are shown as text; wire the key handlers in your app.",
  ],
  reducedMotion: "Menus appear without the fade and slide.",
  examples: [{ title: "Design tool", description: "Two menus with toggles, a section label and shortcuts.", Demo: CompactDemo }],
};

export default item;
