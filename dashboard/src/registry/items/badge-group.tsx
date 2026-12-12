import { BadgeGroup, type BadgeGroupProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  tone: NonNullable<BadgeGroupProps["tone"]>;
  size: NonNullable<BadgeGroupProps["size"]>;
  badgePosition: NonNullable<BadgeGroupProps["badgePosition"]>;
  badge: string;
  label: string;
  dismissible: boolean;
};
const defaults: DemoProps = { tone: "primary", size: "md", badgePosition: "leading", badge: "New", label: "Offline mode is here. See what's changed", dismissible: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "neutral", "success", "warning", "danger", "info"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
  { type: "select", prop: "badgePosition", label: "Badge position", options: ["leading", "trailing"] },
  { type: "text", prop: "badge", label: "Badge", maxLength: 16 },
  { type: "text", prop: "label", label: "Message", maxLength: 80 },
  { type: "boolean", prop: "dismissible", label: "Dismissible" },
];

function Preview({ props }: { props: DemoProps }) {
  const [hidden, setHidden] = useState(false);
  const { label, dismissible, ...rest } = props;
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4 text-center">
      {hidden ? (
        <button type="button" onClick={() => setHidden(false)} className="cursor-pointer border-0 bg-transparent text-xs text-pui-primary-text underline">
          Show the pill again
        </button>
      ) : (
        <BadgeGroup {...rest} href="#/components/badge-group" onDismiss={dismissible ? () => setHidden(true) : undefined}>
          {label}
        </BadgeGroup>
      )}
      <h3 className="m-0 text-3xl font-semibold tracking-tight text-pui-foreground">Notes that work anywhere</h3>
      <p className="m-0 max-w-md text-sm text-pui-muted-foreground">Write on the train, sync when you land. Every change merges cleanly.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <BadgeGroup badge="New" size="sm">
        Offline mode is here
      </BadgeGroup>
    </div>
  );
}

function Tones() {
  return (
    <div className="flex flex-col items-start gap-2.5">
      <BadgeGroup tone="success" badge="Live" onClick={() => undefined}>
        All systems operational
      </BadgeGroup>
      <BadgeGroup tone="warning" badge="Beta" onClick={() => undefined}>
        Try the new editor
      </BadgeGroup>
      <BadgeGroup tone="danger" badge="Action needed" badgePosition="trailing" onClick={() => undefined}>
        Your card expires soon
      </BadgeGroup>
      <BadgeGroup tone="info" badge="v4.12">
        Released 2 days ago
      </BadgeGroup>
      <BadgeGroup tone="neutral" badge="Hiring" size="sm" href="#/components/badge-group">
        We're hiring designers
      </BadgeGroup>
    </div>
  );
}

function Narrow() {
  return (
    <div className="w-64 rounded-pui-lg border border-dashed border-pui-border p-3">
      <BadgeGroup badge="Update" href="#/components/badge-group">
        Billing now supports invoices in 14 currencies, with automatic tax for the EU and UK
      </BadgeGroup>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<BadgeGroup badge="${p.badge}"${p.tone !== "primary" ? ` tone="${p.tone}"` : ""}${p.size !== "md" ? ` size="${p.size}"` : ""}${p.badgePosition !== "leading" ? ` badgePosition="${p.badgePosition}"` : ""} href="/changelog"${p.dismissible ? " onDismiss={hide}" : ""}>\n  ${p.label}\n</BadgeGroup>`,
  propsTable: propDocs<BadgeGroupProps>()([
    { name: "badge", type: "ReactNode", required: true, description: "Short tag inside the pill." },
    { name: "children", type: "ReactNode", required: true, description: "Message; long strings truncate with a tooltip." },
    { name: "tone", type: '"primary" | "neutral" | "success" | "warning" | "danger" | "info"', default: '"primary"', description: "Colour." },
    { name: "badgePosition", type: '"leading" | "trailing"', default: '"leading"', description: "Badge before or after the message." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "28 or 32 px tall." },
    { name: "href", type: "string", description: "Renders the pill as a link." },
    { name: "onClick", type: "() => void", description: "Renders the pill as a button." },
    { name: "onDismiss", type: "() => void", description: "Adds a dismiss button outside the link." },
  ]),
  keyboard: [{ keys: "Tab / Enter", action: "Follow the link or press the button; dismiss is a separate stop" }],
  a11y: [
    "Rendered as a real link or button only when it does something; otherwise plain text.",
    "Dismiss sits beside the link, never inside it, so there are no nested controls.",
  ],
  reducedMotion: "The arrow doesn't nudge on hover.",
  examples: [
    { title: "Tones", description: "Status, beta, warning and release notes.", Demo: Tones },
    { title: "Long message", description: "Truncates in a narrow column; hover for the full text.", Demo: Narrow },
  ],
};
export default item;
