import {
  AreaChart,
  Badge,
  BarChart,
  Button,
  cn,
  DonutChart,
  DotPattern,
  LineChart,
  RadarChart,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Switch,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
} from "changelui";
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { CodeBlock } from "../components/code-block";
import { parseData, prettyLabel, randomize, serialize, streamTick, type DataFormat, type Row, type Table } from "../lib/playground-data";
import { chartsHref, homeHref } from "../router";

// #/charts/playground (charts c12): paste JSON or CSV, pick a chart, randomize or stream rows, and
// copy a snippet that matches what you see. Everything runs in the page; nothing is uploaded.

type ChartKind = "line" | "area" | "bar" | "donut" | "radar";
type CurveKind = "monotone" | "linear" | "step";
type PaletteId = "default" | "mono" | "neon" | "pastel" | "forest";

const KINDS: { id: ChartKind; label: string; component: string; icon: ReactNode }[] = [
  { id: "line", label: "Line", component: "LineChart", icon: <path d="M2 12l3.5-4 3 2.5L14 4" /> },
  { id: "area", label: "Area", component: "AreaChart", icon: <path d="M2 13V9l3.5-3 3 2.5L14 5v8z" /> },
  { id: "bar", label: "Bar", component: "BarChart", icon: <path d="M3 13V8M6.5 13V4M10 13V7M13.5 13V10" /> },
  { id: "donut", label: "Donut", component: "DonutChart", icon: <path d="M8 2.5a5.5 5.5 0 1 0 5.5 5.5H8z" /> },
  { id: "radar", label: "Radar", component: "RadarChart", icon: <path d="M8 2l5.5 4-2 6.5h-7L2.5 6zM8 5.5l2.5 2-1 3h-3l-1-3z" /> },
];

const PALETTES: Record<PaletteId, { label: string; colors: readonly string[] | null }> = {
  default: { label: "Theme", colors: null },
  mono: {
    label: "Mono",
    colors: [92, 72, 56, 44, 34, 26, 20, 15].map((p) => `color-mix(in oklch, var(--pui-foreground) ${p}%, transparent)`),
  },
  neon: {
    label: "Neon",
    colors: ["oklch(0.7 0.27 330)", "oklch(0.8 0.17 200)", "oklch(0.84 0.22 135)", "oklch(0.76 0.19 60)", "oklch(0.64 0.28 295)", "oklch(0.78 0.16 235)", "oklch(0.72 0.23 22)", "oklch(0.88 0.19 105)"],
  },
  pastel: {
    label: "Pastel",
    colors: ["oklch(0.76 0.1 280)", "oklch(0.8 0.09 190)", "oklch(0.84 0.1 80)", "oklch(0.76 0.11 20)", "oklch(0.78 0.1 330)", "oklch(0.78 0.08 240)", "oklch(0.82 0.1 140)", "oklch(0.8 0.05 60)"],
  },
  forest: {
    label: "Forest",
    colors: ["oklch(0.52 0.11 150)", "oklch(0.66 0.13 125)", "oklch(0.74 0.13 95)", "oklch(0.5 0.08 55)", "oklch(0.6 0.09 185)", "oklch(0.8 0.11 85)", "oklch(0.42 0.06 160)", "oklch(0.64 0.08 40)"],
  },
};

interface Sample {
  id: string;
  label: string;
  kind: ChartKind;
  text: string;
}

