import { TraceViewer, type TraceSpan, type TraceViewerProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  showCriticalPath: boolean;
  withError: boolean;
  foldDb: boolean;
};

const defaults: DemoProps = { showCriticalPath: true, withError: true, foldDb: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "showCriticalPath", label: "Critical path" },
  { type: "boolean", prop: "withError", label: "Failed span" },
  { type: "boolean", prop: "foldDb", label: "Fold the DB call" },
];

function checkoutTrace(withError: boolean): TraceSpan[] {
  return [
    { id: "root", name: "POST /api/checkout", service: "gateway", start: 0, end: 842, attributes: { "http.method": "POST", "http.status_code": withError ? 502 : 200, "user.tier": "pro" } },
    { id: "auth", parentId: "root", name: "auth.verifySession", service: "auth", start: 6, end: 48, attributes: { "session.age_s": 1840 } },
    { id: "cart", parentId: "root", name: "cart.load", service: "orders", start: 52, end: 214, attributes: { "cart.items": 3 } },
    { id: "db", parentId: "cart", name: "SELECT cart_items", service: "postgres", start: 61, end: 190, attributes: { "db.rows": 3, "db.statement": "SELECT * FROM cart_items WHERE cart_id = $1" } },
    { id: "cache", parentId: "cart", name: "cache.get prices", service: "orders", start: 58, end: 66, attributes: { "cache.hit": true } },
    { id: "pay", parentId: "root", name: "payments.charge", service: "payments", start: 220, end: 812, status: withError ? "error" : "ok", attributes: { "payment.provider": "card", amount: "84.00 USD", ...(withError ? { error: "upstream timeout after 3 retries" } : {}) } },
    { id: "fraud", parentId: "pay", name: "fraud.score", service: "payments", start: 226, end: 318, attributes: { score: 0.04 } },
    { id: "psp", parentId: "pay", name: "psp.authorize", service: "payments", start: 322, end: 806, status: withError ? "error" : "ok", attributes: { attempts: withError ? 3 : 1 } },
    { id: "email", parentId: "root", name: "queue.publish receipt", service: "orders", start: 816, end: 838, attributes: { topic: "receipts" } },
  ];
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <TraceViewer
      key={String(props.foldDb)}
      className="max-w-4xl"
      label="checkout · 7f3a91c2"
      spans={checkoutTrace(props.withError)}
      showCriticalPath={props.showCriticalPath}
      defaultSelectedId="pay"
      defaultCollapsed={props.foldDb ? ["cart"] : undefined}
    />
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80">
      <TraceViewer label="checkout" spans={checkoutTrace(true).slice(0, 5)} />
    </div>
  );
}

const agentRun: TraceSpan[] = [
  { id: "run", name: "agent.run", service: "agent", start: 0, end: 14200, attributes: { model: "large", "tokens.in": 18340, "tokens.out": 2110 } },
  { id: "plan", parentId: "run", name: "llm.plan", service: "llm", start: 40, end: 2100, attributes: { "tokens.out": 412 } },
  { id: "search", parentId: "run", name: "tool.search_code", service: "tools", start: 2150, end: 3020, attributes: { query: "rateLimit", hits: 14 } },
  { id: "read1", parentId: "run", name: "tool.read_file", service: "tools", start: 3060, end: 3190, attributes: { path: "src/middleware.ts" } },
  { id: "read2", parentId: "run", name: "tool.read_file", service: "tools", start: 3070, end: 3240, attributes: { path: "src/routes/login.ts" } },
  { id: "edit", parentId: "run", name: "llm.write_patch", service: "llm", start: 3300, end: 9800, attributes: { "tokens.out": 1420 } },
  { id: "test", parentId: "run", name: "tool.run_tests", service: "tools", start: 9850, end: 13600, attributes: { passed: 212, failed: 0 } },
  { id: "vitest", parentId: "test", name: "vitest run", service: "tools", start: 9900, end: 13500 },
  { id: "sum", parentId: "run", name: "llm.summarize", service: "llm", start: 13620, end: 14180, attributes: { "tokens.out": 278 } },
];

/** An AI agent's run: the patch-writing LLM call dominates, so it lights up as critical. */
function AgentDemo() {
  return <TraceViewer label="agent run · fix rate limit" spans={agentRun} defaultSelectedId="edit" />;
}

const fanout: TraceSpan[] = [
  { id: "r", name: "GET /search", service: "api", start: 0, end: 380 },
  ...["us-east", "us-west", "eu-west", "ap-south"].map((region, i) => ({
    id: region,
    parentId: "r",
    name: `shard.query ${region}`,
    service: "search",
    start: 12 + i * 2,
    end: [140, 168, 352, 121][i]!,
    attributes: { region, docs: [1200, 980, 1430, 640][i]! },
  })),
  { id: "merge", parentId: "r", name: "results.merge", service: "api", start: 354, end: 372 },
];

/** Parallel fan-out: one slow shard decides the latency; the others are off the critical path. */
function FanoutDemo() {
  return <TraceViewer label="search fan-out" spans={fanout} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<TraceViewer\n  label="checkout · 7f3a91c2"\n  spans={spans} // { id, parentId, name, service, start, end, status, attributes }[]${props.showCriticalPath ? "" : "\n  showCriticalPath={false}"}${props.foldDb ? '\n  defaultCollapsed={["cart"]}' : ""}\n  onSelect={(id) => setSelected(id)}\n/>`,
  propsTable: propDocs<TraceViewerProps>()([
    { name: "spans", type: "TraceSpan[]", description: "{ id, parentId?, name, service?, start, end, status?, attributes? }; times in ms." },
    { name: "label", type: "string", default: '"Trace"', description: "Header title and the tree's accessible name." },
    { name: "selectedId", type: "string | null", description: "Controlled selected span." },
    { name: "defaultSelectedId", type: "string | null", default: "null", description: "Uncontrolled initial selection." },
    { name: "onSelect", type: "(id) => void", description: "Fires when a span is selected or cleared." },
    { name: "defaultCollapsed", type: "string[]", description: "Span ids folded on first render." },
    { name: "showCriticalPath", type: "boolean", default: "true", description: "Highlights the chain that decides the total time." },
    { name: "formatDuration", type: "(ms) => string", description: "Formats durations and axis ticks." },
  ]),
  keyboard: [
    { keys: "↑ / ↓, Home / End", action: "Move between spans" },
    { keys: "→ / ←", action: "Unfold or fold a span, or go to its first child or its parent" },
    { keys: "Enter / Space", action: "Select the span and show its details" },
    { keys: "Z", action: "Zoom the time axis to the focused span" },
    { keys: "Escape", action: "Reset the zoom" },
  ],
  a11y: [
    "Spans are a tree with roving focus; each item has aria-level, aria-expanded and aria-selected, and its name includes the duration, failure and critical-path state.",
    "The brush minimap is pointer-only and hidden from assistive tech; Z and Escape give keyboard users the same zoom.",
    "The detail pane is a polite live region, so selecting a span announces its timing.",
  ],
  reducedMotion: "Bars appear at full width instead of growing from the left.",
  examples: [
    { title: "AI agent run", description: "LLM and tool calls on one axis; the slow patch-writing call is critical.", Demo: AgentDemo, wide: true },
    { title: "Parallel fan-out", description: "Four shards in parallel; only the slowest one is on the critical path.", Demo: FanoutDemo, wide: true },
  ],
};

export default item;
