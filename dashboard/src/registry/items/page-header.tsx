import { Badge, Button, PageHeader, type PageHeaderProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { breadcrumbs: boolean; tabs: boolean; actions: boolean; media: boolean; title: string };
const defaults: DemoProps = { breadcrumbs: true, tabs: true, actions: true, media: true, title: "Checkout redesign" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "title", label: "Title", maxLength: 60 },
  { type: "boolean", prop: "breadcrumbs", label: "Breadcrumbs" },
  { type: "boolean", prop: "tabs", label: "Tabs" },
  { type: "boolean", prop: "actions", label: "Actions" },
  { type: "boolean", prop: "media", label: "Media" },
];

const CRUMBS = [
  { label: "Workspace", href: "#/components/page-header" },
  { label: "Projects", href: "#/components/page-header" },
  { label: "Checkout redesign" },
];
const TABS = [
  { id: "overview", label: "Overview" },
  { id: "issues", label: "Issues", count: 12 },
  { id: "files", label: "Files", count: 48 },
  { id: "settings", label: "Settings" },
];

function Logo() {
  return (
    <span aria-hidden="true" className="inline-flex size-12 items-center justify-center rounded-pui-lg bg-linear-to-br from-pui-primary to-pui-info text-lg font-bold text-pui-primary-foreground">
      CR
    </span>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [tab, setTab] = useState("overview");
  return (
    <div className="w-full max-w-3xl rounded-pui-xl border border-pui-border bg-pui-background px-6 pt-5">
      <PageHeader
        titleAs="h2"
        title={props.title}
        description="Simplify the three-step checkout into one page with saved payment methods."
        breadcrumbs={props.breadcrumbs ? CRUMBS : undefined}
        media={props.media ? <Logo /> : undefined}
        meta={
          <Badge tone="success" dot>
            On track
          </Badge>
        }
        actions={
          props.actions ? (
            <>
              <Button variant="outline" tone="neutral" size="sm">
                Share
              </Button>
              <Button size="sm">New issue</Button>
            </>
          ) : undefined
        }
        tabs={props.tabs ? TABS : undefined}
        activeTab={tab}
        onTabChange={setTab}
      />
      <p className="m-0 py-5 text-sm text-pui-muted-foreground">
        Showing <span className="font-medium text-pui-foreground">{TABS.find((t) => t.id === tab)?.label}</span>.
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <PageHeader titleAs="h3" title="Projects" description="12 active" tabs={TABS.slice(0, 3)} />
    </div>
  );
}

function Sticky() {
  return (
    <div className="h-72 w-full max-w-2xl overflow-y-auto rounded-pui-xl border border-pui-border bg-pui-background px-5" aria-label="Scrollable page">
      <PageHeader
        sticky
        titleAs="h3"
        title="Billing"
        description="Plans, invoices and payment methods for your team."
        actions={<Button size="sm">Upgrade</Button>}
      />
      <div className="grid gap-3 pb-6">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="rounded-pui-lg border border-pui-border p-4 text-sm text-pui-muted-foreground">
            Invoice #{2040 + i} · ${(49 + i * 3).toFixed(2)} · Paid
          </div>
        ))}
      </div>
    </div>
  );
}

function Simple() {
  return (
    <div className="w-full max-w-2xl">
      <PageHeader
        titleAs="h3"
        title="Members"
        description="Invite people and manage their roles."
        breadcrumbs={[{ label: "Settings", href: "#/components/page-header" }, { label: "Members" }]}
        actions={
          <>
            <Button variant="ghost" tone="neutral" size="sm">
              Export CSV
            </Button>
            <Button size="sm">Invite</Button>
          </>
        }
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
    `<PageHeader\n  title="${p.title}"\n  description="Simplify the three-step checkout…"${p.breadcrumbs ? `\n  breadcrumbs={[{ label: "Projects", href: "/projects" }, { label: "${p.title}" }]}` : ""}${p.media ? "\n  media={<ProjectLogo />}" : ""}\n  meta={<Badge tone="success" dot>On track</Badge>}${p.actions ? "\n  actions={<Button>New issue</Button>}" : ""}${p.tabs ? `\n  tabs={[{ id: "overview", label: "Overview" }, { id: "issues", label: "Issues", count: 12 }]}\n  activeTab={tab}\n  onTabChange={setTab}` : ""}\n/>`,
  propsTable: propDocs<PageHeaderProps>()([
    { name: "title", type: "ReactNode", required: true, description: "Page title." },
    { name: "titleAs", type: '"h1" | "h2" | "h3"', default: '"h1"', description: "Heading element for the title." },
    { name: "description", type: "ReactNode", description: "One line under the title; hidden while condensed." },
    { name: "breadcrumbs", type: "PageHeaderCrumb[]", description: "Trail; on phones it becomes a Back link to the nearest parent." },
    { name: "media", type: "ReactNode", description: "Leading avatar, logo or icon." },
    { name: "meta", type: "ReactNode", description: "Badges or status beside the title." },
    { name: "actions", type: "ReactNode", description: "Buttons on the right; they wrap on narrow screens." },
    { name: "tabs", type: "PageHeaderTab[]", description: "Section tabs with optional counts and hrefs." },
    { name: "activeTab", type: "string", description: "Controlled active tab." },
    { name: "defaultTab", type: "string", description: "Initial tab when uncontrolled; default the first." },
    { name: "onTabChange", type: "(id: string) => void", description: "Called when a tab is picked." },
    { name: "sticky", type: "boolean", default: "false", description: "Sticks to the top and condenses once scrolled." },
  ]),
  keyboard: [{ keys: "Tab / Enter", action: "Move through breadcrumbs, actions and tabs" }],
  a11y: [
    "Breadcrumbs are a labelled nav with aria-current on the page.",
    "Tabs are navigation labelled by the title; the current one has aria-current=page.",
    "The title is a real heading; pick the level with titleAs.",
  ],
  reducedMotion: "The tab indicator and the condensing description switch without animation.",
  examples: [
    { title: "Sticky and condensing", description: "Scroll the box: the header sticks, shrinks and drops the description.", Demo: Sticky, wide: true },
    { title: "Settings page", description: "Breadcrumbs and two actions, no tabs.", Demo: Simple, wide: true },
  ],
};
export default item;
