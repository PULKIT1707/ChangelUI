import { StockIndicator, type StockIndicatorProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { quantity: number; lowThreshold: number; segments: number; hideBar: boolean };
const defaults: DemoProps = { quantity: 3, lowThreshold: 10, segments: 10, hideBar: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "quantity", label: "Quantity", min: 0, max: 40, step: 1 },
  { type: "number", prop: "lowThreshold", label: "Low threshold", min: 1, max: 20, step: 1 },
  { type: "number", prop: "segments", label: "Segments", min: 4, max: 16, step: 1 },
  { type: "boolean", prop: "hideBar", label: "Hide bar" },
];
function Preview({ props }: { props: DemoProps }) {
  const [notified, setNotified] = useState(false);
  return (
    <div className="w-full max-w-xs rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <p className="m-0 text-xs text-pui-muted-foreground">Trail runner · Size 9</p>
      <p className="m-0 mb-3 text-lg font-semibold text-pui-foreground">$128.00</p>
      <StockIndicator {...props} className="w-full" restock="Back Dec 12" onNotify={() => setNotified(true)} />
      {notified ? <p className="m-0 mt-2 text-xs text-pui-success-text">We&rsquo;ll email you when it&rsquo;s back.</p> : null}
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-48">
      <StockIndicator quantity={3} className="w-full" />
    </div>
  );
}
function Levels() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <StockIndicator quantity={24} className="w-full" />
      <StockIndicator quantity={6} className="w-full" />
      <StockIndicator quantity={1} className="w-full" />
      <StockIndicator quantity={0} restock="Restocking in about 2 weeks" className="w-full" />
    </div>
  );
}
function Compact() {
  return (
    <ul className="m-0 grid w-full max-w-sm list-none gap-2 p-0">
      {[
        ["XS", 0],
        ["S", 2],
        ["M", 14],
        ["L", 5],
      ].map(([size, q]) => (
        <li key={size} className="flex items-center justify-between rounded-pui-md border border-pui-border px-3 py-2">
          <span className="text-sm font-medium text-pui-foreground">Size {size}</span>
          <StockIndicator quantity={q as number} lowThreshold={5} hideBar />
        </li>
      ))}
    </ul>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<StockIndicator\n  quantity={${p.quantity}}${p.lowThreshold !== 10 ? `\n  lowThreshold={${p.lowThreshold}}` : ""}${p.segments !== 10 ? `\n  segments={${p.segments}}` : ""}${p.hideBar ? "\n  hideBar" : ""}\n  restock="Back Dec 12"\n  onNotify={subscribe}\n/>`,
  propsTable: propDocs<StockIndicatorProps>()([
    { name: "quantity", type: "number", required: true, description: "Units available; 0 or less is out of stock." },
    { name: "lowThreshold", type: "number", default: "10", description: "At or below this the indicator turns low." },
    { name: "capacity", type: "number", default: "2 × lowThreshold", description: "Units a full bar represents." },
    { name: "segments", type: "number", default: "10", description: "Number of bar segments." },
    { name: "restock", type: "ReactNode", description: "Restock note shown when out of stock." },
    { name: "onNotify", type: "() => void", description: "Shows a Notify me button when out of stock." },
    { name: "hideBar", type: "boolean", default: "false", description: "Text and dot only." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Activate Notify me" }],
  a11y: ["The bar is a meter with the stock label as its value text.", "Level is conveyed in words, not only colour."],
  reducedMotion: "Segments switch without the stagger and the scarce dot doesn't pulse.",
  examples: [
    { title: "Every level", description: "Plenty, low, last one and out of stock.", Demo: Levels },
    { title: "Size list", description: "Text-only variant beside each size.", Demo: Compact },
  ],
};
export default item;
