import { BentoCard, BentoGrid, type BentoCardProps, type BentoGridProps } from "changelui";
import type * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { columns: "2" | "3" | "4"; rowHeight: number; links: boolean };
const defaults: DemoProps = { columns: "3", rowHeight: 190, links: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "columns", label: "Columns", options: ["2", "3", "4"] },
  { type: "number", prop: "rowHeight", label: "Row height", min: 140, max: 280, step: 10 },
  { type: "boolean", prop: "links", label: "Card links" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/** Mini sparkline-style bars for the analytics card. */
function BarsVisual() {
  const h = [38, 52, 44, 70, 58, 82, 66, 90, 74, 96];
  return (
    <svg viewBox="0 0 220 110" className="h-full max-h-36 w-full px-6 pt-6" role="presentation">
      {h.map((v, i) => (
        <rect key={i} x={i * 22 + 4} y={110 - v} width="14" height={v} rx="3" className="fill-pui-primary" opacity={0.35 + i * 0.065} />
      ))}
    </svg>
  );
}

function ChatVisual() {
  return (
    <div className="flex w-full flex-col gap-2 px-6 pt-6 text-xs">
      <span className="w-fit max-w-[75%] rounded-pui-lg rounded-bl-sm bg-pui-muted px-3 py-2 text-pui-foreground">Can we move the launch to Friday?</span>
      <span className="ml-auto w-fit max-w-[75%] rounded-pui-lg rounded-br-sm bg-pui-primary px-3 py-2 text-pui-primary-foreground">Yes, I updated the plan.</span>
      <span className="w-fit max-w-[75%] rounded-pui-lg rounded-bl-sm bg-pui-muted px-3 py-2 text-pui-foreground">Perfect, thanks!</span>
    </div>
  );
}

function RingVisual() {
  return (
    <svg viewBox="0 0 120 120" className="size-28 pt-4" role="presentation">
      <circle cx="60" cy="60" r="44" fill="none" strokeWidth="12" className="stroke-pui-muted" />
      <path d="M60 16 A44 44 0 1 1 20.4 79.2" fill="none" strokeWidth="12" strokeLinecap="round" className="stroke-pui-primary" />
      <text x="60" y="66" textAnchor="middle" className="fill-pui-foreground text-[18px] font-semibold">74%</text>
    </svg>
  );
}

function ChipsVisual() {
  const tags = ["Slack", "GitHub", "Linear", "Figma", "Notion", "Stripe"];
  return (
    <div className="flex flex-wrap justify-center gap-2 px-6 pt-6">
      {tags.map((t) => (
        <span key={t} className="rounded-pui-full border border-pui-border bg-pui-background px-3 py-1 text-xs font-medium text-pui-foreground">
          {t}
        </span>
      ))}
    </div>
  );
}

/** The demo links point at "#"; keep the dashboard's hash route in place. */
const noJump = (e: React.MouseEvent) => {
  if ((e.target as HTMLElement).closest("a")) e.preventDefault();
};

function Preview({ props }: { props: DemoProps }) {
  const href = props.links ? "#" : undefined;
  const cols = Number(props.columns) as 2 | 3 | 4;
  return (
    <BentoGrid columns={cols} rowHeight={props.rowHeight} className="max-w-4xl" onClick={noJump}>
      <BentoCard
        colSpan={2}
        title="Revenue analytics"
        description="See MRR, churn and expansion in one view, updated every minute."
        icon={<Icon d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6" />}
        visual={<BarsVisual />}
        href={href}
      />
      <BentoCard
        rowSpan={2}
        title="Team inbox"
        description="Shared threads with assignments, so no customer waits twice."
        icon={<Icon d="M4 6h16v12H4zM4 7l8 6 8-6" />}
        visual={<ChatVisual />}
        href={href}
        cta="Open inbox"
      />
      <BentoCard title="Goals" description="Track quarterly targets." icon={<Icon d="M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />} visual={<RingVisual />} href={href} />
      <BentoCard title="Integrations" description="Connect the tools you already use." icon={<Icon d="M9 7H6a3 3 0 0 0 0 6h3M15 7h3a3 3 0 0 1 0 6h-3M8 10h8" />} visual={<ChipsVisual />} href={href} />
    </BentoGrid>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none grid w-56 grid-cols-3 gap-1.5">
      <span className="col-span-2 h-12 rounded-pui-md border border-pui-border bg-pui-surface" />
      <span className="row-span-2 rounded-pui-md border border-pui-primary/40 bg-pui-primary/10" />
      <span className="h-12 rounded-pui-md border border-pui-border bg-pui-surface" />
      <span className="h-12 rounded-pui-md border border-pui-border bg-pui-surface" />
    </div>
  );
}

/** Text-only cards in a four-column layout for a pricing page "what's included" section. */
function IncludedDemo() {
  const items: { t: string; d: string; span?: BentoCardProps["colSpan"] }[] = [
    { t: "Unlimited projects", d: "No caps on boards, docs or members.", span: 2 },
    { t: "SSO & SCIM", d: "Okta, Entra and Google." },
    { t: "Audit log", d: "Every change, exportable." },
    { t: "99.99% uptime", d: "Backed by a written SLA." },
    { t: "Priority support", d: "Under 1 hour first response, around the clock.", span: 2 },
    { t: "Data residency", d: "EU or US hosting." },
  ];
  return (
    <BentoGrid columns={4} rowHeight={120} className="max-w-4xl">
      {items.map((x) => (
        <BentoCard key={x.t} colSpan={x.span} title={x.t} description={x.d} />
      ))}
    </BentoGrid>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<BentoGrid columns={${props.columns}} rowHeight={${props.rowHeight}}>\n  <BentoCard\n    colSpan={2}\n    title="Revenue analytics"\n    description="See MRR, churn and expansion in one view."\n    icon={<ChartIcon />}\n    visual={<RevenueBars />}${props.links ? '\n    href="/analytics"' : ""}\n  />\n  <BentoCard rowSpan={2} title="Team inbox" visual={<ChatPreview />}${props.links ? ' href="/inbox" cta="Open inbox"' : ""} />\n  <BentoCard title="Goals" />\n  <BentoCard title="Integrations" />\n</BentoGrid>`,
  propsTable: [
    ...propDocs<BentoGridProps>()([
      { name: "columns", type: "2 | 3 | 4", default: "3", description: "BentoGrid: columns from the md breakpoint; one column below it." },
      { name: "rowHeight", type: "number", default: "200", description: "BentoGrid: minimum height of one row in px." },
    ]),
    ...propDocs<BentoCardProps>()([
      { name: "title", type: "ReactNode", required: true, description: "BentoCard: card heading (an h3)." },
      { name: "description", type: "ReactNode", description: "BentoCard: supporting text." },
      { name: "icon", type: "ReactNode", description: "BentoCard: small icon in a tinted tile." },
      { name: "visual", type: "ReactNode", description: "BentoCard: illustration or live UI on top; zooms slightly on hover." },
      { name: "colSpan", type: "1 | 2 | 3 | 4", default: "1", description: "BentoCard: columns spanned." },
      { name: "rowSpan", type: "1 | 2 | 3", default: "1", description: "BentoCard: rows spanned." },
      { name: "href", type: "string", description: "BentoCard: makes the whole card a link with a call to action." },
      { name: "cta", type: "ReactNode", default: "\"Learn more\"", description: "BentoCard: call to action text." },
    ]),
  ],
  keyboard: [{ keys: "Tab", action: "Focus the card link; the call to action slides in" }],
  a11y: [
    "Each card title is an h3; the link is named by its call to action and described by the title.",
    "The link stretches over the whole card, so there is one tab stop per card and no nested links.",
    "Visuals are decorative and hidden from assistive tech.",
  ],
  reducedMotion: "No pointer highlight or zoom; the call to action still appears on hover and focus.",
  examples: [{ title: "What's included", description: "Text-only cards on four columns.", Demo: IncludedDemo }],
};
export default item;
