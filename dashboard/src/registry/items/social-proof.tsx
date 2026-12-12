import { SocialProof, type SocialProofProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  count: number;
  max: number;
  compact: boolean;
  rating: number;
  showRating: boolean;
  size: "sm" | "md";
};

const defaults: DemoProps = { count: 12400, max: 5, compact: false, rating: 4.8, showRating: true, size: "md" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "count", label: "Count", min: 0, max: 2_000_000, step: 100 },
  { type: "number", prop: "max", label: "Faces", min: 1, max: 8, step: 1 },
  { type: "boolean", prop: "compact", label: "Compact number" },
  { type: "boolean", prop: "showRating", label: "Rating" },
  { type: "number", prop: "rating", label: "Stars", min: 0, max: 5, step: 0.1 },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
];

const people = ["Maya Lin", "Omar Haddad", "Sofia Rossi", "Jun Park", "Lena Vogel", "Theo Martin", "Ada Nwosu", "Priya Nair"].map((name) => ({ name }));

function Preview({ props }: { props: DemoProps }) {
  return (
    <SocialProof
      people={people}
      max={props.max}
      count={props.count}
      compact={props.compact}
      rating={props.showRating ? props.rating : undefined}
      ratingLabel="from 2,100 reviews"
      prefix="Trusted by"
      label="product teams"
      size={props.size}
    />
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <SocialProof people={people} max={4} count={8200} label="makers" size="sm" />
    </div>
  );
}

function SignupHero() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-6 text-center">
      <p className="text-xl font-semibold text-pui-foreground">Plan your week in minutes</p>
      <div className="flex w-full gap-2">
        <input aria-label="Email" placeholder="you@company.com" className="h-10 min-w-0 flex-1 rounded-pui-md border border-pui-input bg-transparent px-3 text-sm text-pui-foreground outline-none focus-visible:border-pui-ring" />
        <button type="button" className="h-10 cursor-pointer rounded-pui-md bg-pui-primary px-4 text-sm font-medium text-pui-primary-foreground">
          Start free
        </button>
      </div>
      <SocialProof people={people} max={5} count={48_000} compact prefix="Join" label="planners" size="sm" />
    </div>
  );
}

function RatingOnly() {
  return <SocialProof people={people.slice(0, 3)} count={3} plus={false} rating={4.3} ratingLabel="App Store" label="friends use it" />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<SocialProof\n  people={customers}${p.max !== 5 ? `\n  max={${p.max}}` : ""}\n  count={${p.count}}${p.compact ? "\n  compact" : ""}\n  prefix="Trusted by"\n  label="product teams"${p.showRating ? `\n  rating={${p.rating}}\n  ratingLabel="from 2,100 reviews"` : ""}${p.size !== "md" ? `\n  size="${p.size}"` : ""}\n/>`,
  propsTable: propDocs<SocialProofProps>()([
    { name: "people", type: "{ name, src? }[]", required: true, description: "Faces; initials when no photo." },
    { name: "max", type: "number", default: "5", description: "Faces before the +N bubble." },
    { name: "count", type: "number", default: "people.length", description: "The headline number." },
    { name: "prefix", type: "ReactNode", description: "Before the number, e.g. 'Join'." },
    { name: "label", type: "ReactNode", default: '"people already use it"', description: "After the number." },
    { name: "plus", type: "boolean", default: "true", description: "12,400+." },
    { name: "compact", type: "boolean", default: "false", description: "12.4K." },
    { name: "rating", type: "number", description: "0-5; partial stars." },
    { name: "ratingLabel", type: "ReactNode", description: "After the stars." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "Avatar and text size." },
    { name: "locale", type: "string", default: '"en-US"', description: "Number format." },
  ]),
  a11y: [
    "The faces are decorative (aria-hidden); the sentence carries the meaning.",
    "Stars are one role=\"img\" with \"Rated 4.8 out of 5\".",
  ],
  reducedMotion: "Faces appear at once instead of popping in one by one.",
  examples: [
    { title: "Under a sign-up form", description: "Compact count, small size.", Demo: SignupHero, wide: true },
    { title: "Exact count", description: "plus={false} with a store rating.", Demo: RatingOnly },
  ],
};

export default item;
