import { Badge, SeatPicker, type Seat, type SeatPickerProps, type SeatRow, type SeatTier } from "changelui";
import { useMemo, useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  max: number;
  bestAvailable: boolean;
  seatSize: number;
  tone: NonNullable<SeatPickerProps["tone"]>;
  frontLabel: string;
};
const defaults: DemoProps = { max: 6, bestAvailable: true, seatSize: 28, tone: "primary", frontLabel: "Stage" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "max", label: "Max seats", min: 1, max: 10, step: 1 },
  { type: "boolean", prop: "bestAvailable", label: "Best seats picker" },
  { type: "number", prop: "seatSize", label: "Seat size (px)", min: 24, max: 36, step: 2 },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "neutral", "info", "success"] },
  { type: "text", prop: "frontLabel", label: "Front label", maxLength: 24 },
];
const THEATER_TIERS: SeatTier[] = [
  { id: "front", label: "Front stalls", price: 120 },
  { id: "mid", label: "Stalls", price: 85 },
  { id: "rear", label: "Rear", price: 49 },
];
/** Seeded "sold" pattern so the map looks like a real on-sale show and stays stable between renders. */
function soldOut(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
function theater(): SeatRow[] {
  const rand = soldOut(11);
  const letters = "ABCDEFGHI";
  return [...letters].map((letter, r) => {
    const width = r < 2 ? 10 : r < 6 ? 12 : 14;
    const half = width / 2;
    const seats: (Seat | null)[] = [];
    for (let i = 0; i < width; i++) {
      if (i === half) seats.push(null);
      const center = Math.abs(i - (width - 1) / 2) < 3;
      seats.push({
        id: `${letter}${i + 1}`,
        tier: r < 3 ? "front" : r < 7 ? "mid" : "rear",
        taken: rand() < (center ? 0.42 : 0.18),
        accessible: r === 8 && (i === 0 || i === width - 1),
      });
    }
    return { label: letter, seats };
  });
}
function Preview({ props }: { props: DemoProps }) {
  const rows = useMemo(() => theater(), []);
  const [value, setValue] = useState<string[]>([]);
  const [done, setDone] = useState<string[] | null>(null);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-md">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="m-0 text-xs font-medium tracking-wide text-pui-muted-foreground uppercase">Fri, Nov 6 · 7:30 PM</p>
          <p className="m-0 text-lg font-semibold">The Night Garden · Orpheum Hall</p>
        </div>
        {done ? <Badge tone="success">Held for 10 min: {done.join(", ")}</Badge> : <Badge>On sale</Badge>}
      </div>
      <SeatPicker
        {...props}
        rows={rows}
        tiers={THEATER_TIERS}
        value={value}
        onValueChange={(ids) => {
          setValue(ids);
          setDone(null);
        }}
        onCheckout={(ids) => setDone(ids)}
      />
    </div>
  );
}
function CinemaDemo() {
  const rows = useMemo<SeatRow[]>(() => {
    const rand = soldOut(5);
    return ["A", "B", "C", "D", "E", "F"].map((label, r) => ({
      label,
      seats: Array.from({ length: 11 }, (_, i): Seat | null =>
        i === 2 || i === 8 ? null : { id: `${label}${i}`, tier: r >= 4 ? "recliner" : "std", taken: rand() < 0.3, accessible: r === 0 && i === 0 },
      ),
    }));
  }, []);
  return (
    <div className="w-full rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground">
      <SeatPicker
        rows={rows}
        tiers={[
          { id: "std", label: "Standard", price: 14.5 },
          { id: "recliner", label: "Recliner", price: 19 },
        ]}
        frontLabel="Screen"
        max={4}
        seatSize={24}
        tone="info"
        defaultQuantity={2}
      />
    </div>
  );
}
function CabinDemo() {
  const rows = useMemo<SeatRow[]>(
    () =>
      Array.from({ length: 5 }, (_, r) => {
        const n = r + 12;
        return {
          label: String(n),
          seats: ["A", "B", "C", null, "D", "E", "F"].map((col, i) =>
            col === null ? null : { id: `${n}${col}`, label: col, tier: r === 0 ? "extra" : "econ", taken: (r * 7 + i) % 3 === 0 },
          ),
        };
      }),
    [],
  );
  return (
    <div className="w-full rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground">
      <SeatPicker
        rows={rows}
        tiers={[
          { id: "extra", label: "Extra legroom", price: 39 },
          { id: "econ", label: "Standard", price: 0 },
        ]}
        frontLabel="Front of cabin"
        max={1}
        bestAvailable={false}
        tone="neutral"
        label="Cabin seat map"
      />
    </div>
  );
}
function Mini() {
  const rows: SeatRow[] = ["A", "B", "C"].map((l, r) => ({
    label: l,
    seats: Array.from({ length: 7 }, (_, i) => (i === 3 ? null : { id: `${l}${i}`, taken: (i + r) % 4 === 0 })),
  }));
  return (
    <div aria-hidden="true" inert className="pointer-events-none w-64">
      <SeatPicker rows={rows} tiers={[{ id: "a", label: "Seat", price: 40 }]} defaultValue={["B1", "B2"]} bestAvailable={false} seatSize={24} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    toJsx<Record<string, unknown>>("SeatPicker", props, { ...defaults, max: 8 }).replace(
      "<SeatPicker",
      "<SeatPicker rows={rows} tiers={tiers} value={seats} onValueChange={setSeats} onCheckout={hold}",
    ),
  propsTable: propDocs<SeatPickerProps>()([
    { name: "rows", type: "SeatRow[]", required: true, description: "Front row first: { label, seats: (Seat | null)[] }; null is an aisle gap." },
    { name: "tiers", type: "SeatTier[]", description: "{ id, label, price, color? }. The legend doubles as a tier filter." },
    { name: "value", type: "string[]", description: "Picked seat ids in pick order (controlled)." },
    { name: "defaultValue", type: "string[]", default: "[]", description: "Starting picks." },
    { name: "onValueChange", type: "(ids: string[]) => void", description: "A seat was added or removed, or Best seats picked a set." },
    { name: "max", type: "number", default: "8", description: "Most seats per order; extra picks are refused with an announcement." },
    { name: "bestAvailable", type: "boolean", default: "true", description: "Ticket stepper plus a Best seats button that picks seats together." },
    { name: "quantity", type: "number", description: "Tickets for Best seats (controlled)." },
    { name: "defaultQuantity", type: "number", default: "2", description: "Starting ticket count." },
    { name: "onQuantityChange", type: "(n: number) => void", description: "Stepper changed." },
    { name: "frontLabel", type: "string", default: '"Stage"', description: "Text under the front arc (Screen, Front of cabin)." },
    { name: "currency", type: "string", default: '"USD"', description: "ISO 4217 code for prices and the total." },
    { name: "locale", type: "string", default: '"en-US"', description: "Number formatting." },
    { name: "onCheckout", type: "(ids: string[]) => void", description: "Adds a checkout button to the summary." },
    { name: "checkoutLabel", type: "string", default: '"Continue"', description: "Checkout button text." },
    { name: "seatSize", type: "number", default: "28", description: "Seat size in px (never under 24)." },
    { name: "label", type: "string", default: '"Seat map"', description: "Accessible name of the grid." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Picked seats and the stage arc." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Reach the tier filter, ticket stepper, map and summary" },
    { keys: "← / →", action: "Next seat in the row, skipping aisles" },
    { keys: "↑ / ↓", action: "Nearest seat in the row in front or behind" },
    { keys: "Home / End", action: "First or last seat in the row" },
    { keys: "Enter / Space", action: "Pick or release the focused seat" },
  ],
  a11y: [
    "The map is a grid with one tab stop; each seat is a toggle button named with row, number, tier, price and wheelchair access.",
    "Taken seats stay focusable with aria-disabled so the layout can be explored; at the limit, free seats are marked disabled too.",
    "A polite status announces picks, removals, the limit and Best seats results; picked seats are listed as removable chips.",
  ],
  reducedMotion: "Seats check without the pop, and chips appear without scaling.",
  examples: [
    { title: "Cinema", description: "Two price bands with recliners at the back and a 4-ticket limit.", Demo: CinemaDemo, wide: true },
    { title: "Aircraft cabin", description: "Letter seat labels, a single pick and no Best seats.", Demo: CabinDemo, wide: true },
  ],
};
export default item;
