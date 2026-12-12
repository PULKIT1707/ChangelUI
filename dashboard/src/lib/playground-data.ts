// Chart playground data: parse pasted JSON or CSV into a table, infer column types, write it back,
// and make new rows for "Randomize" and "Stream". Pure functions, so the page stays small and the
// parsing is easy to test. Nothing here evaluates the input; it is only JSON.parse and a CSV scanner.

export type Cell = string | number | null;
export type Row = Record<string, Cell>;
export type DataFormat = "json" | "csv";

export interface Table {
  rows: Row[];
  columns: string[];
  /** Columns where every non-empty cell is a number. */
  numeric: string[];
}

export type ParseResult = { ok: true; table: Table; format: DataFormat; truncated: boolean } | { ok: false; error: string; format: DataFormat };

export const MAX_ROWS = 500;
export const MAX_COLUMNS = 24;

/** JSON when the text starts with [ or {, CSV otherwise. */
export function detectFormat(text: string): DataFormat {
  return /^\s*[[{]/.test(text) ? "json" : "csv";
}

function toCell(value: unknown): Cell | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "boolean") return String(value);
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : value;
  }
  return undefined;
}

function finish(rows: Row[], columns: string[]): Table {
  const numeric = columns.filter((c) => {
    let seen = false;
    for (const row of rows) {
      const v = row[c];
      if (v === null || v === undefined) continue;
      if (typeof v !== "number") return false;
      seen = true;
    }
    return seen;
  });
  return { rows, columns, numeric };
}

/** "Line 3, column 7" for a character offset. */
function where(text: string, offset: number): string {
  const before = text.slice(0, offset);
  const line = before.split("\n").length;
  const column = offset - before.lastIndexOf("\n");
  return `Line ${line}, column ${column}`;
}

export function parseJson(text: string): ParseResult {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON";
    const position = /position (\d+)/.exec(message);
    const lineCol = /line (\d+) column (\d+)/.exec(message);
    const at = position ? `${where(text, Number(position[1]))}: ` : lineCol ? `Line ${lineCol[1]}, column ${lineCol[2]}: ` : "";
    const reason = message.replace(/\s*(at position \d+|\(line \d+ column \d+\)).*$/, "");
    return { ok: false, format: "json", error: `${at}${reason}${/[.!?]$/.test(reason) ? "" : "."}` };
  }
  if (!Array.isArray(value)) return { ok: false, format: "json", error: "Expected an array of rows, like [{ \"month\": \"Jan\", \"sales\": 120 }]." };
  if (value.length === 0) return { ok: false, format: "json", error: "The array is empty. Add at least one row." };
  const columns: string[] = [];
  const rows: Row[] = [];
  const limit = Math.min(value.length, MAX_ROWS);
  for (let i = 0; i < limit; i++) {
    const item: unknown = value[i];
    if (item === null || typeof item !== "object" || Array.isArray(item)) return { ok: false, format: "json", error: `Row ${i + 1} is not an object. Each row needs named values.` };
    const row: Row = {};
    for (const [key, raw] of Object.entries(item as Record<string, unknown>)) {
      const cell = toCell(raw);
      if (cell === undefined) return { ok: false, format: "json", error: `Row ${i + 1}, "${key}": nested objects and arrays are not supported.` };
      if (!columns.includes(key)) {
        if (columns.length >= MAX_COLUMNS) continue;
        columns.push(key);
      }
      row[key] = cell;
    }
    rows.push(row);
  }
  if (columns.length === 0) return { ok: false, format: "json", error: "The rows have no values." };
  return { ok: true, format: "json", table: finish(rows, columns), truncated: value.length > MAX_ROWS };
}

/** RFC 4180 style records: quoted cells may hold delimiters, doubled quotes and newlines. */
function scanCsv(text: string, delimiter: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] as string;
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
      continue;
    }
    if (ch === '"' && cell.trim() === "") {
      quoted = true;
      cell = "";
    } else if (ch === delimiter) {
      record.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      record.push(cell);
      if (record.some((c) => c.trim() !== "")) records.push(record);
      record = [];
      cell = "";
    } else cell += ch;
  }
  record.push(cell);
  if (record.some((c) => c.trim() !== "")) records.push(record);
  return records;
}

export function parseCsv(text: string): ParseResult {
  const firstLine = text.split(/\r?\n/).find((line) => line.trim() !== "") ?? "";
  const delimiter = [",", "\t", ";"].reduce((best, d) => (firstLine.split(d).length > firstLine.split(best).length ? d : best), ",");
  const records = scanCsv(text, delimiter);
  if (records.length < 2) return { ok: false, format: "csv", error: "Add a header row and at least one data row." };
  const header = (records[0] as string[]).slice(0, MAX_COLUMNS);
  const columns: string[] = [];
  header.forEach((name, i) => {
    const base = name.trim() || `column${i + 1}`;
    let unique = base;
    for (let k = 2; columns.includes(unique); k++) unique = `${base}_${k}`;
    columns.push(unique);
  });
  const rows: Row[] = [];
  const body = records.slice(1, MAX_ROWS + 1);
  for (let r = 0; r < body.length; r++) {
    const cells = body[r] as string[];
    if (cells.length > (records[0] as string[]).length) {
      return { ok: false, format: "csv", error: `Row ${r + 2} has ${cells.length} values but the header has ${(records[0] as string[]).length}. Quote cells that contain "${delimiter === "\t" ? "tab" : delimiter}".` };
    }
    const row: Row = {};
    columns.forEach((c, i) => {
      row[c] = toCell(cells[i] ?? "") ?? null;
    });
    rows.push(row);
  }
  return { ok: true, format: "csv", table: finish(rows, columns), truncated: records.length - 1 > MAX_ROWS };
}

