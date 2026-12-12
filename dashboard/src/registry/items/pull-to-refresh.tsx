import { Avatar, Badge, PullToRefresh, PullToRefreshTrigger, type PullToRefreshProps } from "changelui";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type Outcome = "new mail" | "nothing new" | "offline";
type DemoProps = {
  threshold: number;
  mouse: boolean;
  outcome: Outcome;
  tone: NonNullable<PullToRefreshProps["tone"]>;
  lastUpdated: boolean;
};
const defaults: DemoProps = { threshold: 72, mouse: true, outcome: "new mail", tone: "primary", lastUpdated: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "threshold", label: "Threshold (px)", min: 48, max: 120, step: 4 },
  { type: "boolean", prop: "mouse", label: "Mouse drag" },
  { type: "select", prop: "outcome", label: "Refresh result", options: ["new mail", "nothing new", "offline"] },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "success", "warning", "danger", "info", "neutral"] },
  { type: "boolean", prop: "lastUpdated", label: "Last updated line" },
];

interface Mail {
  id: string;
  from: string;
  subject: string;
  snippet: string;
  time: string;
  unread?: boolean;
}
const INBOX: Mail[] = [
  { id: "m1", from: "Priya Nair", subject: "Venue shortlist for the offsite", snippet: "Three options left. The lake house has the best rooms but…", time: "9:12", unread: true },
  { id: "m2", from: "Northwind Billing", subject: "Your November invoice", snippet: "Invoice #4821 for $1,240.00 is ready to download.", time: "8:47" },
  { id: "m3", from: "Diego Alvarez", subject: "Re: launch checklist", snippet: "Pushed the copy fixes. Can you take one more look at the FAQ?", time: "Yesterday" },
  { id: "m4", from: "Hana Sato", subject: "Photos from Saturday", snippet: "Uploaded 48 photos to the shared album, the sunset ones came out…", time: "Yesterday" },
  { id: "m5", from: "Field Notes Weekly", subject: "Issue 112: quiet tools", snippet: "This week: notebooks, offline-first apps and a very slow camera.", time: "Mon" },
  { id: "m6", from: "Sam Okafor", subject: "Lunch Thursday?", snippet: "New ramen place opened near the office, I can book for 12:30.", time: "Mon" },
  { id: "m7", from: "Calendar", subject: "Reminder: design review", snippet: "Tomorrow 10:00 to 10:45 with Priya, Diego and 3 others.", time: "Sun" },
];
const INCOMING: Mail[] = [
  { id: "n1", from: "Lena Fischer", subject: "Signed contract attached", snippet: "All set on our side, countersigned copy attached. Welcome aboard!", time: "Now", unread: true },
  { id: "n2", from: "Parcel Point", subject: "Your package is out for delivery", snippet: "Arriving today between 2 and 4 pm. Track it live in the app.", time: "Now", unread: true },
  { id: "n3", from: "Diego Alvarez", subject: "FAQ looks good", snippet: "Merged. Shipping it with the 3 pm release unless you object.", time: "Now", unread: true },
  { id: "n4", from: "Priya Nair", subject: "Lake house it is", snippet: "Booked for the 14th. I'll send the agenda tomorrow.", time: "Now", unread: true },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function MailRow({ mail, fresh }: { mail: Mail; fresh: boolean }) {
  return (
    <motion.li
      layout="position"
      initial={fresh ? { opacity: 0, y: -10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      className={`flex gap-3 border-b border-pui-border px-4 py-3 transition-colors duration-700 ${fresh ? "bg-pui-primary/7" : ""}`}
    >
      <Avatar size="sm" name={mail.from} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className={`truncate text-sm ${mail.unread ? "font-semibold text-pui-foreground" : "font-medium text-pui-foreground/85"}`}>{mail.from}</p>
          <span className="shrink-0 text-[11px] text-pui-muted-foreground tabular-nums">{mail.time}</span>
        </div>
        <p className={`truncate text-[13px] ${mail.unread ? "text-pui-foreground" : "text-pui-foreground/80"}`}>{mail.subject}</p>
        <p className="truncate text-xs text-pui-muted-foreground">{mail.snippet}</p>
      </div>
      {mail.unread ? <span aria-label="Unread" className="mt-1.5 size-2 shrink-0 rounded-full bg-pui-primary" /> : null}
    </motion.li>
  );
}

function Phone({ children, title, badge }: { children: ReactNode; title: string; badge?: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col overflow-hidden rounded-[2rem] border border-pui-border bg-pui-background shadow-pui-lg">
      <div className="flex items-center justify-between px-6 pt-3 text-[11px] font-semibold text-pui-foreground tabular-nums" aria-hidden="true">
        <span>9:41</span>
        <span className="h-5 w-20 rounded-full bg-pui-foreground" />
        <span className="flex items-center gap-1">
          <span className="h-2 w-3 rounded-[2px] bg-pui-foreground/80" />
          <span className="h-2.5 w-5 rounded-[3px] border border-pui-foreground/70" />
        </span>
      </div>
      <div className="flex items-center justify-between border-b border-pui-border px-4 pt-3 pb-2">
        <p className="text-lg font-bold tracking-tight text-pui-foreground">{title}</p>
        {badge}
      </div>
      {children}
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const { outcome, lastUpdated, ...rest } = props;
  const [mail, setMail] = useState(INBOX);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const [updated, setUpdated] = useState(() => Date.now() - 4 * 60_000);
  const next = useRef(0);
  const unread = mail.filter((m) => m.unread).length;
  const onRefresh = async () => {
    await wait(1300);
    if (outcome === "offline") throw new Error("offline");
    setUpdated(Date.now());
    const batch = outcome === "nothing new" ? [] : INCOMING.slice(next.current, next.current + 2);
    if (batch.length === 0) {
      setFresh(new Set());
      return "No new mail";
    }
    next.current += batch.length;
    setMail((prev) => [...batch, ...prev]);
    setFresh(new Set(batch.map((m) => m.id)));
    return `${batch.length} new message${batch.length === 1 ? "" : "s"}`;
  };
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <Phone
        title="Inbox"
        badge={
          <Badge size="sm" variant="soft" tone="primary">
            {unread} unread
          </Badge>
        }
      >
        <PullToRefresh {...rest} className="h-[26rem]" lastUpdated={lastUpdated ? updated : undefined} onRefresh={onRefresh}>
          <ul className="m-0 list-none p-0">
            <AnimatePresence initial={false}>
              {mail.map((m) => (
                <MailRow key={m.id} mail={m} fresh={fresh.has(m.id)} />
              ))}
            </AnimatePresence>
          </ul>
        </PullToRefresh>
      </Phone>
      <p className="max-w-sm text-center text-xs text-pui-muted-foreground">
        Drag the list down from the top{rest.mouse ? " with the mouse or a finger" : " on a touch screen"}. Keyboard: Tab into the preview to reach the Refresh button.
      </p>
    </div>
  );
}

interface Deploy {
  id: string;
  service: string;
  version: string;
  by: string;
  status: "live" | "rolling" | "failed";
  time: string;
}
const DEPLOYS: Deploy[] = [
  { id: "d1", service: "checkout-api", version: "v4.18.2", by: "Mia Ruiz", status: "live", time: "12m ago" },
  { id: "d2", service: "web", version: "v2.14.0", by: "Lee Chen", status: "live", time: "1h ago" },
  { id: "d3", service: "search-indexer", version: "v1.9.7", by: "Ada Park", status: "failed", time: "3h ago" },
  { id: "d4", service: "notifications", version: "v3.2.1", by: "Mia Ruiz", status: "live", time: "5h ago" },
  { id: "d5", service: "web", version: "v2.13.4", by: "Sam Okafor", status: "live", time: "Yesterday" },
];
const NEW_DEPLOYS: Deploy[] = [
  { id: "d6", service: "search-indexer", version: "v1.9.8", by: "Ada Park", status: "rolling", time: "Just now" },
  { id: "d7", service: "billing", version: "v0.42.0", by: "Lee Chen", status: "rolling", time: "Just now" },
];
const STATUS_TONE = { live: "success", rolling: "info", failed: "danger" } as const;

function HeaderTriggerDemo() {
  const [rows, setRows] = useState(DEPLOYS);
  const left = useRef([...NEW_DEPLOYS]);
  return (
    <div className="w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-sm">
      <PullToRefresh
        className="h-80"
        tone="info"
        onRefresh={async () => {
          await wait(1100);
          const row = left.current.shift();
          if (!row) return "Nothing new";
          setRows((prev) => [row, ...prev]);
          return "1 new deploy";
        }}
      >
        <div className="sticky top-0 z-1 flex items-center justify-between border-b border-pui-border bg-pui-surface/90 px-4 py-2.5 backdrop-blur">
          <div>
            <p className="text-sm font-semibold">Deploys</p>
            <p className="text-xs text-pui-muted-foreground">All services · production</p>
          </div>
          <PullToRefreshTrigger>Refresh</PullToRefreshTrigger>
        </div>
        <ul className="m-0 list-none p-0">
          {rows.map((d) => (
            <li key={d.id} className="flex items-center gap-3 border-b border-pui-border px-4 py-2.5 text-sm last:border-b-0">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  {d.service} <span className="font-mono text-xs text-pui-muted-foreground">{d.version}</span>
                </span>
                <span className="block text-xs text-pui-muted-foreground">
                  {d.by} · {d.time}
                </span>
              </span>
              <Badge size="sm" variant="soft" tone={STATUS_TONE[d.status]}>
                {d.status === "live" ? "Live" : d.status === "rolling" ? "Rolling out" : "Failed"}
              </Badge>
            </li>
          ))}
        </ul>
      </PullToRefresh>
    </div>
  );
}

const QUOTES = [
  { sym: "ACME", name: "Acme Corp", price: 182.4, change: 1.2 },
  { sym: "GLBX", name: "Globex", price: 64.15, change: -0.8 },
  { sym: "INIT", name: "Initech", price: 23.9, change: 3.4 },
  { sym: "UMBR", name: "Umbrella", price: 411.02, change: -2.1 },
  { sym: "STRK", name: "Stark Ind.", price: 1290.5, change: 0.4 },
];

function FlakyDemo() {
  const attempts = useRef(0);
  const [quotes, setQuotes] = useState(QUOTES);
  return (
    <Phone
      title="Watchlist"
      badge={
        <Badge size="sm" variant="soft" tone="neutral">
          Delayed 15 min
        </Badge>
      }
    >
      <PullToRefresh
        mouse
        className="h-80"
        tone="success"
        labels={{ error: "Offline · pull to retry", done: "Prices updated" }}
        onRefresh={async () => {
          await wait(900);
          attempts.current += 1;
          if (attempts.current % 2 === 1) throw new Error("offline");
          setQuotes((prev) => prev.map((q, i) => ({ ...q, price: Math.round(q.price * (1 + ((i % 2 ? -1 : 1) * (attempts.current % 3)) / 200) * 100) / 100 })));
        }}
      >
        <ul className="m-0 list-none p-0">
          {quotes.map((q) => (
            <li key={q.sym} className="flex items-center justify-between border-b border-pui-border px-4 py-3 last:border-b-0">
              <span>
                <span className="block text-sm font-semibold text-pui-foreground">{q.sym}</span>
                <span className="block text-xs text-pui-muted-foreground">{q.name}</span>
              </span>
              <span className="text-end tabular-nums">
                <span className="block text-sm font-medium text-pui-foreground">${q.price.toFixed(2)}</span>
                <span className={`block text-xs font-medium ${q.change >= 0 ? "text-pui-success-text" : "text-pui-danger-text"}`}>
                  {q.change >= 0 ? "+" : "−"}
                  {Math.abs(q.change).toFixed(1)}%
                </span>
              </span>
            </li>
          ))}
        </ul>
      </PullToRefresh>
      <p className="border-t border-pui-border px-4 py-2 text-center text-[11px] text-pui-muted-foreground">Every other refresh fails, to show the error state.</p>
    </Phone>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background shadow-pui-sm">
      <div className="flex h-14 items-center justify-center gap-2 bg-pui-muted/40">
        <span className="grid size-7 place-items-center rounded-full bg-pui-primary text-pui-primary-foreground shadow-pui-sm">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
            <path d="m5 12 7-7 7 7" />
            <path d="M12 19V5" />
          </svg>
        </span>
        <span className="text-[11px] font-semibold text-pui-foreground">Release to refresh</span>
      </div>
      {INBOX.slice(0, 3).map((m) => (
        <div key={m.id} className="flex items-center gap-2 border-t border-pui-border px-3 py-2">
          <Avatar size="xs" name={m.from} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[11px] font-semibold text-pui-foreground">{m.from}</span>
            <span className="block truncate text-[10px] text-pui-muted-foreground">{m.subject}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ threshold, mouse, tone, lastUpdated }) =>
    [
      "<PullToRefresh",
      '  className="h-[28rem]"',
      threshold !== 72 ? `  threshold={${threshold}}` : null,
      mouse ? "  mouse" : null,
      tone !== "primary" ? `  tone="${tone}"` : null,
      lastUpdated ? "  lastUpdated={inbox.fetchedAt}" : null,
      "  onRefresh={async () => {",
      "    const { added } = await inbox.refetch();",
      "    return added ? `${added} new messages` : \"No new mail\";",
      "  }}",
      ">",
      "  <MessageList messages={inbox.messages} />",
      "</PullToRefresh>",
    ]
      .filter((line) => line !== null)
      .join("\n"),
  propsTable: propDocs<PullToRefreshProps>()([
    { name: "onRefresh", type: "() => unknown", required: true, description: "Runs on release past the threshold or from a refresh button. A promise holds the spinner; resolve with a string to show it as the result; a rejection shows the error state." },
    { name: "threshold", type: "number", default: "72", description: "Pull distance in px that arms the refresh." },
    { name: "max", type: "number", default: "132", description: "Most the content travels in px; the pull gets stiffer as it approaches." },
    { name: "disabled", type: "boolean", default: "false", description: "Ignore pulls and refresh buttons." },
    { name: "mouse", type: "boolean", default: "false", description: "Also pull with a mouse drag. Touch always works." },
    { name: "lastUpdated", type: "string | number | Date", description: 'Shown under the label while pulling, "Updated 4 minutes ago".' },
    { name: "doneDuration", type: "number", default: "900", description: "ms the done state shows before the indicator tucks away (errors stay a little longer)." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Ring, arrow and armed color." },
    { name: "viewportClassName", type: "string", description: "Class of the scrolling element that holds the children." },
    { name: "locale", type: "string", default: '"en-US"', description: "Last-updated time format." },
    { name: "labels", type: "Partial<PullToRefreshLabels>", description: "pull, release, refreshing, done, error, refresh, updated, justNow." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Reaches the Refresh button (the built-in one appears on focus; a PullToRefreshTrigger is always visible)" },
    { keys: "Enter / Space", action: "Refresh" },
  ],
  a11y: [
    "Refreshing, the result and errors are announced in a polite status region; the indicator itself is hidden from screen readers.",
    "The scrolling list is aria-busy while a refresh runs. A trigger stays focusable during the refresh (aria-disabled) so focus is not lost.",
    "Pulls only start at the very top of the list and give way to horizontal swipes and downward scrolls.",
  ],
  reducedMotion: "The content still follows the finger (direct manipulation), but it settles with a short ease instead of a spring, the icons swap with a fade and the spinner turns slower.",
  examples: [
    { title: "Header refresh button", description: "A PullToRefreshTrigger in a sticky header for desktop and keyboard users; it plays the same indicator.", Demo: HeaderTriggerDemo },
    { title: "Errors and retries", description: "A rejected refresh shows the error label; pull again to retry. Custom labels.", Demo: FlakyDemo },
  ],
};
export default item;
