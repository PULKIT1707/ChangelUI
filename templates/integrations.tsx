/**
 * Integrations directory. Built for finding the one you need and knowing what it will do before
 * you click Connect: search that highlights matches (press / to focus it), category filters with
 * live counts, a "connected only" switch, cards that re-flow as the filters change, and a detail
 * drawer that lists what the integration reads and writes, the setup steps and a connect button
 * that shows its progress. An empty result offers to clear filters or request the integration.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace
 * INTEGRATIONS with your catalog and `connect` with your OAuth flow. Wrap your app in
 * <MotionConfig reducedMotion="user">; cards then appear and re-flow without moving.
 */
import { Badge } from "changelui/badge";
import { Button } from "changelui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "changelui/drawer";
import { Input } from "changelui/input";
import { springs } from "changelui/motion-presets";
import { Switch } from "changelui/switch";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type Category = "Communication" | "Developer tools" | "Data" | "CRM" | "Payments";
const CATEGORIES: Category[] = ["Communication", "Developer tools", "Data", "CRM", "Payments"];
interface Integration {
  id: string;
  name: string;
  category: Category;
  blurb: string;
  /** What the integration can read and write once connected. */
  scopes: string[];
  steps: string[];
  installs: string;
  color: string;
  popular?: boolean;
}
const INTEGRATIONS: Integration[] = [
  { id: "chatter", name: "Chatter", category: "Communication", blurb: "Post alerts and digests to channels, reply to threads.", scopes: ["Post messages to channels you pick", "Read channel names"], steps: ["Sign in to your workspace", "Pick the channels", "Choose which events post"], installs: "12.4k", color: "var(--pui-chart-1)", popular: true },
  { id: "mailroom", name: "Mailroom", category: "Communication", blurb: "Send transactional email from your own domain.", scopes: ["Send email as your verified domain", "Read bounce and open events"], steps: ["Add two DNS records", "Verify the domain"], installs: "8.1k", color: "var(--pui-chart-2)" },
  { id: "pagerline", name: "Pagerline", category: "Communication", blurb: "Page the on-call person when a check fails.", scopes: ["Create and resolve incidents", "Read schedules"], steps: ["Paste an integration key", "Map severities"], installs: "3.9k", color: "var(--pui-chart-5)" },
  { id: "gitforge", name: "GitForge", category: "Developer tools", blurb: "Link commits and pull requests to issues, deploy on merge.", scopes: ["Read repositories you select", "Write commit statuses", "Receive push webhooks"], steps: ["Install the app on your org", "Select repositories", "Pick a deploy branch"], installs: "21.7k", color: "var(--pui-chart-3)", popular: true },
  { id: "pipewright", name: "Pipewright", category: "Developer tools", blurb: "Show build status on every deploy and block bad releases.", scopes: ["Read pipeline runs", "Write deploy annotations"], steps: ["Create an API token", "Paste it here"], installs: "5.2k", color: "var(--pui-chart-4)" },
  { id: "tracebin", name: "Tracebin", category: "Developer tools", blurb: "Attach error traces and the release they started in.", scopes: ["Read issues and events", "Write release markers"], steps: ["Authorize your organization", "Choose a project"], installs: "9.6k", color: "var(--pui-chart-2)" },
  { id: "warehouse", name: "Coldstore", category: "Data", blurb: "Sync every table to your warehouse every 15 minutes.", scopes: ["Write to one schema you choose", "Create tables in that schema"], steps: ["Create a service user", "Paste the connection string", "Pick tables"], installs: "6.8k", color: "var(--pui-chart-1)", popular: true },
  { id: "sheets", name: "Gridsheet", category: "Data", blurb: "Live-updating exports to a spreadsheet your team already uses.", scopes: ["Create and edit sheets this app made"], steps: ["Sign in", "Choose a folder"], installs: "14.2k", color: "var(--pui-chart-3)" },
  { id: "pulse", name: "Pulsetrack", category: "Data", blurb: "Send product events for funnels and retention.", scopes: ["Send events", "Read project names"], steps: ["Paste a project key"], installs: "4.4k", color: "var(--pui-chart-5)" },
  { id: "relay", name: "Relaydesk", category: "CRM", blurb: "Create contacts on sign-up and log activity on the deal.", scopes: ["Create and update contacts", "Log activities", "Read deal stages"], steps: ["Authorize your account", "Map fields", "Pick a pipeline"], installs: "7.3k", color: "var(--pui-chart-4)" },
  { id: "funnelly", name: "Funnelly", category: "CRM", blurb: "Score leads from product usage and route them to sales.", scopes: ["Read and write lead scores"], steps: ["Paste an API key", "Choose a scoring model"], installs: "2.1k", color: "var(--pui-chart-2)" },
  { id: "tillpay", name: "Tillpay", category: "Payments", blurb: "Bill per seat or per use, with invoices and dunning.", scopes: ["Create customers and subscriptions", "Read invoices", "Receive payment webhooks"], steps: ["Connect your account", "Pick a price list", "Turn on webhooks"], installs: "18.9k", color: "var(--pui-chart-1)", popular: true },
  { id: "ledgerly", name: "Ledgerly", category: "Payments", blurb: "Push paid invoices to your accounting ledger nightly.", scopes: ["Create journal entries", "Read the chart of accounts"], steps: ["Authorize", "Map revenue accounts"], installs: "3.2k", color: "var(--pui-chart-3)" },
];

