import { BoardingPass, type BoardingPassProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { status: NonNullable<BoardingPassProps["status"]>; progress: number; scanMode: boolean };
const defaults: DemoProps = { status: "boarding", progress: 0.35, scanMode: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "status", label: "Status", options: ["on-time", "boarding", "delayed", "departed", "cancelled"] },
  { type: "number", prop: "progress", label: "Flight progress", min: 0, max: 1, step: 0.05 },
  { type: "boolean", prop: "scanMode", label: "Scan mode" },
];
const NOTES: Partial<Record<DemoProps["status"], string>> = { delayed: "New time 09:25", boarding: "Closes 08:20", cancelled: "Rebook in app" };
function Preview({ props }: { props: DemoProps }) {
  return (
    <BoardingPass
      key={String(props.scanMode)}
      carrier="Northwind Air"
      from={{ code: "LIS", city: "Lisbon", time: "08:40" }}
      to={{ code: "CPH", city: "Copenhagen", time: "13:05" }}
      passenger="Ada Okafor"
      flight="NW 482"
      date="Fri 12 Dec"
      gate="B14"
      seat="21C"
      group="3"
      status={props.status}
      statusNote={NOTES[props.status]}
      progress={props.progress}
      defaultScanMode={props.scanMode}
    />
  );
}
function Mini() {
  return (
    <BoardingPass
      from={{ code: "SFO" }}
      to={{ code: "JFK" }}
      passenger="Sam Lee"
      flight="NW 12"
      seat="4A"
      progress={0.6}
      className="pointer-events-none w-72 origin-top scale-[0.55]"
    />
  );
}
function TrainDemo() {
  return (
    <BoardingPass
      carrier="Coastline Rail"
      from={{ code: "AMS", city: "Amsterdam", time: "10:02" }}
      to={{ code: "BRU", city: "Brussels", time: "11:54" }}
      passenger="Lena Fischer"
      flight="IC 9241"
      date="Sat 13 Dec"
      seat="Car 6 · 54"
      status="on-time"
    />
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<BoardingPass\n  carrier="Northwind Air"\n  from={{ code: "LIS", city: "Lisbon", time: "08:40" }}\n  to={{ code: "CPH", city: "Copenhagen", time: "13:05" }}\n  passenger="Ada Okafor"\n  flight="NW 482"\n  gate="B14"\n  seat="21C"\n  status="${p.status}"${p.progress ? `\n  progress={${p.progress}}` : ""}\n/>`,
  propsTable: propDocs<BoardingPassProps>()([
    { name: "from", type: "{ code; city?; time? }", description: "Departure.", required: true },
    { name: "to", type: "{ code; city?; time? }", description: "Arrival.", required: true },
    { name: "passenger", type: "string", description: "Passenger name.", required: true },
    { name: "flight", type: "string", description: "Flight or train number.", required: true },
    { name: "date", type: "string", description: "Travel date as shown." },
    { name: "gate", type: "string", description: "Gate." },
    { name: "seat", type: "string", description: "Seat." },
    { name: "group", type: "string", description: "Boarding group." },
    { name: "carrier", type: "ReactNode", description: "Brand line at the top." },
    { name: "status", type: '"on-time" | "boarding" | "delayed" | "departed" | "cancelled"', default: '"on-time"', description: "Status pill." },
    { name: "statusNote", type: "string", description: "Extra status text, such as a new time." },
    { name: "progress", type: "number", default: "0", description: "Plane position on the arc (0 to 1)." },
    { name: "barcode", type: "string", default: "flight + seat + passenger", description: "Value for the decorative barcode." },
    { name: "scanMode", type: "boolean", description: "Controlled scan mode." },
    { name: "defaultScanMode", type: "boolean", default: "false", description: "Initial scan mode." },
    { name: "onScanModeChange", type: "(scanMode: boolean) => void", description: "Called when scan mode toggles." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Toggle scan mode on the stub button" }],
  a11y: [
    "An article whose name says the flight, route and status, so a list of passes is easy to scan.",
    "Details are a description list; the barcode is an image with a text label.",
    "Status uses words and color, never color alone. Scan mode is a toggle button (aria-pressed).",
  ],
  reducedMotion: "The flight arc and plane appear in place; scan mode switches without the layout glide.",
  examples: [{ title: "Train ticket", description: "Works for rail too: no gate, seat as car and number.", Demo: TrainDemo }],
};
export default item;
