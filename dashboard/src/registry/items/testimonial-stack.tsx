import { TestimonialStack, type TestimonialStackItem, type TestimonialStackProps } from "changelui";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { autoplay: number; portraits: boolean };
const defaults: DemoProps = { autoplay: 0, portraits: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "autoplay", label: "Autoplay (ms, 0 = off)", min: 0, max: 10000, step: 1000 },
  { type: "boolean", prop: "portraits", label: "Image cards" },
];
const PEOPLE: TestimonialStackItem[] = [
  { quote: "We replaced three internal widgets in a week and nobody on the team had to read a design spec twice.", name: "Ana Diaz", role: "Head of Product, Lumen" },
  { quote: "The settings page went from the screen everyone dreaded to the one people screenshot for the changelog.", name: "Ravi Rao", role: "Staff Engineer, Quanta" },
  { quote: "Dark mode, focus rings and reduced motion were simply there. Our accessibility audit took an afternoon.", name: "Mei Lin", role: "Design Lead, Fable" },
  { quote: "Support tickets about the checkout dropped by a third after we shipped the new order summary.", name: "Tom Okafor", role: "Founder, Cobalt" },
  { quote: "It feels like a design system we would have built ourselves, if we had a year and a bigger team.", name: "Ines Moreau", role: "CTO, Orbital" },
];
function withImages(list: TestimonialStackItem[]): TestimonialStackItem[] {
  return list.map((p, i) => ({ ...p, src: landscape(SCENES[i % SCENES.length]!, i + 3, 480, 600) }));
}
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-3xl">
      <TestimonialStack aria-label="What customers say" items={props.portraits ? withImages(PEOPLE) : PEOPLE} autoplay={props.autoplay} />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-full max-w-md scale-75">
      <TestimonialStack items={PEOPLE.slice(0, 3)} />
    </div>
  );
}
/** Landing-page social proof that rotates on its own and pauses for readers. */
function AutoplayDemo() {
  return (
    <div className="w-full max-w-3xl">
      <TestimonialStack aria-label="Customer stories" items={withImages(PEOPLE)} autoplay={6000} defaultIndex={1} />
    </div>
  );
}
/** Two short quotes in a narrow sidebar card. */
function CompactDemo() {
  return (
    <div className="w-full max-w-sm rounded-pui-xl border border-pui-border bg-pui-surface p-6 shadow-pui-md">
      <TestimonialStack aria-label="Reviews" items={PEOPLE.slice(2, 4)} className="sm:grid-cols-1" />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<TestimonialStack\n  aria-label="What customers say"\n  items={[{ quote, name, role, src }]}${props.autoplay ? `\n  autoplay={${props.autoplay}}` : ""}\n/>`,
  propsTable: propDocs<TestimonialStackProps>()([
    { name: "items", type: "TestimonialStackItem[]", description: "Quote, name, optional role and portrait src for each card." },
    { name: "index", type: "number", description: "Controlled index of the card in front." },
    { name: "defaultIndex", type: "number", default: "0", description: "Starting index when uncontrolled." },
    { name: "onIndexChange", type: "(index: number) => void", description: "Called after Previous, Next, arrow keys or autoplay." },
    { name: "autoplay", type: "number", default: "0", description: "Milliseconds between automatic advances; 0 turns it off." },
  ]),
  a11y: [
    "A section with aria-roledescription carousel; the quote is a polite live region while autoplay is off.",
    "Previous and Next buttons are labelled, and Left/Right arrow keys move while either button has focus.",
    "Autoplay pauses on hover, focus and with the Pause button. The card stack is decorative and hidden from assistive tech.",
  ],
  reducedMotion: "Cards move instantly, the quote appears whole and autoplay is off.",
  examples: [
    { title: "Autoplay with images", description: "Advances every 6 seconds and pauses for readers.", Demo: AutoplayDemo },
    { title: "Compact", description: "Stacked layout inside a narrow card.", Demo: CompactDemo },
  ],
};
export default item;
