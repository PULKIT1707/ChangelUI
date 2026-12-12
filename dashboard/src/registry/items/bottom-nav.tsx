import { BottomNav, type BottomNavItem, type BottomNavProps } from "changelui";
import { useRef, useState, type ReactNode } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { variant: "pill" | "bar"; hideOnScroll: boolean; badges: boolean };
const defaults: DemoProps = { variant: "pill", hideOnScroll: true, badges: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["pill", "bar"] },
  { type: "boolean", prop: "hideOnScroll", label: "Hide on scroll" },
  { type: "boolean", prop: "badges", label: "Badges" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
const ICONS = {
  home: "M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-4.5-4.5",
  inbox: "M4 13h4l2 3h4l2-3h4M5 5h14l1 8v6H4v-6z",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0",
  orders: "M6 7h12l-1 13H7zM9 7a3 3 0 0 1 6 0",
};

function items(badges: boolean): BottomNavItem[] {
  return [
    { id: "home", label: "Home", icon: <Icon d={ICONS.home} /> },
    { id: "search", label: "Search", icon: <Icon d={ICONS.search} /> },
    { id: "inbox", label: "Inbox", icon: <Icon d={ICONS.inbox} />, badge: badges ? 3 : undefined },
    { id: "profile", label: "Profile", icon: <Icon d={ICONS.profile} />, badge: badges ? true : undefined },
  ];
}

function Phone({ children }: { children: ReactNode }) {
  return <div className="relative flex h-[440px] w-[300px] flex-col overflow-hidden rounded-[2rem] border-[6px] border-pui-foreground/85 bg-pui-background shadow-lg">{children}</div>;
}

function Feed({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-3 p-4">
      <p className="m-0 text-lg font-semibold text-pui-foreground">{title}</p>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-pui-lg border border-pui-border bg-pui-surface p-3">
          <span className="size-9 shrink-0 rounded-pui-full bg-pui-muted" />
          <span className="flex flex-1 flex-col gap-1.5">
            <span className="h-2.5 w-3/4 rounded-pui-full bg-pui-muted" />
            <span className="h-2 w-1/2 rounded-pui-full bg-pui-muted/70" />
          </span>
        </div>
      ))}
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [tab, setTab] = useState("home");
  const scroller = useRef<HTMLDivElement>(null);
  const list = items(props.badges);
  return (
    <Phone>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <Feed title={list.find((i) => i.id === tab)?.label ?? ""} />
      </div>
      <BottomNav
        items={list}
        value={tab}
        onValueChange={setTab}
        variant={props.variant}
        position="static"
        hideOnScroll={props.hideOnScroll}
        scrollContainer={scroller}
        className="absolute inset-x-0 bottom-0"
      />
    </Phone>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <BottomNav items={items(true)} position="static" className="rounded-pui-lg border" />
    </div>
  );
}

/** Store app with five tabs and the bar variant. */
function StoreDemo() {
  const list: BottomNavItem[] = [
    { id: "shop", label: "Shop", icon: <Icon d={ICONS.home} /> },
    { id: "search", label: "Search", icon: <Icon d={ICONS.search} /> },
    { id: "orders", label: "Orders", icon: <Icon d={ICONS.orders} />, badge: 128 },
    { id: "inbox", label: "Inbox", icon: <Icon d={ICONS.inbox} /> },
    { id: "me", label: "Me", icon: <Icon d={ICONS.profile} /> },
  ];
  return (
    <div className="w-full max-w-sm overflow-hidden rounded-pui-xl border border-pui-border">
      <BottomNav items={list} defaultValue="orders" variant="bar" position="static" label="Store" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [tab, setTab] = useState("home");\n\n<BottomNav\n  items={[\n    { id: "home", label: "Home", icon: <HomeIcon /> },\n    { id: "search", label: "Search", icon: <SearchIcon /> },\n    { id: "inbox", label: "Inbox", icon: <InboxIcon />${props.badges ? ", badge: 3" : ""} },\n    { id: "profile", label: "Profile", icon: <UserIcon /> },\n  ]}\n  value={tab}\n  onValueChange={setTab}${props.variant !== "pill" ? `\n  variant="${props.variant}"` : ""}${props.hideOnScroll ? "\n  hideOnScroll" : ""}\n/>`,
  propsTable: propDocs<BottomNavProps>()([
    { name: "items", type: "BottomNavItem[]", required: true, description: "{ id, label, icon, badge?, href? }; href renders a link." },
    { name: "value", type: "string", description: "Controlled active tab id." },
    { name: "defaultValue", type: "string", description: "Initial tab; default the first item." },
    { name: "onValueChange", type: "(id: string) => void", description: "Fires when a tab is pressed." },
    { name: "variant", type: "\"pill\" | \"bar\"", default: "\"pill\"", description: "Pill grows around the active icon with its label; bar shows every label." },
    { name: "position", type: "\"fixed\" | \"static\"", default: "\"fixed\"", description: "Pin to the viewport bottom or keep in flow." },
    { name: "hideOnScroll", type: "boolean", default: "false", description: "Slide away while scrolling down, return on scroll up." },
    { name: "scrollContainer", type: "RefObject<HTMLElement>", description: "Scroll box to watch; default the window." },
    { name: "label", type: "string", default: "\"Main\"", description: "Name of the navigation landmark." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Move between tabs" },
    { keys: "Enter / Space", action: "Open a tab" },
  ],
  a11y: [
    "A nav landmark with a list of tabs; the active one has aria-current=\"page\".",
    "Badges are folded into the name (\"Inbox, 3 new\") instead of being read separately.",
    "Bottom padding respects the device safe area; each tab is at least 48px tall.",
  ],
  reducedMotion: "The indicator and label jump instead of sliding, and hide-on-scroll is instant.",
  examples: [{ title: "Store tabs", description: "Five tabs, bar variant, a 99+ badge.", Demo: StoreDemo }],
};
export default item;
