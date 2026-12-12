import { TargetCursor, type TargetCursorProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { color: string; spin: boolean; gap: number; size: number; hideCursor: boolean };
const defaults: DemoProps = { color: "foreground", spin: true, gap: 6, size: 28, hideCursor: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "color", label: "Color", options: ["foreground", "primary", "chart-2", "danger"] },
  { type: "boolean", prop: "spin", label: "Spin while idle" },
  { type: "number", prop: "gap", label: "Gap", min: 0, max: 16, step: 1 },
  { type: "number", prop: "size", label: "Free size", min: 16, max: 48, step: 2 },
  { type: "boolean", prop: "hideCursor", label: "Hide native cursor" },
];
const btn =
  "inline-flex h-10 items-center rounded-pui-md px-4 text-sm font-medium outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring";
function Preview({ props }: { props: DemoProps }) {
  return (
    <TargetCursor
      color={`var(--pui-${props.color})`}
      spin={props.spin}
      gap={props.gap}
      size={props.size}
      hideCursor={props.hideCursor}
      className="w-full max-w-2xl rounded-pui-xl border border-pui-border bg-pui-surface p-8"
    >
      <div className="flex flex-col items-center gap-6 text-center">
        <span className="rounded-pui-full border border-pui-border px-3 py-1 text-xs text-pui-muted-foreground">v2.4 is out</span>
        <h2 className="m-0 max-w-md text-3xl font-semibold tracking-tight text-pui-foreground">Ship the release notes your users actually read</h2>
        <p className="m-0 max-w-sm text-sm text-pui-muted-foreground">Move the pointer around: the brackets lock onto anything you can click.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" className={`${btn} bg-pui-primary text-pui-primary-foreground`}>
            Start free
          </button>
          <button type="button" className={`${btn} border border-pui-border text-pui-foreground`}>
            Book a demo
          </button>
        </div>
        <nav aria-label="Footer" className="flex gap-5 text-sm">
          {["Docs", "Changelog", "Status"].map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`} onClick={(e) => e.preventDefault()} className="rounded-pui-sm text-pui-muted-foreground hover:text-pui-foreground">
              {l}
            </a>
          ))}
        </nav>
      </div>
    </TargetCursor>
  );
}
function Mini() {
  return (
    <div className="relative flex h-16 w-28 items-center justify-center rounded-pui-lg border border-pui-border bg-pui-surface">
      <span className="rounded-pui-sm bg-pui-primary px-2 py-1 text-[10px] text-pui-primary-foreground">Click</span>
      {["left-4 top-3 border-l-2 border-t-2", "right-4 top-3 border-r-2 border-t-2", "bottom-3 right-4 border-b-2 border-r-2", "bottom-3 left-4 border-b-2 border-l-2"].map((c) => (
        <span key={c} className={`absolute size-2 border-pui-foreground ${c}`} />
      ))}
    </div>
  );
}
/** Product tiles marked with data-cursor-target. */
function TilesDemo() {
  const tiles = [
    { name: "Analytics", note: "Funnels and retention" },
    { name: "Billing", note: "Plans, invoices, tax" },
    { name: "Auth", note: "SSO and passkeys" },
    { name: "Storage", note: "Files and images" },
  ];
  return (
    <TargetCursor color="var(--pui-primary)" gap={4} className="grid w-full max-w-xl grid-cols-2 gap-3 rounded-pui-xl p-2">
      {tiles.map((t) => (
        <div key={t.name} data-cursor-target="" className="rounded-pui-lg border border-pui-border bg-pui-surface p-4">
          <div className="text-sm font-semibold text-pui-foreground">{t.name}</div>
          <div className="text-xs text-pui-muted-foreground">{t.note}</div>
        </div>
      ))}
    </TargetCursor>
  );
}
/** Dark game-style menu with a custom selector. */
function HudDemo() {
  return (
    <TargetCursor
      selector="[data-hud]"
      color="var(--pui-chart-2)"
      spin={false}
      gap={8}
      className="w-full max-w-sm rounded-pui-xl bg-pui-foreground p-6"
    >
      <ul className="m-0 flex list-none flex-col items-start gap-2 p-0 font-mono text-sm uppercase tracking-widest text-pui-background">
        {["Continue", "New run", "Loadout", "Settings"].map((l) => (
          <li key={l}>
            <button type="button" data-hud="" className="cursor-pointer bg-transparent px-1 py-1 text-inherit outline-hidden focus-visible:outline-2 focus-visible:outline-pui-ring">
              {l}
            </button>
          </li>
        ))}
      </ul>
    </TargetCursor>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<TargetCursor${p.color !== "foreground" ? ` color="var(--pui-${p.color})"` : ""}${p.spin ? "" : " spin={false}"}${p.gap !== 6 ? ` gap={${p.gap}}` : ""}${p.size !== 28 ? ` size={${p.size}}` : ""}${p.hideCursor ? "" : " hideCursor={false}"}>\n  <button>Start free</button>\n  <a href="/docs">Docs</a>\n</TargetCursor>`,
  propsTable: propDocs<TargetCursorProps>()([
    { name: "selector", type: "string", default: '"a[href], button:not(:disabled), [role=button], [data-cursor-target]"', description: "Elements the brackets snap to." },
    { name: "spin", type: "boolean", default: "true", description: "Spin the brackets slowly while they float free." },
    { name: "color", type: "string", default: '"var(--pui-foreground)"', description: "Bracket color." },
    { name: "size", type: "number", default: "28", description: "Free-floating bracket size in px." },
    { name: "gap", type: "number", default: "6", description: "Space between a snapped target and the brackets in px." },
    { name: "hideCursor", type: "boolean", default: "true", description: "Hide the native cursor inside the area (fine pointers only)." },
  ]),
  a11y: [
    "The brackets are an aria-hidden overlay that ignores pointer events; the wrapped links and buttons keep their roles, labels and clicks.",
    "Keyboard focus still shows each control's own focus ring; the brackets only follow the mouse.",
    "Touch pointers are ignored and the native cursor stays on coarse pointers.",
  ],
  reducedMotion: "The native cursor stays visible, the brackets stop spinning and jump instead of gliding.",
  examples: [
    { title: "Product tiles", description: "Cards marked with data-cursor-target get bracketed like buttons.", Demo: TilesDemo },
    { title: "Game menu", description: "A custom selector, no spin and a wider gap on a dark panel.", Demo: HudDemo },
  ],
};
export default item;