export function parseData(text: string): ParseResult {
  return detectFormat(text) === "json" ? parseJson(text) : parseCsv(text);
}

export function toJson(table: Table): string {
  const line = (row: Row) => `  { ${table.columns.map((c) => `${JSON.stringify(c)}: ${JSON.stringify(row[c] ?? null)}`).join(", ")} }`;
  return `[\n${table.rows.map(line).join(",\n")}\n]`;
}

const csvCell = (v: Cell) => {
  if (v === null) return "";
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(table: Table): string {
  return [table.columns.map(csvCell).join(","), ...table.rows.map((row) => table.columns.map((c) => csvCell(row[c] ?? null)).join(","))].join("\n");
}

export function serialize(table: Table, format: DataFormat): string {
  return format === "json" ? toJson(table) : toCsv(table);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The label after the last one: next month, next day, next number in "W12", or a step on numbers. */
export function nextLabel(values: readonly Cell[]): Cell {
  const last = values[values.length - 1] ?? null;
  if (typeof last === "number") {
    const prev = values[values.length - 2];
    const step = typeof prev === "number" && last !== prev ? last - prev : 1;
    return Math.round((last + step) * 1e6) / 1e6;
  }
  if (last === null) return `Row ${values.length + 1}`;
  const month = MONTHS.indexOf(last);
  if (month !== -1) return MONTHS[(month + 1) % 12] as string;
  if (/^\d{4}-\d{2}-\d{2}$/.test(last)) {
    const t = Date.parse(`${last}T00:00:00Z`);
    if (Number.isFinite(t)) return new Date(t + 86_400_000).toISOString().slice(0, 10);
  }
  const counter = /^(.*?)(\d+)$/.exec(last);
  if (counter) {
    const [, prefix = "", digits = "0"] = counter;
    return `${prefix}${String(Number(digits) + 1).padStart(digits.length, "0")}`;
  }
  return `${last} +1`;
}

interface ColumnShape {
  min: number;
  max: number;
  mean: number;
  integers: boolean;
}

function shapeOf(table: Table, column: string): ColumnShape {
  const values = table.rows.map((r) => r[column]).filter((v): v is number => typeof v === "number");
  const min = Math.min(...values);
  const max = Math.max(...values);
  const mean = values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
  return { min, max, mean, integers: values.every((v) => Number.isInteger(v)) };
}

const tidy = (v: number, shape: ColumnShape) => {
  const clamped = shape.min >= 0 ? Math.max(0, v) : v;
  return shape.integers ? Math.round(clamped) : Math.round(clamped * 100) / 100;
};

/** New random values for every numeric column, in the same range and precision. */
export function randomize(table: Table, random: () => number = Math.random): Table {
  const shapes = new Map(table.numeric.map((c) => [c, shapeOf(table, c)]));
  const rows = table.rows.map((row) => {
    const next: Row = { ...row };
    for (const [c, shape] of shapes) {
      if (typeof row[c] !== "number") continue;
      const spread = Math.max(shape.max - shape.min, Math.abs(shape.mean) * 0.4, 1);
      next[c] = tidy(shape.mean + (random() - 0.5) * spread * 1.4, shape);
    }
    return next;
  });
  return { ...table, rows };
}

/** One stream tick: append a row (and drop the oldest past `keep`), or nudge every value in place. */
export function streamTick(table: Table, xKey: string, mode: "append" | "nudge", keep: number, random: () => number = Math.random): Table {
  const shapes = new Map(table.numeric.filter((c) => c !== xKey).map((c) => [c, shapeOf(table, c)]));
  const walk = (prev: Cell, shape: ColumnShape) => {
    const base = typeof prev === "number" ? prev : shape.mean;
    const scale = Math.max(Math.abs(shape.max - shape.min) * 0.12, Math.abs(base) * 0.05, 0.5);
    return tidy(base + (random() - 0.48) * scale * 2, shape);
  };
  if (mode === "nudge") {
    return { ...table, rows: table.rows.map((row) => ({ ...row, ...Object.fromEntries([...shapes].map(([c, s]) => [c, walk(row[c] ?? null, s)])) })) };
  }
  const last = table.rows[table.rows.length - 1] ?? {};
  const row: Row = { ...last, [xKey]: nextLabel(table.rows.map((r) => r[xKey] ?? null)) };
  for (const [c, shape] of shapes) row[c] = walk(last[c] ?? null, shape);
  const rows = [...table.rows, row];
  return { ...table, rows: rows.slice(Math.max(0, rows.length - keep)) };
}

/** "monthlyRevenue" / "monthly_revenue" to "Monthly revenue". */
export function prettyLabel(key: string): string {
  const spaced = key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim()
    .toLowerCase();
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : key;
}