const SAMPLES: Sample[] = [
  {
    id: "revenue",
    label: "Monthly revenue (JSON)",
    kind: "line",
    text: `[
  { "month": "Jan", "revenue": 42100, "costs": 30400 },
  { "month": "Feb", "revenue": 44800, "costs": 31200 },
  { "month": "Mar", "revenue": 47900, "costs": 31900 },
  { "month": "Apr", "revenue": 46300, "costs": 33800 },
  { "month": "May", "revenue": 51200, "costs": 34100 },
  { "month": "Jun", "revenue": 55600, "costs": 35000 },
  { "month": "Jul", "revenue": 53900, "costs": 36900 },
  { "month": "Aug", "revenue": 58400, "costs": 37200 },
  { "month": "Sep", "revenue": 62700, "costs": 38800 },
  { "month": "Oct", "revenue": 66100, "costs": 39500 }
]`,
  },
  {
    id: "traffic",
    label: "Weekly traffic (CSV)",
    kind: "area",
    text: `week,organic,paid,referral
W1,8200,3100,1200
W2,8650,3300,1150
W3,9100,2900,1400
W4,8800,3600,1550
W5,9700,3800,1500
W6,10400,3500,1720
W7,10100,4100,1680
W8,11200,4300,1900
W9,11800,3900,2050
W10,12500,4600,2200
W11,12100,4800,2150
W12,13300,5100,2400`,
  },
  {
    id: "regions",
    label: "Sales by region (CSV)",
    kind: "bar",
    text: `region,q1,q2,q3
North,320,360,410
South,280,300,295
East,410,455,480
West,260,310,350
Central,190,230,270`,
  },
  {
    id: "share",
    label: "Plan share (JSON)",
    kind: "donut",
    text: `[
  { "plan": "Free", "accounts": 5400 },
  { "plan": "Starter", "accounts": 2300 },
  { "plan": "Pro", "accounts": 1650 },
  { "plan": "Team", "accounts": 820 },
  { "plan": "Enterprise", "accounts": 240 }
]`,
  },
  {
    id: "skills",
    label: "Team skills (JSON)",
    kind: "radar",
    text: `[
  { "skill": "Design", "Ana": 82, "Ben": 64 },
  { "skill": "Frontend", "Ana": 74, "Ben": 88 },
  { "skill": "Backend", "Ana": 51, "Ben": 79 },
  { "skill": "Data", "Ana": 66, "Ben": 58 },
  { "skill": "Writing", "Ana": 90, "Ben": 61 },
  { "skill": "Testing", "Ana": 58, "Ben": 83 }
]`,
  },
];

interface DataState {
  text: string;
  format: DataFormat;
  table: Table;
  error: string | null;
  truncated: boolean;
}

function stateFromText(text: string, prev?: DataState): DataState {
  const result = parseData(text);
  if (result.ok) return { text, format: result.format, table: result.table, error: null, truncated: result.truncated };
  return { text, format: result.format, table: prev?.table ?? { rows: [], columns: [], numeric: [] }, error: result.error, truncated: false };
}

function withTable(prev: DataState, table: Table): DataState {
  return { text: serialize(table, prev.format), format: prev.format, table, error: null, truncated: false };
}

const INITIAL = SAMPLES[0] as Sample;
const SNIPPET_ROWS = 30;
const identifier = /^[A-Za-z_$][\w$]*$/;
const keyLiteral = (key: string) => (identifier.test(key) ? key : JSON.stringify(key));
const attr = (name: string, value: string) => (/^[\w .-]*$/.test(value) ? `${name}="${value}"` : `${name}={${JSON.stringify(value)}}`);
const valueLiteral = (v: Row[string] | undefined) => (v === null || v === undefined ? "null" : typeof v === "number" ? String(v) : JSON.stringify(v));

interface SnippetInput {
  kind: ChartKind;
  table: Table;
  x: string;
  series: readonly string[];
  stacked: boolean;
  curve: CurveKind;
}

