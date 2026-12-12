import { Button, ExportDialog, type ExportColumn, type ExportController, type ExportDialogProps, type ExportOptions } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  outcome: "success" | "error";
  speed: "fast" | "slow";
  ranges: boolean;
};
const defaults: DemoProps = { outcome: "success", speed: "slow", ranges: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "outcome", label: "Outcome", options: ["success", "error"] },
  { type: "select", prop: "speed", label: "Speed", options: ["fast", "slow"] },
  { type: "boolean", prop: "ranges", label: "Row ranges" },
];

const orderColumns: ExportColumn[] = [
  { id: "id", label: "Order ID", required: true },
  { id: "customer", label: "Customer" },
  { id: "email", label: "Email" },
  { id: "status", label: "Status" },
  { id: "total", label: "Total" },
  { id: "created", label: "Created" },
  { id: "notes", label: "Internal notes", defaultSelected: false },
  { id: "tags", label: "Tags", defaultSelected: false },
];
const orderRanges = [
  { value: "all", label: "All orders", rows: 12480 },
  { value: "filtered", label: "Filtered", rows: 842 },
  { value: "selected", label: "Selected", rows: 12 },
];

/** Fake export: ticks progress, honours cancel, then returns a CSV Blob (or fails). */
function makeExport(outcome: DemoProps["outcome"], speed: DemoProps["speed"]) {
  return (opts: ExportOptions, { signal, progress }: ExportController) =>
    new Promise<Blob>((resolve, reject) => {
      const steps = speed === "slow" ? 20 : 6;
      let i = 0;
      const timer = window.setInterval(() => {
        i += 1;
        progress(i / steps);
        if (outcome === "error" && i === Math.ceil(steps * 0.6)) {
          window.clearInterval(timer);
          reject(new Error("The export service timed out. Your filters were kept."));
        } else if (i >= steps) {
          window.clearInterval(timer);
          const header = opts.columns.join(",");
          resolve(new Blob([`${header}\n1001,Ada Park,ada@example.com,paid,129.00,2026-11-02\n`], { type: "text/csv" }));
        }
      }, 140);
      signal.addEventListener("abort", () => window.clearInterval(timer));
    });
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-pui-surface-foreground">Orders</p>
          <p className="text-xs text-pui-muted-foreground">842 match the current filters</p>
        </div>
        <ExportDialog
          key={`${props.outcome}-${props.speed}`}
          columns={orderColumns}
          ranges={props.ranges ? orderRanges : undefined}
          defaultRange={props.ranges ? "filtered" : undefined}
          filename="orders-2026-11"
          description="Choose what to include. Large exports keep running if you close the dialog."
          onExport={makeExport(props.outcome, props.speed)}
        />
      </div>
      <div className="grid grid-cols-4 gap-2 border-t border-pui-border pt-3 text-xs text-pui-muted-foreground">
        {["#1001 · Ada Park", "#1002 · Leo Grant", "#1003 · Mia Chen", "#1004 · Sam Ortiz"].map((r) => (
          <span key={r} className="truncate rounded-pui-md bg-pui-muted px-2 py-1.5">
            {r}
          </span>
        ))}
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-44 flex-col gap-2 rounded-pui-lg border border-pui-border bg-pui-surface p-2.5">
      <div className="grid grid-cols-3 gap-1">
        {["CSV", "Excel", "JSON"].map((f, i) => (
          <span key={f} className={i === 0 ? "rounded-pui-md border border-pui-primary bg-pui-primary/10 py-1 text-center text-[0.6rem] font-semibold text-pui-foreground" : "rounded-pui-md border border-pui-border py-1 text-center text-[0.6rem] text-pui-muted-foreground"}>
            {f}
          </span>
        ))}
      </div>
      <div className="h-1.5 overflow-hidden rounded-pui-full bg-pui-muted">
        <div className="h-full w-3/5 rounded-pui-full bg-pui-primary" />
      </div>
    </div>
  );
}

/** Custom trigger and formats: a report export with a ghost button. */
function ReportDemo() {
  return (
    <div className="flex justify-center">
      <ExportDialog
        trigger={<Button variant="soft">Download report</Button>}
        title="Download usage report"
        filename="usage-q3"
        columns={[
          { id: "day", label: "Day", required: true },
          { id: "users", label: "Active users" },
          { id: "sessions", label: "Sessions" },
          { id: "errors", label: "Errors" },
        ]}
        ranges={[
          { value: "30d", label: "Last 30 days", rows: 30 },
          { value: "90d", label: "Last 90 days", rows: 90 },
        ]}
        formats={[
          { value: "csv", label: "CSV", hint: "Opens anywhere", bytesPerCell: 8 },
          { value: "pdf", label: "PDF", hint: "Ready to share", bytesPerCell: 40 },
        ]}
        onExport={makeExport("success", "fast")}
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
    `<ExportDialog\n  columns={columns} // { id, label, required?, defaultSelected? }[]${p.ranges ? '\n  ranges={[{ value: "filtered", label: "Filtered", rows: 842 }]}' : ""}\n  filename="orders"\n  onExport={async (opts, { signal, progress }) => {\n    const res = await fetch(\`/api/export?\${toQuery(opts)}\`, { signal });\n    progress(1);\n    return res.blob(); // a Blob becomes the Download link\n  }}\n/>`,
  propsTable: propDocs<ExportDialogProps>()([
    { name: "columns", type: "ExportColumn[]", required: true, description: "Columns to pick from; required ones stay checked." },
    { name: "onExport", type: "(options, { signal, progress }) => Promise<Blob | string | void>", required: true, description: "Runs the export. A Blob or URL becomes the Download link; throw to show Retry." },
    { name: "formats", type: "ExportFormat[]", default: "CSV, Excel, JSON", description: "Format cards with hints and bytes per cell for the estimate." },
    { name: "ranges", type: "ExportRange[]", description: "Row scopes (all, filtered, selected) with their row counts." },
    { name: "defaultFormat", type: "string", description: "Initially picked format." },
    { name: "defaultRange", type: "string", description: "Initially picked range." },
    { name: "filename", type: "string", default: '"export"', description: "Base name; the format adds the extension." },
    { name: "trigger", type: "ReactElement", description: 'Opens the dialog. Default an outline "Export" button.' },
    { name: "title", type: "string", default: '"Export data"', description: "Dialog title." },
    { name: "description", type: "string", description: "Line under the title." },
    { name: "open", type: "boolean", description: "Controlled open state (with onOpenChange)." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial open state." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called on open and close." },
    { name: "labels", type: "Partial<Record<…, string>>", description: "Override any label (translations)." },
  ]),
  a11y: [
    "A modal dialog with a focus trap; format and range are native radio groups inside fieldsets with legends.",
    "Column checkboxes are labelled by their names; Select all shows the mixed state.",
    "Progress is a progressbar with a value text, and each phase is announced through a polite status.",
    "Escape and overlay clicks are disabled while the export runs, so Cancel is the explicit way out.",
  ],
  reducedMotion: "Phases cross-fade without the slide, and the size estimate updates without its nudge.",
  examples: [
    { title: "Custom trigger and formats", description: "A report export with its own button, two ranges and a PDF option.", Demo: ReportDemo },
  ],
};
export default item;
