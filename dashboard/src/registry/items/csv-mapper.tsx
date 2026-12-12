import { autoMapColumns, type CsvField, CsvMapper, type CsvMapperProps, type CsvMapping } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { file: string; skipLabel: string };
const defaults: DemoProps = { file: "contacts.csv", skipLabel: "Don't import" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "file", label: "Uploaded file", options: ["contacts.csv", "messy-export.csv"] },
  { type: "text", prop: "skipLabel", label: "Skip label", maxLength: 24 },
];

const contactFields: CsvField[] = [
  { key: "firstName", label: "First name", required: true, aliases: ["given name", "fname"] },
  { key: "lastName", label: "Last name", aliases: ["surname", "family name", "lname"] },
  { key: "email", label: "Email", required: true, aliases: ["e-mail", "mail", "email address"], hint: "Used to dedupe contacts" },
  { key: "company", label: "Company", aliases: ["organization", "org", "account"] },
  { key: "phone", label: "Phone", aliases: ["mobile", "tel", "phone number"] },
];

const files: Record<string, { columns: string[]; rows: string[][] }> = {
  "contacts.csv": {
    columns: ["First Name", "Last Name", "E-mail Address", "Organization", "Mobile", "Notes"],
    rows: [
      ["Ada", "Lovelace", "ada@example.com", "Analytical Co", "+44 20 7946 0958", "VIP"],
      ["Grace", "Hopper", "grace@example.com", "Navy Labs", "+1 202 555 0143", ""],
      ["Alan", "Turing", "alan@example.com", "Bletchley", "", "Met at conf"],
    ],
  },
  "messy-export.csv": {
    columns: ["name", "contact_mail", "Acct", "tel#", "created"],
    rows: [
      ["Ada Lovelace", "ada@example.com", "ACME", "555-0101", "2026-01-04"],
      ["Grace Hopper", "", "Globex", "555-0102", "2026-02-11"],
    ],
  },
};

function Preview({ props }: { props: DemoProps }) {
  const file = files[props.file] ?? files["contacts.csv"];
  const [mapping, setMapping] = React.useState<CsvMapping | null>(null);
  const [done, setDone] = React.useState<string | null>(null);
  const current = mapping ?? autoMapColumns(file?.columns ?? [], contactFields);
  const missing = contactFields.some((f) => f.required && !current[f.key]);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="m-0 text-sm font-semibold text-pui-foreground">Map columns</p>
          <p className="m-0 text-xs text-pui-muted-foreground">
            {props.file} · {file?.rows.length ?? 0} sample rows
          </p>
        </div>
        <button
          type="button"
          disabled={missing}
          onClick={() => setDone(`Imported with ${Object.values(current).filter(Boolean).length} mapped fields`)}
          className="inline-flex h-8 cursor-pointer items-center rounded-pui-md bg-pui-primary px-3 text-sm font-medium text-pui-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          Import
        </button>
      </div>
      <CsvMapper
        key={props.file}
        columns={file?.columns ?? []}
        rows={file?.rows}
        fields={contactFields}
        skipLabel={props.skipLabel}
        onValueChange={(m) => {
          setMapping(m);
          setDone(null);
        }}
      />
      <p aria-live="polite" className="m-0 min-h-5 text-sm text-pui-muted-foreground">
        {done}
      </p>
    </div>
  );
}

function Mini() {
  const file = files["contacts.csv"];
  return (
    <div aria-hidden="true" className="pointer-events-none w-72 origin-top scale-[0.8]">
      <CsvMapper columns={file?.columns ?? []} rows={file?.rows} fields={contactFields.slice(0, 3)} />
    </div>
  );
}

/** Transactions import with a required date and a required amount the file doesn't name clearly. */
function LedgerDemo() {
  return (
    <CsvMapper
      columns={["Posted", "Desc", "Debit", "Credit", "Running Bal"]}
      rows={[
        ["03/14/2026", "Coffee Roasters", "12.40", "", "1,204.10"],
        ["03/15/2026", "Payroll", "", "3,200.00", "4,404.10"],
      ]}
      fields={[
        { key: "date", label: "Date", required: true, aliases: ["posted", "posting date"], hint: "MM/DD/YYYY or ISO" },
        { key: "description", label: "Description", aliases: ["desc", "memo", "payee"] },
        { key: "amount", label: "Amount", required: true, aliases: ["value"], hint: "Pick Debit or Credit" },
        { key: "balance", label: "Balance", aliases: ["running bal"] },
      ]}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<CsvMapper\n  columns={file.headers}\n  rows={file.rows.slice(0, 3)}\n  fields={[\n    { key: "email", label: "Email", required: true, aliases: ["e-mail"] },\n    { key: "company", label: "Company", aliases: ["organization"] },\n  ]}${props.skipLabel !== "Don't import" ? `\n  skipLabel="${props.skipLabel}"` : ""}\n  onValueChange={setMapping}\n/>`,
  propsTable: propDocs<CsvMapperProps>()([
    { name: "columns", type: "string[]", required: true, description: "Headers of the uploaded file." },
    { name: "rows", type: "string[][]", description: "First rows of the file for the sample column." },
    { name: "fields", type: "CsvField[]", required: true, description: "{ key, label, required?, aliases?, hint? } your app imports." },
    { name: "value", type: "CsvMapping", description: "Field key → header or null (controlled)." },
    { name: "defaultValue", type: "CsvMapping", description: "Initial mapping; default autoMapColumns(columns, fields)." },
    { name: "onValueChange", type: "(mapping: CsvMapping) => void", description: "Called when a picker changes." },
    { name: "skipLabel", type: "string", default: '"Don\'t import"', description: "Label of the skip option." },
  ]),
  a11y: [
    "Each picker is a native select labelled by its field, with required marked and announced.",
    "Missing or duplicate mappings set aria-invalid and link the reason through aria-describedby.",
    "The summary is a status region, so “Ready to import” is announced when the last problem is fixed.",
  ],
  reducedMotion: "The progress bar jumps and badges appear without scaling.",
  examples: [{ title: "Bank statement", description: "Unclear headers: Amount needs a human pick.", Demo: LedgerDemo, wide: true }],
};

export default item;
