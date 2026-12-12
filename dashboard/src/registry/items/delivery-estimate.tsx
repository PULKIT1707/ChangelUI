import { DeliveryEstimate, type DeliveryEstimateProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { minutesLeft: number; windowHours: number; postcode: boolean; method: string };
const defaults: DemoProps = { minutesLeft: 134, windowHours: 6, postcode: true, method: "Free delivery on orders over $35" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "minutesLeft", label: "Minutes to cutoff", min: 0, max: 360, step: 1 },
  { type: "number", prop: "windowHours", label: "Ring window (h)", min: 1, max: 24, step: 1 },
  { type: "boolean", prop: "postcode", label: "Postcode row" },
  { type: "text", prop: "method", label: "Method", maxLength: 50 },
];
function Preview({ props }: { props: DemoProps }) {
  const [base] = useState(() => Date.now());
  const [zip, setZip] = useState("94107");
  const cutoff = new Date(base + props.minutesLeft * 60_000);
  return (
    <div className="w-full max-w-md">
      <DeliveryEstimate
        cutoff={cutoff}
        arrival="Tomorrow, by 9 PM"
        nextArrival="the day after tomorrow"
        method={props.method || undefined}
        windowHours={props.windowHours}
        postalCode={props.postcode ? zip : undefined}
        onPostalCodeChange={setZip}
      />
    </div>
  );
}
function Mini() {
  const [cutoff] = useState(() => new Date(Date.now() + 2 * 3_600_000));
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <DeliveryEstimate cutoff={cutoff} arrival="Tomorrow" windowHours={6} />
    </div>
  );
}
function UrgentDemo() {
  const [cutoff] = useState(() => new Date(Date.now() + 9 * 60_000 + 30_000));
  return <DeliveryEstimate cutoff={cutoff} arrival="Today, 6–8 PM" nextArrival="Tomorrow, 10 AM–12 PM" method="Same-day courier · $7.99" windowHours={3} />;
}
function MissedDemo() {
  const [cutoff] = useState(() => new Date(Date.now() - 60_000));
  return <DeliveryEstimate cutoff={cutoff} arrival="Tomorrow" nextArrival="Thursday, Dec 4" method="Standard shipping" postalCode="SW1A 1AA" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<DeliveryEstimate\n  cutoff={todayAt(16, 0)}\n  arrival="Tomorrow, by 9 PM"\n  nextArrival="the day after tomorrow"${props.method ? `\n  method=${JSON.stringify(props.method)}` : ""}${props.windowHours !== 24 ? `\n  windowHours={${props.windowHours}}` : ""}${props.postcode ? "\n  postalCode={zip}\n  onPostalCodeChange={setZip}" : ""}\n/>`,
  propsTable: propDocs<DeliveryEstimateProps>()([
    { name: "cutoff", type: "Date | string", required: true, description: "Order-by deadline for the promised arrival." },
    { name: "arrival", type: "ReactNode", required: true, description: "Arrival when ordered before the cutoff." },
    { name: "nextArrival", type: "ReactNode", description: "Arrival after the cutoff passes." },
    { name: "method", type: "ReactNode", description: "Shipping option line." },
    { name: "postalCode", type: "string", description: "Shows the Deliver to row." },
    { name: "onPostalCodeChange", type: "(code: string) => void", description: "Makes the postcode editable inline." },
    { name: "windowHours", type: "number", default: "24", description: "Countdown window the full ring represents." },
    { name: "urgentMinutes", type: "number", default: "60", description: "Below this the countdown turns urgent and shows seconds." },
  ]),
  keyboard: [
    { keys: "Enter", action: "Save the postcode" },
    { keys: "Esc", action: "Cancel editing and return focus to Change" },
  ],
  a11y: [
    "The ticking countdown is a time element outside any live region, so it doesn't chatter.",
    "A status region announces only the switch to urgent and the missed cutoff.",
    "The postcode input has a label and postal-code autocomplete.",
  ],
  reducedMotion: "The ring drains in steps without the spring, the urgent pulse is off and the sentence swaps instantly.",
  examples: [
    { title: "Same-day, nearly gone", description: "Under ten minutes: urgent tone with seconds.", Demo: UrgentDemo },
    { title: "Cutoff missed", description: "Falls back to the next arrival date.", Demo: MissedDemo },
  ],
};
export default item;
