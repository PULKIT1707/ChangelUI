import { Toggletip, type ToggletipProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { side: "top" | "right" | "bottom" | "left"; tone: "neutral" | "info"; size: "sm" | "md"; withAction: boolean };
const defaults: DemoProps = { side: "top", tone: "neutral", size: "md", withAction: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "side", label: "Side", options: ["top", "right", "bottom", "left"] },
  { type: "select", prop: "tone", label: "Tone", options: ["neutral", "info"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
  { type: "boolean", prop: "withAction", label: "Learn more action" },
];

const field = "h-9 w-full rounded-pui-md border border-pui-input bg-pui-background px-3 text-sm text-pui-foreground outline-none focus-visible:ring-2 focus-visible:ring-pui-ring";

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <div className="flex items-center gap-1">
        <label htmlFor="tt-seats" className="text-sm font-medium text-pui-foreground">
          Billable seats
        </label>
        <Toggletip
          label="About billable seats"
          title="What counts as a seat?"
          content="Anyone who can edit. Viewers and guests are free, and removed members stop counting at the next invoice."
          action={props.withAction ? { label: "See pricing details", href: "#pricing" } : undefined}
          side={props.side}
          tone={props.tone}
          size={props.size}
        />
      </div>
      <input id="tt-seats" type="number" defaultValue={12} className={field} />
      <p className="m-0 text-xs text-pui-muted-foreground">You are billed for 12 of 15 members.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex items-center gap-1 text-sm font-medium text-pui-foreground">
      Retention period <Toggletip content="x" tabIndex={-1} />
    </div>
  );
}

function SettingsRows() {
  const rows = [
    { name: "Two-step sign in", tip: "Asks for a code from your authenticator app when you sign in on a new device." },
    { name: "Session length", tip: "How long you stay signed in when idle. Shorter is safer on shared computers." },
    { name: "Login alerts", tip: "Emails you when someone signs in from a new browser or country." },
  ];
  return (
    <ul className="m-0 flex w-full max-w-sm list-none flex-col divide-y divide-pui-border rounded-pui-xl border border-pui-border bg-pui-surface p-0">
      {rows.map((r) => (
        <li key={r.name} className="flex items-center justify-between px-4 py-3 text-sm text-pui-foreground">
          <span className="inline-flex items-center gap-1">
            {r.name}
            <Toggletip size="sm" label={`About ${r.name.toLowerCase()}`} content={r.tip} side="right" />
          </span>
          <span className="text-xs text-pui-muted-foreground">On</span>
        </li>
      ))}
    </ul>
  );
}

function InlineTerm() {
  return (
    <p className="m-0 max-w-sm text-sm leading-relaxed text-pui-foreground">
      Your plan includes 10,000{" "}
      <Toggletip tone="info" title="Monthly active users" content="People who opened your app at least once this calendar month. Bots and test accounts are excluded.">
        MAUs
      </Toggletip>{" "}
      and unlimited projects.
    </p>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<Toggletip\n  label="About billable seats"\n  title="What counts as a seat?"\n  content="Anyone who can edit. Viewers and guests are free."${p.withAction ? `\n  action={{ label: "See pricing details", href: "/pricing" }}` : ""}${p.side !== "top" ? `\n  side="${p.side}"` : ""}${p.tone !== "neutral" ? `\n  tone="${p.tone}"` : ""}${p.size !== "md" ? `\n  size="${p.size}"` : ""}\n/>`,
  propsTable: propDocs<ToggletipProps>()([
    { name: "content", type: "ReactNode", required: true, description: "The explanation." },
    { name: "title", type: "ReactNode", description: "Bold first line; also names the bubble." },
    { name: "label", type: "string", default: '"More information"', description: "Accessible name of the icon button." },
    { name: "action", type: "{ label; href?; onClick? }", description: "A Learn more link or button." },
    { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"top"', description: "Preferred side; flips when there is no room." },
    { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "Alignment along the side." },
    { name: "tone", type: '"neutral" | "info"', default: '"neutral"', description: "Trigger color." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "14 or 16 px icon." },
    { name: "children", type: "ReactNode", description: "Custom trigger, such as an underlined term." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called on open and close." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Open or close" },
    { keys: "Tab", action: "Move to the action; leaving closes" },
    { keys: "Esc", action: "Close and return focus to the icon" },
  ],
  a11y: [
    "A real button with aria-expanded, so it works on touch, keyboard and screen readers, unlike hover-only tooltips.",
    "The bubble is a dialog named by its title and receives focus when it opens.",
    "Icon-only triggers need a label; the default is \"More information\".",
  ],
  reducedMotion: "The bubble fades without scaling.",
  examples: [
    { title: "Settings rows", description: "Small icons next to each setting name.", Demo: SettingsRows },
    { title: "Inline term", description: "Any text can be the trigger.", Demo: InlineTerm },
  ],
};
export default item;