/** A copy-paste component that renders the chart on screen with the same data and options. */
function buildSnippet({ kind, table, x, series, stacked, curve }: SnippetInput): string {
  const component = KINDS.find((k) => k.id === kind)?.component ?? "LineChart";
  const shown = table.rows.slice(0, SNIPPET_ROWS);
  const keys = [x, ...series];
  const rowLines = shown.map((row) => `  { ${keys.map((k) => `${keyLiteral(k)}: ${valueLiteral(row[k])}`).join(", ")} },`);
  if (table.rows.length > shown.length) rowLines.push(`  // …${table.rows.length - shown.length} more rows`);
  const props: string[] = ["data={data}"];
  if (kind === "donut") {
    props.push(attr("label", x), attr("value", series[0] ?? ""));
  } else if (kind === "radar") {
    props.push(attr("axis", x), "series={[", ...series.map((s) => `  { id: ${JSON.stringify(s)}, value: ${JSON.stringify(s)}, label: ${JSON.stringify(prettyLabel(s))} },`), "]}");
  } else {
    props.push(attr("x", x), "series={[", ...series.map((s) => `  { id: ${JSON.stringify(s)}, y: ${JSON.stringify(s)}, label: ${JSON.stringify(prettyLabel(s))} },`), "]}");
    if ((kind === "line" || kind === "area") && curve !== "monotone") props.push(`curve="${curve}"`);
    if (kind === "area" && stacked) props.push('stack="stack"');
    if (kind === "bar" && stacked) props.push('mode="stacked"');
  }
  return [
    `import { ${component} } from "changelui";`,
    "",
    "const data = [",
    ...rowLines,
    "];",
    "",
    "export function MyChart() {",
    "  return (",
    `    <${component}`,
    ...props.map((p) => `      ${p}`),
    "    />",
    "  );",
    "}",
  ].join("\n");
}

function paletteCss(id: PaletteId): string | null {
  const colors = PALETTES[id].colors;
  if (!colors) return null;
  return [`/* ${PALETTES[id].label} palette: add the class to any element that wraps your charts. */`, `.charts-${id} {`, ...colors.map((c, i) => `  --pui-chart-${i + 1}: ${c};`), "}"].join("\n");
}

function paletteStyle(id: PaletteId): CSSProperties | undefined {
  const colors = PALETTES[id].colors;
  if (!colors) return undefined;
  return Object.fromEntries(colors.map((c, i) => [`--pui-chart-${i + 1}`, c])) as CSSProperties;
}

