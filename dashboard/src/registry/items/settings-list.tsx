import { SettingsList, type SettingsListProps, type SettingsSection } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { searchable: boolean; icons: boolean };
const defaults: DemoProps = { searchable: true, icons: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "searchable", label: "Searchable" },
  { type: "boolean", prop: "icons", label: "Icon tiles" },
];

function G({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
const I = {
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  moon: "M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z",
  wifi: "M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0M12 20h.01",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01",
};

function useSections(icons: boolean, onSignOut: () => void): SettingsSection[] {
  const [notify, setNotify] = useState(true);
  const [dark, setDark] = useState(false);
  const [sync, setSync] = useState(true);
  const icon = (d: string) => (icons ? <G d={d} /> : undefined);
  return [
    {
      id: "general",
      title: "General",
      rows: [
        { id: "notify", type: "switch", label: "Notifications", description: "Mentions and replies", icon: icon(I.bell), iconTone: "danger", checked: notify, onCheckedChange: setNotify, keywords: ["alerts", "push"] },
        { id: "dark", type: "switch", label: "Dark appearance", icon: icon(I.moon), iconTone: "info", checked: dark, onCheckedChange: setDark, keywords: ["theme", "dark mode", "night"] },
        { id: "lang", type: "link", label: "Language", value: "English (UK)", icon: icon(I.globe), iconTone: "primary", keywords: ["locale", "region"] },
      ],
    },
    {
      id: "data",
      title: "Data",
      footer: "Sync uses mobile data only when you're not on Wi-Fi.",
      rows: [
        { id: "sync", type: "switch", label: "Sync over mobile data", icon: icon(I.wifi), iconTone: "success", checked: sync, onCheckedChange: setSync, keywords: ["cellular", "backup"] },
        { id: "privacy", type: "link", label: "Privacy & security", icon: icon(I.lock), iconTone: "neutral", keywords: ["password", "two-factor", "2fa"] },
      ],
    },
    {
      id: "about",
      rows: [
        { id: "version", type: "value", label: "Version", value: "4.12.0 (812)", icon: icon(I.info), iconTone: "neutral" },
        { id: "signout", type: "button", label: "Sign out", destructive: true, onSelect: onSignOut },
      ],
    },
  ];
}

function Preview({ props }: { props: DemoProps }) {
  const [note, setNote] = useState("");
  const sections = useSections(props.icons, () => setNote("Signed out (demo)."));
  return (
    <div className="w-full max-w-sm rounded-pui-xl bg-pui-muted/50 p-4">
      <SettingsList sections={sections} searchable={props.searchable} />
      {note ? <p className="m-0 mt-3 text-center text-xs text-pui-muted-foreground">{note}</p> : null}
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56">
      <SettingsList
        sections={[
          {
            id: "m",
            rows: [
              { id: "a", type: "switch", label: "Wi-Fi", checked: true, onCheckedChange: () => undefined },
              { id: "b", type: "value", label: "Version", value: "4.12" },
            ],
          },
        ]}
      />
    </div>
  );
}

function SearchDemo() {
  const sections = useSections(true, () => undefined);
  return (
    <div className="w-full max-w-sm">
      <p className="m-0 mb-2 text-xs text-pui-muted-foreground">Try “theme”, “2fa” or “cellular”: synonyms match too.</p>
      <SettingsList sections={sections} searchable searchPlaceholder="Search preferences" />
    </div>
  );
}

function Plain() {
  const [auto, setAuto] = useState(false);
  return (
    <div className="w-full max-w-sm">
      <SettingsList
        sections={[
          {
            id: "updates",
            title: "Updates",
            footer: "Updates install overnight while the device is charging.",
            rows: [
              { id: "auto", type: "switch", label: "Automatic updates", checked: auto, onCheckedChange: setAuto },
              { id: "beta", type: "link", label: "Beta updates", value: "Off" },
              { id: "locked", type: "switch", label: "Managed by your organisation", checked: true, disabled: true, onCheckedChange: () => undefined },
            ],
          },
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
  snippet: (p) =>
    `<SettingsList${p.searchable ? "\n  searchable" : ""}\n  sections={[\n    {\n      id: "general",\n      title: "General",\n      rows: [\n        { id: "notify", type: "switch", label: "Notifications", checked, onCheckedChange: setChecked },\n        { id: "lang", type: "link", label: "Language", value: "English (UK)", href: "/settings/language" },\n      ],\n    },\n  ]}\n/>`,
  propsTable: propDocs<SettingsListProps>()([
    { name: "sections", type: "SettingsSection[]", required: true, description: "Groups with id, title, footer and rows." },
    { name: "searchable", type: "boolean", default: "false", description: "Adds a search that filters rows across every group." },
    { name: "searchPlaceholder", type: "string", default: '"Search settings"', description: "Placeholder and label of the search field." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Move between rows and switches" },
    { keys: "Enter / Space", action: "Toggle a switch or open a row" },
    { keys: "Esc", action: "Clear the search" },
  ],
  a11y: [
    "Switches are role=switch and labelled by their row, so tapping the row text toggles them.",
    "Each group is a section labelled by its title.",
    "The number of matches is announced while searching.",
  ],
  reducedMotion: "Groups appear and disappear without movement while filtering, and switches jump.",
  examples: [
    { title: "Search with synonyms", description: "Keywords make settings findable by the words people use.", Demo: SearchDemo },
    { title: "Without icons", description: "Plain rows with a footer and a disabled, managed switch.", Demo: Plain },
  ],
};
export default item;
