import { CountBadge, type CountBadgeProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  count: number;
  max: number;
  dot: boolean;
  tone: "danger" | "primary" | "success" | "warning" | "info" | "neutral";
  placement: "top-end" | "top-start" | "bottom-end" | "bottom-start";
};
const defaults: DemoProps = { count: 8, max: 99, dot: false, tone: "danger", placement: "top-end" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "count", label: "Count", min: 0, max: 250, step: 1 },
  { type: "number", prop: "max", label: "Max", min: 9, max: 999, step: 1 },
  { type: "boolean", prop: "dot", label: "Dot" },
  { type: "select", prop: "tone", label: "Tone", options: ["danger", "primary", "success", "warning", "info", "neutral"] },
  { type: "select", prop: "placement", label: "Placement", options: ["top-end", "top-start", "bottom-end", "bottom-start"] },
];

const iconBtn =
  "grid size-10 cursor-pointer place-items-center rounded-pui-lg border border-pui-border bg-pui-surface text-pui-foreground outline-none hover:bg-pui-muted focus-visible:ring-2 focus-visible:ring-pui-ring";

function Bell() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [count, setCount] = useState<number | null>(null);
  const n = count ?? props.count;
  return (
    <div className="flex flex-col items-center gap-5">
      <CountBadge count={n} max={props.max} dot={props.dot} tone={props.tone} placement={props.placement}>
        <button type="button" aria-label={props.dot ? "Notifications, new" : `Notifications, ${n} unread`} className={iconBtn}>
          <Bell />
        </button>
      </CountBadge>
      <div className="flex gap-2">
        <button type="button" onClick={() => setCount(n + 1)} className="h-8 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-3 text-xs text-pui-foreground hover:bg-pui-muted">
          New notification
        </button>
        <button type="button" onClick={() => setCount(0)} className="h-8 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-3 text-xs text-pui-foreground hover:bg-pui-muted">
          Mark all read
        </button>
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex gap-5">
      <CountBadge count={3}>
        <span className={iconBtn}>
          <Bell />
        </span>
      </CountBadge>
      <CountBadge count={120}>
        <span className={iconBtn}>
          <Bell />
        </span>
      </CountBadge>
    </div>
  );
}

function NavItems() {
  const items = [
    { name: "Inbox", count: 12 },
    { name: "Mentions", count: 2 },
    { name: "Drafts", count: 0 },
  ];
  return (
    <ul className="m-0 flex w-52 list-none flex-col gap-0.5 rounded-pui-xl border border-pui-border bg-pui-surface p-1.5">
      {items.map((i) => (
        <li key={i.name} className="flex items-center justify-between rounded-pui-md px-2.5 py-1.5 text-sm text-pui-foreground hover:bg-pui-muted">
          {i.name}
          <CountBadge count={i.count} tone={i.name === "Inbox" ? "primary" : "neutral"} label={(n) => `${n} unread ${i.name.toLowerCase()}`} />
        </li>
      ))}
    </ul>
  );
}

function OnAvatars() {
  return (
    <div className="flex items-center gap-6">
      <CountBadge count={4} overlap="circle">
        <span className="grid size-11 place-items-center rounded-full bg-pui-primary text-sm font-semibold text-pui-primary-foreground">MS</span>
      </CountBadge>
      <CountBadge dot tone="success" overlap="circle" placement="bottom-end" label={() => "Online"}>
        <span className="grid size-11 place-items-center rounded-full bg-pui-info text-sm font-semibold text-pui-info-foreground">JW</span>
      </CountBadge>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<CountBadge count={unread}${p.max !== 99 ? ` max={${p.max}}` : ""}${p.dot ? " dot" : ""}${p.tone !== "danger" ? ` tone="${p.tone}"` : ""}${p.placement !== "top-end" ? ` placement="${p.placement}"` : ""}>\n  <IconButton aria-label={\`Notifications, \${unread} unread\`}><BellIcon /></IconButton>\n</CountBadge>`,
  propsTable: propDocs<CountBadgeProps>()([
    { name: "count", type: "number", default: "0", description: "Hidden at 0 unless showZero." },
    { name: "max", type: "number", default: "99", description: "Larger counts show as 99+." },
    { name: "dot", type: "boolean", default: "false", description: "A dot instead of a number." },
    { name: "showZero", type: "boolean", default: "false", description: "Keep the badge at 0." },
    { name: "tone", type: "Tone", default: '"danger"', description: "Badge color." },
    { name: "placement", type: '"top-end" | "top-start" | "bottom-end" | "bottom-start"', default: '"top-end"', description: "Corner when wrapping." },
    { name: "overlap", type: '"rectangle" | "circle"', default: '"rectangle"', description: "circle pulls inward for avatars." },
    { name: "label", type: "(count) => string", default: "n unread", description: "Screen reader text." },
    { name: "children", type: "ReactNode", description: "The anchor; without it the badge is inline." },
  ]),
  a11y: [
    "The visible number is aria-hidden; a visually hidden label (\"8 unread\") is read instead.",
    "Also put the count in the wrapped button's own label, as in the demo, so it is heard on focus.",
  ],
  reducedMotion: "The badge and number change without the bump.",
  examples: [
    { title: "Inline in navigation", description: "No children: the badge sits in the row.", Demo: NavItems },
    { title: "On avatars", description: "overlap=\"circle\" for round anchors.", Demo: OnAvatars },
  ],
};
export default item;