function Icon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={cn("size-4", className)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function Preview({ kind, table, x, series, stacked, curve }: SnippetInput) {
  const rows = table.rows;
  const height = 320;
  if (kind === "donut") {
    const value = series[0] ?? "";
    return (
      <DonutChart
        data={rows}
        label={(row) => String(row[x] ?? "")}
        value={(row) => (typeof row[value] === "number" ? (row[value] as number) : 0)}
        height={280}
        legend="right"
        chartLabel={`${prettyLabel(value)} by ${prettyLabel(x)}`}
      />
    );
  }
  if (kind === "radar") {
    return (
      <RadarChart
        data={rows}
        axis={(row) => String(row[x] ?? "")}
        series={series.map((s) => ({ id: s, label: prettyLabel(s), value: (row: Row) => (typeof row[s] === "number" ? (row[s] as number) : null) }))}
        size={300}
        chartLabel={`${series.map(prettyLabel).join(", ")} by ${prettyLabel(x)}`}
      />
    );
  }
  const xOf = (row: Row) => row[x] ?? "";
  const common = {
    data: rows,
    x: xOf,
    height,
    legend: series.length > 1 ? ("top" as const) : ("none" as const),
    chartLabel: `${series.map(prettyLabel).join(", ")} by ${prettyLabel(x)}`,
  };
  const yOf = (s: string) => (row: Row) => (typeof row[s] === "number" ? (row[s] as number) : null);
  if (kind === "bar") {
    return <BarChart {...common} mode={stacked ? "stacked" : "grouped"} series={series.map((s) => ({ id: s, y: yOf(s), label: prettyLabel(s) }))} />;
  }
  if (kind === "area") {
    return <AreaChart {...common} curve={curve} stack={stacked ? "stack" : "none"} series={series.map((s) => ({ id: s, y: yOf(s), label: prettyLabel(s) }))} />;
  }
  return <LineChart {...common} curve={curve} series={series.map((s) => ({ id: s, y: yOf(s), label: prettyLabel(s) }))} />;
}

export function ChartPlayground() {
  const editorId = useId();
  const statusId = useId();
  const [sampleId, setSampleId] = useState(INITIAL.id);
  const [data, setData] = useState<DataState>(() => stateFromText(INITIAL.text));
  const [kind, setKind] = useState<ChartKind>(INITIAL.kind);
  const [xPref, setXPref] = useState<string | null>(null);
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [stacked, setStacked] = useState(false);
  const [curve, setCurve] = useState<CurveKind>("monotone");
  const [palette, setPalette] = useState<PaletteId>("default");
  const [stream, setStream] = useState<{ keep: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const { table } = data;
  const x = xPref !== null && table.columns.includes(xPref) ? xPref : (table.columns.find((c) => !table.numeric.includes(c)) ?? table.columns[0] ?? "");
  const candidates = table.numeric.filter((c) => c !== x).slice(0, 8);
  const series = candidates.filter((c) => !hidden.includes(c));
  const streamMode = kind === "donut" || kind === "radar" ? "nudge" : "append";

  useEffect(() => {
    if (!stream) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      setData((prev) => withTable(prev, streamTick(prev.table, x, streamMode, stream.keep)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [stream, x, streamMode]);

  const snippetInput: SnippetInput = { kind, table, x, series, stacked, curve };
  const snippet = buildSnippet(snippetInput);
  const css = paletteCss(palette);

  const loadSample = (id: string) => {
    const sample = SAMPLES.find((s) => s.id === id);
    if (!sample) return;
    setSampleId(id);
    setStream(null);
    setXPref(null);
    setHidden([]);
    setKind(sample.kind);
    setData(stateFromText(sample.text));
    setAnnouncement(`Loaded ${sample.label}.`);
  };
  const onEdit = (text: string) => {
    if (stream) setStream(null);
    setData((prev) => stateFromText(text, prev));
  };
  const convert = (format: DataFormat) => {
    if (format === data.format) return;
    if (data.error) {
      setAnnouncement("Fix the error first, then convert.");
      return;
    }
    setData((prev) => ({ ...prev, text: serialize(prev.table, format), format }));
    setAnnouncement(`Converted to ${format.toUpperCase()}.`);
  };
  const toggleStream = () => {
    if (stream) {
      setStream(null);
      setAnnouncement("Stream stopped.");
    } else {
      setStream({ keep: Math.min(60, Math.max(12, table.rows.length)) });
      setAnnouncement(streamMode === "append" ? "Streaming a new row every second." : "Streaming new values every second.");
    }
  };
  const shuffle = () => {
    setData((prev) => withTable(prev, randomize(prev.table)));
    setAnnouncement("Randomized the numbers.");
  };

  const kindInfo = KINDS.find((k) => k.id === kind) ?? (KINDS[0] as (typeof KINDS)[number]);
  const xLabel = kind === "donut" ? "Slice labels" : kind === "radar" ? "Spokes" : "X axis";
  const canStack = (kind === "area" || kind === "bar") && series.length > 1;
  const canCurve = kind === "line" || kind === "area";

  return (
    <div className="flex flex-col gap-8 pb-16">
      <section className="relative isolate overflow-hidden border-b border-pui-border px-4 pb-8 pt-10 sm:px-8 sm:pt-14">
        <DotPattern mask="none" className="-z-10 text-pui-muted-foreground/40 [mask-image:radial-gradient(55%_75%_at_85%_10%,black,transparent)]" />
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-pui-muted-foreground">
          <ol className="flex items-center gap-1.5">
            <li>
              <a href={homeHref()} className="rounded-pui-sm hover:text-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
                Home
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <a href={chartsHref()} className="rounded-pui-sm hover:text-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
                Charts
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-pui-foreground">
              Playground
            </li>
          </ol>
        </nav>
        <div className="flex flex-wrap items-center gap-2">
          <h1 tabIndex={-1} className="text-3xl font-bold tracking-tight text-balance outline-none sm:text-4xl">
            Chart playground
          </h1>
          <Badge variant="soft" tone="primary">
            New
          </Badge>
        </div>
        <p className="mt-3 max-w-2xl text-pretty text-pui-muted-foreground sm:text-lg">
          Paste your own JSON or CSV and see it as a chart before you write any code. Randomize to test other shapes, stream rows to watch updates glide in,
          then copy a snippet that matches what you see. Your data stays in this tab.
        </p>
      </section>

      <div className="grid gap-6 px-4 sm:px-8 xl:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
        <section aria-labelledby="data-heading" className="flex min-w-0 flex-col gap-3 self-start rounded-pui-xl border border-pui-border bg-pui-surface p-4 xl:sticky xl:top-20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="data-heading" className="text-base font-semibold tracking-tight">
              Data
            </h2>
            <SegmentedControl aria-label="Data format" size="sm" value={data.format} onValueChange={(v) => convert(v as DataFormat)}>
              <SegmentedControlItem value="json">JSON</SegmentedControlItem>
              <SegmentedControlItem value="csv">CSV</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <Select value={sampleId} onValueChange={loadSample} size="sm">
            <SelectTrigger aria-label="Sample data" className="w-full" />
            <SelectContent>
              {SAMPLES.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <label htmlFor={editorId} className="sr-only">
            Chart data as {data.format.toUpperCase()}
          </label>
          <Textarea
            id={editorId}
            value={data.text}
            onChange={(event) => onEdit(event.target.value)}
            invalid={data.error !== null}
            aria-describedby={statusId}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            wrap="off"
            rows={16}
            className="min-h-72 resize-y font-mono text-xs leading-relaxed"
          />
          <div id={statusId} className="min-h-10 text-xs">
            {data.error ? (
              <p aria-live="polite" className="flex items-start gap-1.5 text-pui-danger-text">
                <Icon className="mt-px size-3.5 shrink-0">
                  <circle cx="8" cy="8" r="6" />
                  <path d="M8 5v3.5M8 11h.01" />
                </Icon>
                <span>
                  {data.error} <span className="text-pui-muted-foreground">The chart keeps the last valid data.</span>
                </span>
              </p>
            ) : (
              <p className="text-pui-muted-foreground">
                <span className="tabular-nums">{table.rows.length}</span> rows, <span className="tabular-nums">{table.columns.length}</span> columns. Numbers in{" "}
                {table.numeric.length ? table.numeric.map(prettyLabel).join(", ") : "no column yet"}.{data.truncated ? " Showing the first 500 rows." : ""} Paste CSV or JSON and the
                format is detected.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" tone="neutral" onClick={shuffle} disabled={table.numeric.length === 0}>
              <Icon>
                <rect x="2.5" y="2.5" width="11" height="11" rx="2.5" />
                <circle cx="5.75" cy="5.75" r=".6" fill="currentColor" />
                <circle cx="10.25" cy="10.25" r=".6" fill="currentColor" />
                <circle cx="10.25" cy="5.75" r=".6" fill="currentColor" />
                <circle cx="5.75" cy="10.25" r=".6" fill="currentColor" />
              </Icon>
              Randomize
            </Button>
            <Button size="sm" variant={stream ? "solid" : "outline"} tone={stream ? "primary" : "neutral"} aria-pressed={stream !== null} onClick={toggleStream} disabled={series.length === 0}>
              {stream ? (
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inline-flex size-full rounded-full bg-current opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-current" />
                </span>
              ) : (
                <Icon>
                  <path d="M2 9.5l2.5-3 2.5 2 3-4.5 4 3" />
                </Icon>
              )}
              {stream ? "Streaming" : "Stream"}
            </Button>
            <Button size="sm" variant="ghost" tone="neutral" onClick={() => loadSample(sampleId)}>
              Reset
            </Button>
          </div>
          <p aria-live="polite" className="sr-only">
            {announcement}
          </p>
        </section>

        <section aria-labelledby="chart-heading" className="flex min-w-0 flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="chart-heading" className="text-base font-semibold tracking-tight">
              Chart
            </h2>
            <div className="-mx-1 min-w-0 overflow-x-auto px-1">
              <SegmentedControl aria-label="Chart type" size="sm" value={kind} onValueChange={(v) => setKind(v as ChartKind)}>
                {KINDS.map((k) => (
                  <SegmentedControlItem key={k.id} value={k.id} icon={<Icon className="size-3.5">{k.icon}</Icon>}>
                    {k.label}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-pui-muted-foreground">{xLabel}</span>
              <Select value={x} onValueChange={setXPref} size="sm">
                <SelectTrigger aria-label={xLabel} className="w-40" />
                <SelectContent>
                  {table.columns.map((c) => (
                    <SelectItem key={c} value={c}>
                      {prettyLabel(c)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {candidates.length > 0 ? (
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-xs font-medium text-pui-muted-foreground">{kind === "donut" ? "Values (first one is used)" : "Series"}</span>
                <ToggleGroup
                  type="multiple"
                  aria-label="Series to plot"
                  size="sm"
                  variant="outline"
                  value={series as string[]}
                  onValueChange={(next) => setHidden(candidates.filter((c) => !next.includes(c)))}
                  className="flex-wrap"
                >
                  {candidates.map((c, i) => (
                    <ToggleGroupItem
                      key={c}
                      value={c}
                      icon={<span aria-hidden="true" className="size-2 rounded-pui-full" style={{ background: PALETTES[palette].colors?.[i] ?? `var(--pui-chart-${i + 1})` }} />}
                    >
                      {prettyLabel(c)}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
            ) : null}
            {canCurve ? (
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-pui-muted-foreground">Curve</span>
                <Select value={curve} onValueChange={(v) => setCurve(v as CurveKind)} size="sm">
                  <SelectTrigger aria-label="Curve" className="w-32" />
                  <SelectContent>
                    <SelectItem value="monotone">Smooth</SelectItem>
                    <SelectItem value="linear">Straight</SelectItem>
                    <SelectItem value="step">Steps</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ) : null}
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-pui-muted-foreground">Palette</span>
              <Select value={palette} onValueChange={(v) => setPalette(v as PaletteId)} size="sm">
                <SelectTrigger aria-label="Palette" className="w-32" />
                <SelectContent>
                  {(Object.keys(PALETTES) as PaletteId[]).map((id) => (
                    <SelectItem
                      key={id}
                      value={id}
                      icon={
                        <span aria-hidden="true" className="flex h-3 w-6 overflow-hidden rounded-pui-sm border border-pui-border">
                          {[0, 1, 2].map((i) => (
                            <span key={i} className="h-full flex-1" style={{ background: PALETTES[id].colors?.[i] ?? `var(--pui-chart-${i + 1})` }} />
                          ))}
                        </span>
                      }
                    >
                      {PALETTES[id].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {canStack ? (
              <label className="flex h-8 items-center gap-2 text-sm">
                <Switch size="sm" checked={stacked} onCheckedChange={setStacked} aria-label="Stack series" />
                Stack
              </label>
            ) : null}
          </div>

          <div
            data-testid="playground-stage"
            style={paletteStyle(palette)}
            className="relative min-h-80 min-w-0 rounded-pui-lg border border-pui-border bg-pui-background p-4"
          >
            {series.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center gap-2 text-center">
                <p className="font-medium">Nothing to plot yet</p>
                <p className="max-w-sm text-sm text-pui-muted-foreground">
                  {table.numeric.filter((c) => c !== x).length === 0
                    ? "Add a column with numbers, or pick another column for the axis."
                    : "Turn on at least one series above."}
                </p>
              </div>
            ) : (
              <Preview key={kind} {...snippetInput} />
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold tracking-tight">{kindInfo.component} code</h3>
              <span className="text-xs text-pui-muted-foreground">
                {table.rows.length > SNIPPET_ROWS ? `First ${SNIPPET_ROWS} rows inline` : "Matches the preview"}
              </span>
            </div>
            <CodeBlock code={snippet} copyLabel="Copy chart code" />
            {css ? <CodeBlock code={css} copyLabel="Copy palette CSS" /> : null}
          </div>
        </section>
      </div>
    </div>
  );
}
