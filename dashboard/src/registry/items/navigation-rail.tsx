import { cn, NavigationRail, type NavigationRailItem, type NavigationRailProps } from "changelui";
import { useState, type ReactNode } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { expanded: boolean; badges: boolean; action: boolean; collapsible: boolean };
const defaults: DemoProps = { expanded: false, badges: true, action: true, collapsible: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "expanded", label: "Expanded" },
  { type: "boolean", prop: "badges", label: "Badges" },
  { type: "boolean", prop: "action", label: "Compose action" },
  { type: "boolean", prop: "collapsible", label: "Menu button" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
const P = {
  inbox: "M4 13h4l2 3h4l2-3h4M5 5h14l1 8v6H4v-6z",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  send: "M22 2 11 13M22 2l-7 20-4-9-9-4z",
  file: "M14 3H6v18h12V7zM14 3v4h4",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  home: "M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  users: "M16 20v-1a4 4 0 0 0-8 0v1M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  pen: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4",
};

function mailItems(badges: boolean): NavigationRailItem[] {
  return [
    { id: "inbox", label: "Inbox", icon: <Icon d={P.inbox} />, badge: badges ? 12 : undefined },
    { id: "starred", label: "Starred", icon: <Icon d={P.star} /> },
    { id: "sent", label: "Sent", icon: <Icon d={P.send} /> },
    { id: "drafts", label: "Drafts", icon: <Icon d={P.file} />, badge: badges ? true : undefined },
    { id: "trash", label: "Trash", icon: <Icon d={P.trash} /> },
  ];
}

function Compose({ expanded }: { expanded: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-pui-xl border-0 bg-pui-primary/15 text-sm font-semibold text-pui-primary-text outline-none hover:bg-pui-primary/20 focus-visible:ring-2 focus-visible:ring-pui-ring",
        expanded ? "w-full px-4" : "w-12",
      )}
      aria-label="Compose"
    >
      <span aria-hidden="true" className="inline-flex size-5 [&_svg]:size-5">
        <Icon d={P.pen} />
      </span>
      {expanded ? "Compose" : null}
    </button>
  );
}

function Frame({ children, title }: { children: ReactNode; title: string }) {
  return (
    <div className="flex h-[440px] w-full max-w-2xl overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
      {children}
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
        <p className="m-0 text-lg font-semibold text-pui-foreground">{title}</p>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 rounded-pui-lg border border-pui-border bg-pui-surface p-3">
            <span className="size-8 shrink-0 rounded-pui-full bg-pui-muted" />
            <span className="flex flex-1 flex-col gap-1.5">
              <span className="h-2.5 w-1/3 rounded-pui-sm bg-pui-muted" />
              <span className="h-2.5 w-3/4 rounded-pui-sm bg-pui-muted/70" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState("inbox");
  const [expanded, setExpanded] = useState(props.expanded);
  const [prev, setPrev] = useState(props.expanded);
  if (prev !== props.expanded) {
    setPrev(props.expanded);
    setExpanded(props.expanded);
  }
  const items = mailItems(props.badges);
  return (
    <Frame title={items.find((i) => i.id === value)?.label ?? ""}>
      <NavigationRail
        items={items}
        value={value}
        onValueChange={setValue}
        expanded={expanded}
        onExpandedChange={setExpanded}
        collapsible={props.collapsible}
        label="Mail"
        action={props.action ? <Compose expanded={expanded} /> : undefined}
        footer={
          <span className="inline-flex size-9 items-center justify-center rounded-pui-full bg-pui-primary text-xs font-semibold text-pui-primary-foreground">
            DR
          </span>
        }
      />
    </Frame>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none h-44 overflow-hidden rounded-pui-lg border border-pui-border">
      <NavigationRail items={mailItems(true).slice(0, 3)} collapsible={false} label="Mini" />
    </div>
  );
}

function Analytics() {
  const [value, setValue] = useState("overview");
  return (
    <div className="flex h-80 w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
      <NavigationRail
        label="Workspace"
        defaultExpanded
        value={value}
        onValueChange={setValue}
        items={[
          { id: "overview", label: "Overview", icon: <Icon d={P.home} /> },
          { id: "reports", label: "Reports", icon: <Icon d={P.chart} />, badge: 2 },
          { id: "team", label: "Team", icon: <Icon d={P.users} /> },
          { id: "billing", label: "Billing (admins only)", icon: <Icon d={P.file} />, disabled: true },
        ]}
        footer={<span className="px-2 text-xs text-pui-muted-foreground">v2.4 · All systems normal</span>}
      />
      <div className="flex-1 p-5 text-sm text-pui-muted-foreground">Viewing {value}. Use ↑ ↓ to move between destinations.</div>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<NavigationRail\n  items={[\n    { id: "inbox", label: "Inbox", icon: <InboxIcon />${p.badges ? ", badge: 12" : ""} },\n    { id: "sent", label: "Sent", icon: <SendIcon /> },\n  ]}\n  value={page}\n  onValueChange={setPage}${p.expanded ? "\n  defaultExpanded" : ""}${p.collapsible ? "" : "\n  collapsible={false}"}${p.action ? "\n  action={<ComposeButton />}" : ""}\n  footer={<Avatar />}\n/>`,
  propsTable: propDocs<NavigationRailProps>()([
    { name: "items", type: "NavigationRailItem[]", required: true, description: "Destinations: id, label, icon, badge, href, disabled." },
    { name: "value", type: "string", description: "Active destination (controlled)." },
    { name: "defaultValue", type: "string", description: "Initial destination. Default: the first item." },
    { name: "onValueChange", type: "(id: string) => void", description: "Called when a destination is chosen." },
    { name: "expanded", type: "boolean", description: "Labels beside the icons (controlled)." },
    { name: "defaultExpanded", type: "boolean", default: "false", description: "Initial expanded state." },
    { name: "onExpandedChange", type: "(expanded: boolean) => void", description: "Called by the menu button." },
    { name: "collapsible", type: "boolean", default: "true", description: "Show the menu button." },
    { name: "action", type: "ReactNode", description: "Primary action above the destinations." },
    { name: "footer", type: "ReactNode", description: "Content pinned to the bottom." },
    { name: "label", type: "string", default: '"Main"', description: "Accessible name of the nav landmark." },
    { name: "expandLabel", type: "string", default: '"Expand navigation"', description: "Menu button name while collapsed." },
    { name: "collapseLabel", type: "string", default: '"Collapse navigation"', description: "Menu button name while expanded." },
  ]),
  keyboard: [
    { keys: "↑ / ↓", action: "Move between destinations" },
    { keys: "Home / End", action: "First or last destination" },
    { keys: "Enter / Space", action: "Open the focused destination" },
  ],
  a11y: [
    "A nav landmark; the active destination has aria-current=\"page\".",
    "Only the active destination is a tab stop, so Tab leaves the rail in one press.",
    "Badges are part of the accessible name (\"Inbox, 12 new\").",
    "The menu button reports aria-expanded.",
  ],
  reducedMotion: "The width change and active pill jump instead of springing.",
  examples: [{ title: "Expanded workspace rail", description: "Starts expanded, with a disabled destination and a status footer.", Demo: Analytics, wide: true }],
};
export default item;