/** Wraps the parts of `text` that match `query` in <mark>. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const at = text.toLowerCase().indexOf(q.toLowerCase());
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-[3px] bg-pui-warning/30 px-px text-inherit">{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

function Logo({ item, size = "md" }: { item: Integration; size?: "md" | "lg" }) {
  return (
    <span
      aria-hidden="true"
      className={size === "lg" ? "grid size-12 shrink-0 place-items-center rounded-pui-lg text-lg font-bold" : "grid size-10 shrink-0 place-items-center rounded-pui-md text-sm font-bold"}
      style={{ background: `color-mix(in oklab, ${item.color} 16%, var(--pui-surface))`, color: item.color, boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${item.color} 30%, transparent)` }}
    >
      {item.name.slice(0, 2)}
    </span>
  );
}

function Chip({ pressed, onClick, children, count }: { pressed: boolean; onClick: () => void; children: ReactNode; count: number }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={
        pressed
          ? "inline-flex cursor-pointer items-center gap-1.5 rounded-pui-full bg-pui-foreground px-3 py-1 text-xs font-medium text-pui-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
          : "inline-flex cursor-pointer items-center gap-1.5 rounded-pui-full border border-pui-border px-3 py-1 text-xs text-pui-muted-foreground hover:border-pui-foreground/30 hover:text-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
      }
    >
      {children}
      <span className="tabular-nums opacity-70">{count}</span>
    </button>
  );
}

export default function Integrations() {
  const reduced = usePrefersReducedMotion();
  const searchId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "All">("All");
  const [connectedOnly, setConnectedOnly] = useState(false);
  const [connected, setConnected] = useState<string[]>(["gitforge", "chatter"]);
  const [pending, setPending] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Keeps the last picked integration on screen while the drawer slides out.
  const open = INTEGRATIONS.find((i) => i.id === openId);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key !== "/" || target?.closest("input, textarea, [contenteditable='true']")) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const matchesQuery = (i: Integration) => {
    const q = query.trim().toLowerCase();
    return !q || i.name.toLowerCase().includes(q) || i.blurb.toLowerCase().includes(q) || i.category.toLowerCase().includes(q);
  };
  const base = INTEGRATIONS.filter((i) => matchesQuery(i) && (!connectedOnly || connected.includes(i.id)));
  const counts: Record<string, number> = { All: base.length };
  for (const cat of CATEGORIES) counts[cat] = base.filter((i) => i.category === cat).length;
  const shown = base.filter((i) => category === "All" || i.category === category);

  const connect = (id: string) => {
    if (connected.includes(id)) {
      setConnected((list) => list.filter((x) => x !== id));
      return;
    }
    setPending(id);
    // Stand-in for your OAuth round trip.
    window.setTimeout(() => {
      setConnected((list) => [...list, id]);
      setPending(null);
    }, 900);
  };
  const clear = () => {
    setQuery("");
    setCategory("All");
    setConnectedOnly(false);
  };

  return (
    <div className="@container min-h-full bg-pui-background text-pui-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 p-4 @3xl:p-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="m-0 text-2xl font-semibold tracking-tight">Integrations</h1>
            <p className="m-0 mt-1 text-sm text-pui-muted-foreground">
              {connected.length} connected · {INTEGRATIONS.length} available. Each one lists exactly what it can read and write.
            </p>
          </div>
          <div className="w-full @2xl:w-72">
            <label htmlFor={searchId} className="sr-only">
              Search integrations
            </label>
            <Input
              ref={searchRef}
              id={searchId}
              type="search"
              size="sm"
              placeholder="Search integrations"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              leadingIcon={
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
                  <circle cx="7" cy="7" r="4.5" />
                  <path d="m10.5 10.5 3 3" />
                </svg>
              }
              trailingIcon={<kbd className="rounded-[4px] border border-pui-border px-1 font-sans text-[10px] text-pui-muted-foreground">/</kbd>}
            />
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Category" className="flex flex-wrap gap-1.5">
            {(["All", ...CATEGORIES] as const).map((cat) => (
              <Chip key={cat} pressed={category === cat} onClick={() => setCategory(cat)} count={counts[cat] ?? 0}>
                {cat}
              </Chip>
            ))}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-pui-muted-foreground">
            <Switch size="sm" checked={connectedOnly} onCheckedChange={setConnectedOnly} aria-label="Connected only" />
            Connected only
          </label>
        </div>

        <p className="sr-only" role="status">
          {shown.length} integration{shown.length === 1 ? "" : "s"} shown
        </p>

        {shown.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-pui-xl border border-dashed border-pui-border px-6 py-14 text-center">
            <p className="m-0 text-base font-semibold">No integrations match{query ? ` "${query}"` : ""}</p>
            <p className="m-0 max-w-sm text-sm text-pui-muted-foreground">Try another word or category. If we don't have it yet, tell us and we'll email you when it ships.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" variant="outline" tone="neutral" onClick={clear}>
                Clear filters
              </Button>
              <Button size="sm">Request {query.trim() ? `"${query.trim()}"` : "an integration"}</Button>
            </div>
          </div>
        ) : (
          <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 @xl:grid-cols-2 @4xl:grid-cols-3">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((item) => {
                const isOn = connected.includes(item.id);
                return (
                  <motion.li
                    key={item.id}
                    layout={!reduced}
                    initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96 }}
                    transition={springs.snappy}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setOpenId(item.id);
                        setDrawerOpen(true);
                      }}
                      aria-haspopup="dialog"
                      className="group flex h-full w-full cursor-pointer flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-left text-pui-surface-foreground transition-[border-color,box-shadow] duration-200 hover:border-pui-foreground/20 hover:shadow-pui-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <Logo item={item} />
                        {isOn ? (
                          <Badge tone="success" variant="soft" size="sm" dot>
                            Connected
                          </Badge>
                        ) : item.popular ? (
                          <Badge tone="neutral" variant="outline" size="sm">
                            Popular
                          </Badge>
                        ) : null}
                      </span>
                      <span className="flex flex-col gap-1">
                        <span className="text-sm font-semibold">
                          <Highlight text={item.name} query={query} />
                        </span>
                        <span className="text-sm text-pui-muted-foreground">
                          <Highlight text={item.blurb} query={query} />
                        </span>
                      </span>
                      <span className="mt-auto flex items-center justify-between text-xs text-pui-muted-foreground">
                        <span>{item.category}</span>
                        <span className="tabular-nums">{item.installs} teams</span>
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <Drawer open={drawerOpen && Boolean(open)} onOpenChange={setDrawerOpen}>
        <DrawerContent side="right" size="sm">
          {open ? (
            <>
              <DrawerHeader>
                <div className="flex items-center gap-3">
                  <Logo item={open} size="lg" />
                  <div>
                    <DrawerTitle>{open.name}</DrawerTitle>
                    <DrawerDescription>
                      {open.category} · {open.installs} teams
                    </DrawerDescription>
                  </div>
                </div>
              </DrawerHeader>
              <div className="flex flex-col gap-5 px-1 text-sm">
                <p className="m-0 text-pui-muted-foreground">{open.blurb}</p>
                <section aria-labelledby={`${open.id}-scopes`}>
                  <h3 id={`${open.id}-scopes`} className="m-0 mb-2 text-xs font-semibold tracking-wide text-pui-muted-foreground uppercase">
                    It will be able to
                  </h3>
                  <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                    {open.scopes.map((scope) => (
                      <li key={scope} className="flex gap-2">
                        <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0 text-pui-success-text" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                          <path d="m3.5 8.5 3 3 6-7" />
                        </svg>
                        {scope}
                      </li>
                    ))}
                  </ul>
                </section>
                <section aria-labelledby={`${open.id}-steps`}>
                  <h3 id={`${open.id}-steps`} className="m-0 mb-2 text-xs font-semibold tracking-wide text-pui-muted-foreground uppercase">
                    Setup · about {open.steps.length} minute{open.steps.length === 1 ? "" : "s"}
                  </h3>
                  <ol className="m-0 flex list-none flex-col gap-2 p-0">
                    {open.steps.map((step, i) => (
                      <li key={step} className="flex items-center gap-2.5">
                        <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-pui-muted text-[11px] font-semibold tabular-nums">
                          {i + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </section>
              </div>
              <DrawerFooter>
                <Button
                  fullWidth
                  tone={connected.includes(open.id) ? "danger" : "primary"}
                  variant={connected.includes(open.id) ? "outline" : "solid"}
                  loading={pending === open.id}
                  loadingText="Connecting"
                  onClick={() => connect(open.id)}
                >
                  {connected.includes(open.id) ? "Disconnect" : `Connect ${open.name}`}
                </Button>
              </DrawerFooter>
            </>
          ) : null}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
