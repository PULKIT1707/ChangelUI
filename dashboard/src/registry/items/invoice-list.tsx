import { type Invoice, InvoiceList, type InvoiceListProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { currency: "USD" | "EUR" | "GBP" | "JPY"; actions: boolean; hideSummary: boolean };
const defaults: DemoProps = { currency: "USD", actions: true, hideSummary: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "currency", label: "Currency", options: ["USD", "EUR", "GBP", "JPY"] },
  { type: "boolean", prop: "actions", label: "Pay and download" },
  { type: "boolean", prop: "hideSummary", label: "Hide summary" },
];
const now = new Date(2026, 10, 30, 12);
const d = (days: number) => new Date(now.getTime() + days * 86_400_000);
const seed: Invoice[] = [
  { id: "1", number: "INV-1048", date: d(-2), due: d(2), amount: 249, status: "open", description: "Team plan · Dec" },
  { id: "2", number: "INV-1041", date: d(-36), due: d(-6), amount: 89.5, status: "open", description: "Extra seats" },
  { id: "3", number: "INV-1037", date: d(-32), amount: 249, status: "paid", description: "Team plan · Nov" },
  { id: "4", number: "INV-1029", date: d(-62), amount: 249, status: "paid", description: "Team plan · Oct" },
  { id: "5", number: "INV-1022", date: d(-70), amount: 40, status: "void", description: "Duplicate charge" },
];
function Preview({ props }: { props: DemoProps }) {
  const [invoices, setInvoices] = useState(seed);
  const [note, setNote] = useState("");
  return (
    <div className="w-full max-w-xl">
      <InvoiceList
        invoices={invoices}
        currency={props.currency}
        now={now}
        hideSummary={props.hideSummary}
        onPay={props.actions ? (inv) => setInvoices((xs) => xs.map((x) => (x.id === inv.id ? { ...x, status: "paid" } : x))) : undefined}
        onDownload={props.actions ? (inv) => setNote(`Downloading ${inv.number}.pdf`) : undefined}
      />
      <p role="status" className="m-0 mt-2 min-h-4 text-xs text-pui-muted-foreground">
        {note}
      </p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <InvoiceList invoices={seed.slice(0, 2)} now={now} hideSummary />
    </div>
  );
}
function AllPaid() {
  return (
    <div className="w-full max-w-xl">
      <InvoiceList invoices={seed.filter((i) => i.status === "paid")} currency="EUR" locale="de-DE" now={now} onDownload={() => undefined} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<InvoiceList\n  invoices={invoices}${p.currency !== "USD" ? `\n  currency="${p.currency}"` : ""}${p.hideSummary ? "\n  hideSummary" : ""}${p.actions ? "\n  onPay={openCheckout}\n  onDownload={downloadPdf}" : ""}\n/>`,
  propsTable: propDocs<InvoiceListProps>()([
    { name: "invoices", type: "Invoice[]", required: true, description: "{ id, number, date, due?, amount, status, description? }." },
    { name: "currency", type: "string", default: '"USD"', description: "ISO currency code." },
    { name: "locale", type: "string", description: "Locale for amounts and dates." },
    { name: "onPay", type: "(invoice) => void", description: "Shows Pay on open invoices." },
    { name: "onDownload", type: "(invoice) => void", description: "Shows a download button per row." },
    { name: "now", type: "Date", description: "Fixed today for demos; default reads the clock after mount." },
    { name: "hideSummary", type: "boolean", default: "false", description: "Hides the outstanding header." },
  ]),
  keyboard: [{ keys: "Tab", action: "Move through Pay and Download buttons" }],
  a11y: ["Pay buttons name the invoice and amount.", "Overdue is stated in text, with a colour accent on top."],
  reducedMotion: "Rows appear without the stagger.",
  examples: [{ title: "All paid, in euros", description: "German locale with download only.", Demo: AllPaid }],
};
export default item;
