import { CollapsingHeader, type CollapsingHeaderProps } from "changelui";
import { useRef, type ReactNode, type RefObject } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { title: string; subtitle: string; search: boolean; collapseDistance: number };
const defaults: DemoProps = { title: "Messages", subtitle: "4 unread", search: true, collapseDistance: 44 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "title", label: "Title", maxLength: 24 },
  { type: "text", prop: "subtitle", label: "Subtitle", maxLength: 30 },
  { type: "boolean", prop: "search", label: "Search field" },
  { type: "number", prop: "collapseDistance", label: "Collapse distance", min: 16, max: 120, step: 4 },
];

const btn =
  "inline-flex h-8 cursor-pointer items-center gap-1 rounded-pui-md border-0 bg-transparent px-2 text-sm font-medium text-pui-primary-text outline-none hover:bg-pui-primary/10 focus-visible:ring-2 focus-visible:ring-pui-ring";

function Rows({ n }: { n: number }) {
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {Array.from({ length: n }, (_, i) => (
        <li key={i} className="flex items-center gap-3 border-b border-pui-border px-4 py-3">
          <span className="size-9 shrink-0 rounded-pui-full bg-pui-primary/15" />
          <span className="flex flex-1 flex-col gap-1.5">
            <span className="h-2.5 w-1/3 rounded-pui-sm bg-pui-muted" />
            <span className="h-2.5 w-4/5 rounded-pui-sm bg-pui-muted/70" />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Phone({ children, scrollRef }: { children: ReactNode; scrollRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="h-[480px] w-[320px] overflow-hidden rounded-[2rem] border-[6px] border-pui-foreground/85 bg-pui-background shadow-lg">
      <div ref={scrollRef} className="h-full overflow-y-auto outline-none">
        {children}
      </div>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <div className="flex flex-col items-center gap-2">
      <Phone scrollRef={scrollRef}>
        <CollapsingHeader
          title={props.title || "Messages"}
          subtitle={props.subtitle || undefined}
          scrollContainer={scrollRef}
          collapseDistance={props.collapseDistance}
          level={2}
          leading={
            <button type="button" className={btn}>
              Edit
            </button>
          }
          actions={
            <button type="button" className={btn} aria-label="New message">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5" aria-hidden="true">
                <path d="M4 20h4L19 9l-4-4L4 16z" />
              </svg>
            </button>
          }
        >
          {props.search ? (
            <input
              type="search"
              placeholder="Search"
              aria-label="Search messages"
              className="h-9 w-full rounded-pui-lg border-0 bg-pui-muted px-3 text-sm text-pui-foreground outline-none placeholder:text-pui-muted-foreground focus-visible:ring-2 focus-visible:ring-pui-ring"
            />
          ) : null}
        </CollapsingHeader>
        <Rows n={14} />
      </Phone>
      <span className="text-xs text-pui-muted-foreground">Scroll inside the phone.</span>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-background">
      <CollapsingHeader title="Inbox" subtitle="2 unread" level={3} />
    </div>
  );
}

function Settings() {
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <Phone scrollRef={scrollRef}>
      <CollapsingHeader
        title="Settings"
        scrollContainer={scrollRef}
        level={2}
        leading={
          <button type="button" className={btn}>
            ‹ Back
          </button>
        }
      />
      <div className="flex flex-col gap-4 px-4 pb-6">
        {["Account", "Notifications", "Privacy", "Appearance", "Storage", "Help"].map((group) => (
          <section key={group} className="overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
            <p className="m-0 border-b border-pui-border px-3 py-2 text-sm font-medium text-pui-foreground">{group}</p>
            <p className="m-0 px-3 py-2 text-xs text-pui-muted-foreground">Options for {group.toLowerCase()}</p>
          </section>
        ))}
      </div>
    </Phone>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<CollapsingHeader\n  title="${p.title}"${p.subtitle ? `\n  subtitle="${p.subtitle}"` : ""}\n  leading={<EditButton />}\n  actions={<ComposeButton />}${p.collapseDistance !== 44 ? `\n  collapseDistance={${p.collapseDistance}}` : ""}\n>${p.search ? "\n  <SearchField />" : ""}\n</CollapsingHeader>`,
  propsTable: propDocs<CollapsingHeaderProps>()([
    { name: "title", type: "ReactNode", required: true, description: "Large title, and the compact title once collapsed." },
    { name: "subtitle", type: "ReactNode", description: "Small line under the large title." },
    { name: "leading", type: "ReactNode", description: "Left side of the bar (back, edit)." },
    { name: "actions", type: "ReactNode", description: "Right side of the bar." },
    { name: "children", type: "ReactNode", description: "Under the large title, for example a search field." },
    { name: "scrollContainer", type: "RefObject<HTMLElement>", description: "Scroll box the header sits at the top of. Default: the window." },
    { name: "collapseDistance", type: "number", default: "44", description: "Scroll distance over which the title collapses." },
    { name: "level", type: "1 | 2 | 3", default: "1", description: "Heading level of the title." },
  ]),
  a11y: [
    "A header landmark with one real heading; the compact bar title is aria-hidden.",
    "Leading and action slots keep their own focus order and labels.",
  ],
  reducedMotion: "The large and compact titles switch instantly instead of cross-fading and scaling.",
  examples: [{ title: "Settings screen", description: "Back button and grouped content, no subtitle.", Demo: Settings }],
};
export default item;
