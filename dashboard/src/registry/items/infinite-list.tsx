import { InfiniteList, type InfiniteListProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  auto: boolean;
  maxAutoLoads: number;
  failEvery: number;
  pages: number;
};
const defaults: DemoProps = { auto: true, maxAutoLoads: 3, failEvery: 0, pages: 5 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "auto", label: "Auto-load" },
  { type: "number", prop: "maxAutoLoads", label: "Max auto-loads (0 = no cap)", min: 0, max: 6, step: 1 },
  { type: "number", prop: "failEvery", label: "Fail every Nth page (0 = never)", min: 0, max: 4, step: 1 },
  { type: "number", prop: "pages", label: "Pages", min: 1, max: 8, step: 1 },
];

const people = ["Ada Park", "Leo Grant", "Mia Chen", "Sam Ortiz", "Noor Haddad", "Iris Lund", "Kai Mensah", "Tess Rowe"];
const actions = ["commented on Q3 roadmap", "merged Checkout v2", "invited 3 teammates", "closed 4 issues", "updated the pricing page", "shared Launch notes"];
const pageSize = 8;

function row(i: number) {
  return { id: i, who: people[i % people.length]!, what: actions[(i * 7) % actions.length]!, mins: 3 + i * 4 };
}

function Feed({ props, height = "h-96" }: { props: DemoProps; height?: string }) {
  const [rows, setRows] = useState(() => Array.from({ length: pageSize }, (_, i) => row(i)));
  const [calls, setCalls] = useState(0);
  const page = rows.length / pageSize;
  const loadMore = () =>
    new Promise<void>((resolve, reject) => {
      const n = calls + 1;
      setCalls(n);
      window.setTimeout(() => {
        if (props.failEvery && n % props.failEvery === 0) {
          reject(new Error("Couldn't reach the server."));
          return;
        }
        setRows((r) => [...r, ...Array.from({ length: pageSize }, (_, i) => row(r.length + i))]);
        resolve();
      }, 900);
    });
  return (
    <div className={`w-full max-w-md overflow-auto rounded-pui-xl border border-pui-border bg-pui-surface ${height}`}>
      <InfiniteList
        label="Team activity"
        hasMore={page < props.pages}
        auto={props.auto}
        maxAutoLoads={props.maxAutoLoads || undefined}
        onLoadMore={loadMore}
      >
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-3 border-b border-pui-border px-3 py-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-pui-full bg-pui-primary/12 text-xs font-semibold text-pui-primary">
              {r.who.split(" ").map((p) => p[0]).join("")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-pui-surface-foreground">
                <strong className="font-semibold">{r.who}</strong> {r.what}
              </span>
              <span className="block text-xs text-pui-muted-foreground">{r.mins} min ago</span>
            </span>
          </li>
        ))}
      </InfiniteList>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return <Feed key={`${props.pages}-${props.failEvery}-${props.maxAutoLoads}-${props.auto}`} props={props} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-44 flex-col gap-1.5 rounded-pui-lg border border-pui-border bg-pui-surface p-2.5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="size-5 rounded-pui-full bg-pui-primary/20" />
          <span className="h-2 flex-1 rounded-pui-full bg-pui-muted" />
        </div>
      ))}
      <span className="mx-auto mt-1 rounded-pui-md border border-pui-border px-2 py-0.5 text-[0.6rem] text-pui-muted-foreground">Load more</span>
    </div>
  );
}

function ButtonOnlyDemo() {
  return (
    <div className="flex justify-center">
      <Feed props={{ auto: false, maxAutoLoads: 0, failEvery: 2, pages: 4 }} height="h-80" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<InfiniteList\n  label="Team activity"\n  hasMore={page < totalPages}\n  onLoadMore={() => fetchNextPage()} // return the promise${p.maxAutoLoads ? `\n  maxAutoLoads={${p.maxAutoLoads}}` : ""}${p.auto ? "" : "\n  auto={false}"}\n>\n  {rows.map((r) => <li key={r.id}>{r.title}</li>)}\n</InfiniteList>`,
  propsTable: propDocs<InfiniteListProps>()([
    { name: "children", type: "ReactNode", description: "The loaded rows, as <li> elements." },
    { name: "onLoadMore", type: "() => void | Promise<unknown>", description: "Loads the next page. Return the promise so loading and errors are tracked for you." },
    { name: "hasMore", type: "boolean", default: "false", description: "More pages exist." },
    { name: "auto", type: "boolean", default: "true", description: "Load from the sentinel. Off: Load more only." },
    { name: "maxAutoLoads", type: "number", description: "Auto-load this many pages, then wait for Load more so the footer stays reachable." },
    { name: "threshold", type: "string", default: '"320px"', description: "How early to load, as a CSS margin below the scroll area." },
    { name: "loading", type: "boolean", description: "Controlled loading state." },
    { name: "error", type: "string | null", description: "Controlled error message." },
    { name: "skeletonCount", type: "number", default: "3", description: "Skeleton rows while loading." },
    { name: "renderSkeleton", type: "(index: number) => ReactNode", description: "Custom skeleton row." },
    { name: "label", type: "string", default: '"Results"', description: "Accessible name of the list." },
    { name: "endMessage", type: "ReactNode", description: "Shown when everything is loaded." },
    { name: "labels", type: "Partial<Record<…, string>>", description: "Override any label; loaded uses {n}." },
  ]),
  a11y: [
    "The list is a named <ul> with aria-busy while a page loads; skeleton rows are hidden from assistive tech.",
    "Load more is always a real button, so keyboard and switch users never depend on scrolling.",
    'A polite status announces "Loading more…", "8 more loaded" and the end of the list.',
  ],
  reducedMotion: "The footer states cross-fade without moving, and skeletons keep their shimmer setting.",
  examples: [
    { title: "Button only, with failures", description: "Auto-load off and every second page fails, so you can try Retry.", Demo: ButtonOnlyDemo },
  ],
};
export default item;
