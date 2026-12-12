import { OrderTracker, type OrderTrackerProps, type OrderTrackerStatus } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { current: number; status: "auto" | OrderTrackerStatus; history: boolean };
const defaults: DemoProps = { current: 2, status: "auto", history: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "current", label: "Current step", min: 0, max: 4, step: 1 },
  { type: "select", prop: "status", label: "Status", options: ["auto", "on-track", "delayed", "exception", "delivered"] },
  { type: "boolean", prop: "history", label: "Scan history" },
];
const STEPS = [
  { id: "ordered", label: "Ordered", time: "Nov 28, 4:12 PM" },
  { id: "packed", label: "Packed", time: "Nov 29, 8:40 AM" },
  { id: "shipped", label: "Shipped", time: "Nov 29, 6:05 PM" },
  { id: "out", label: "Out for delivery" },
  { id: "delivered", label: "Delivered" },
];
const EVENTS = [
  { time: "Dec 1, 7:02 AM", label: "Arrived at local facility", location: "Oakland, CA" },
  { time: "Nov 30, 11:48 PM", label: "Departed sort center", location: "Reno, NV" },
  { time: "Nov 29, 6:05 PM", label: "Picked up by carrier", location: "Sparks, NV" },
  { time: "Nov 29, 8:40 AM", label: "Label created, package packed", location: "Sparks, NV" },
];
const ETA: Record<number, string> = { 0: "Arriving Thursday, Dec 4", 1: "Arriving Thursday, Dec 4", 2: "Arriving Wednesday, Dec 3", 3: "Arriving today by 8 PM", 4: "Delivered today at 2:31 PM" };
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-2xl">
      <OrderTracker
        steps={STEPS.map((s, i) => (i <= props.current ? s : { ...s, time: undefined }))}
        current={props.current}
        status={props.status === "auto" ? undefined : props.status}
        eta={ETA[props.current]}
        carrier="Parcelline Ground"
        trackingNumber="PL 4821 9930 17"
        events={props.history ? EVENTS.slice(4 - Math.min(4, props.current + 1)) : undefined}
      />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <OrderTracker current={2} steps={STEPS.slice(0, 4).map(({ id, label }) => ({ id, label: label.split(" ")[0]! }))} />
    </div>
  );
}
function DelayedDemo() {
  return (
    <OrderTracker
      current={2}
      status="delayed"
      eta={
        <>
          Now arriving <span className="text-pui-warning-text">Friday, Dec 5</span>
        </>
      }
      carrier="Weather delay in transit"
      steps={[
        { id: "o", label: "Ordered" },
        { id: "s", label: "Shipped" },
        { id: "t", label: "In transit" },
        { id: "d", label: "Delivered" },
      ]}
    />
  );
}
function DeliveredDemo() {
  return <OrderTracker current={4} eta="Delivered Monday at 2:31 PM" carrier="Left at front door" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<OrderTracker\n  current={${props.current}}${props.status !== "auto" ? `\n  status="${props.status}"` : ""}\n  eta="Arriving Wednesday, Dec 3"\n  carrier="Parcelline Ground"\n  trackingNumber="PL 4821 9930 17"${props.history ? "\n  events={scans}" : ""}\n/>`,
  propsTable: propDocs<OrderTrackerProps>()([
    { name: "steps", type: "OrderTrackerStep[]", default: "Ordered … Delivered", description: "{ id, label, time? } in order." },
    { name: "current", type: "number", default: "0", description: "Index of the current step; earlier steps are complete." },
    { name: "eta", type: "ReactNode", description: "Headline such as the arrival date." },
    { name: "status", type: '"on-track" | "delayed" | "exception" | "delivered"', default: "derived", description: "Badge and rail color; delivered on the last step." },
    { name: "carrier", type: "string", description: "Carrier or service line." },
    { name: "trackingNumber", type: "string", description: "Shown as a copy button." },
    { name: "events", type: "OrderTrackerEvent[]", description: "Scan history, newest first, behind a disclosure." },
    { name: "defaultExpanded", type: "boolean", default: "false", description: "Open the history initially." },
  ]),
  a11y: [
    "Steps are an ordered list named Shipment progress; the current step has aria-current=step and each step has a hidden complete/current/upcoming suffix.",
    "The history toggle exposes aria-expanded and aria-controls.",
    "The tracking number copy button announces the copied state in its name.",
  ],
  reducedMotion: "The rail fill and truck jump to the step; the truck stops bobbing and the badge stops pulsing.",
  examples: [
    { title: "Delayed shipment", description: "Warning tone with a four-step custom flow.", Demo: DelayedDemo },
    { title: "Delivered", description: "The truck parks and the rail turns success.", Demo: DeliveredDemo },
  ],
};
export default item;
