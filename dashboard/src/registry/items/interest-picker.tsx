import { Button, InterestPicker, type InterestOption, type InterestPickerProps } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  min: number;
  max: "none" | "5" | "8";
  size: NonNullable<InterestPickerProps["size"]>;
  tone: NonNullable<InterestPickerProps["tone"]>;
  showProgress: boolean;
};
const defaults: DemoProps = { min: 3, max: "none", size: "md", tone: "primary", showProgress: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "min", label: "Minimum", min: 0, max: 6, step: 1 },
  { type: "select", prop: "max", label: "Maximum", options: ["none", "5", "8"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "success", "warning", "danger", "info", "neutral"] },
  { type: "boolean", prop: "showProgress", label: "Goal line" },
];

const TOPICS: InterestOption[] = [
  {
    id: "design",
    label: "Design",
    icon: "🎨",
    related: [
      { id: "ui", label: "UI design" },
      { id: "type", label: "Typography" },
      { id: "motion", label: "Motion" },
      { id: "3d", label: "3D" },
    ],
  },
  {
    id: "engineering",
    label: "Engineering",
    icon: "💻",
    related: [
      { id: "frontend", label: "Frontend" },
      { id: "devops", label: "DevOps" },
      { id: "ai", label: "AI & ML" },
    ],
  },
  { id: "photo", label: "Photography", icon: "📷", related: [{ id: "film", label: "Film cameras" }, { id: "street", label: "Street" }, { id: "portrait", label: "Portraits" }] },
  { id: "cooking", label: "Cooking", icon: "🍳", related: [{ id: "baking", label: "Baking" }, { id: "vegan", label: "Plant-based" }, { id: "quick", label: "15-minute meals" }] },
  { id: "travel", label: "Travel", icon: "✈️", related: [{ id: "budget", label: "Budget trips" }, { id: "hiking", label: "Hiking" }] },
  { id: "fitness", label: "Fitness", icon: "🏃" },
  { id: "music", label: "Music", icon: "🎧", related: [{ id: "jazz", label: "Jazz" }, { id: "electronic", label: "Electronic" }, { id: "production", label: "Production" }] },
  { id: "finance", label: "Personal finance", icon: "📈" },
  { id: "gaming", label: "Gaming", icon: "🎮" },
  { id: "books", label: "Books", icon: "📚" },
  { id: "science", label: "Science", icon: "🔭" },
  { id: "gardening", label: "Gardening", icon: "🌱" },
];

function Preview({ props }: { props: DemoProps }) {
  const { max, ...rest } = props;
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div>
        <p className="text-base font-semibold text-pui-foreground">What do you want to see more of?</p>
        <p className="mt-0.5 text-sm text-pui-muted-foreground">Pick a broad topic to see narrower ones.</p>
      </div>
      <InterestPicker key={`${rest.min}-${max}`} {...rest} max={max === "none" ? undefined : Number(max)} options={TOPICS} defaultValue={["design"]} label="Topics you follow" />
    </div>
  );
}

function OnboardingDemo() {
  const [picked, setPicked] = useState<string[]>([]);
  const ready = picked.length >= 3;
  return (
    <div className="flex w-full flex-col gap-5 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-sm">
      <div>
        <p className="text-xs font-medium text-pui-muted-foreground">Step 2 of 3</p>
        <h3 className="mt-1 text-lg font-semibold tracking-tight">What are you into?</h3>
        <p className="mt-1 text-sm text-pui-muted-foreground">Pick at least 3. We will use them to fill your home feed.</p>
      </div>
      <InterestPicker options={TOPICS.slice(0, 9)} value={picked} onValueChange={setPicked} min={3} size="sm" label="Interests" />
      <div className="flex items-center justify-between gap-3 border-t border-pui-border pt-4">
        <Button variant="ghost" tone="neutral" size="sm">
          Skip for now
        </Button>
        <Button size="sm" disabled={!ready}>
          Continue
        </Button>
      </div>
    </div>
  );
}

const NEWSLETTERS: InterestOption[] = [
  { id: "product", label: "Product updates" },
  { id: "tips", label: "Weekly tips" },
  { id: "events", label: "Events near me" },
  { id: "research", label: "Research notes" },
  { id: "jobs", label: "Job board" },
  { id: "offers", label: "Partner offers" },
  { id: "community", label: "Community digest" },
];
function LimitDemo() {
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-sm font-medium text-pui-foreground">Choose up to 3 newsletters</p>
      <InterestPicker options={NEWSLETTERS} defaultValue={["product", "tips"]} min={0} max={3} showProgress tone="info" size="sm" label="Newsletters" />
    </div>
  );
}

const DIETS: InterestOption[] = [
  { id: "veg", label: "Vegetarian", icon: "🥦", related: [{ id: "vegan2", label: "Vegan" }, { id: "pesc", label: "Pescatarian" }] },
  { id: "gf", label: "Gluten-free", icon: "🌾" },
  { id: "spicy", label: "Spicy food", icon: "🌶️", related: [{ id: "thai", label: "Thai" }, { id: "sichuan", label: "Sichuan" }, { id: "mex", label: "Mexican" }] },
  { id: "sweet", label: "Desserts", icon: "🍰" },
  { id: "protein", label: "High protein", icon: "💪" },
];
function RecipeDemo() {
  return (
    <div className="w-full">
      <InterestPicker options={DIETS} defaultValue={["spicy", "thai"]} min={2} size="lg" tone="success" label="Food preferences" labels={{ done: "Your feed is ready", remaining: "{count} more to tune your feed" }} />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none w-72">
      <InterestPicker options={TOPICS.slice(0, 6)} defaultValue={["design", "ui", "cooking"]} size="sm" showProgress={false} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ min, max, size, tone, showProgress }) =>
    toJsx<Record<string, unknown>>(
      "InterestPicker",
      { min, max: max === "none" ? undefined : Number(max), size, tone, showProgress },
      { min: 3, size: "md", tone: "primary", showProgress: true } as Record<string, unknown>,
    ).replace(
      " />",
      `\n  options={[\n    {\n      id: "design",\n      label: "Design",\n      icon: "🎨",\n      related: [{ id: "ui", label: "UI design" }, { id: "type", label: "Typography" }],\n    },\n    { id: "cooking", label: "Cooking", icon: "🍳" },\n  ]}\n  value={topics}\n  onValueChange={setTopics}\n/>`,
    ),
  propsTable: propDocs<InterestPickerProps>()([
    { name: "options", type: "InterestOption[]", required: true, description: "{ id, label, icon?, related? }. related topics appear next to their parent once it is picked." },
    { name: "value", type: "string[]", description: "Picked ids (controlled), in the order they were picked." },
    { name: "defaultValue", type: "string[]", default: "[]", description: "Initial picks (uncontrolled)." },
    { name: "onValueChange", type: "(ids: string[]) => void", description: "Picks changed." },
    { name: "min", type: "number", default: "3", description: "Picks needed before the goal line turns into a check. 0 hides the goal." },
    { name: "max", type: "number", default: "Infinity", description: "Most picks allowed. Extra presses shake the chip and explain the limit." },
    { name: "label", type: "string", default: '"Interests"', description: "Accessible name of the chip group." },
    { name: "showProgress", type: "boolean", default: "min > 0", description: "Show the goal line with its bar (and the count when max is set)." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Picked chips, suggestions and the goal bar." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Chip height: 32, 36 or 44 px." },
    { name: "labels", type: "Partial<InterestPickerLabels>", description: "remaining, done, limit, selected, relatedAdded; {count}, {max} and {label} are replaced." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Enter or leave the chips (one tab stop)" },
    { keys: "← / →", action: "Previous or next chip" },
    { keys: "↑ / ↓", action: "Nearest chip on the row above or below" },
    { keys: "Home / End", action: "First or last chip" },
    { keys: "Space / Enter", action: "Pick or unpick the focused chip" },
  ],
  a11y: [
    "A labelled group of toggle buttons (aria-pressed); the goal line is attached with aria-describedby.",
    'A polite status reports each change: "Design added. Pick 2 more. 4 related to Design added."',
    "At the limit, unpicked chips are aria-disabled but stay focusable, so the reason can be announced instead of a silent no-op.",
  ],
  reducedMotion: "Chips fade instead of springing and reflowing, related topics appear without scaling, and the limit shake is skipped.",
  examples: [
    { title: "Onboarding step", description: "Continue unlocks at three picks; broad topics open into narrower ones.", Demo: OnboardingDemo, wide: true },
    { title: "Pick up to three", description: "No minimum, a maximum of 3 and a running count.", Demo: LimitDemo },
    { title: "Recipe preferences", description: "Large chips with custom goal copy.", Demo: RecipeDemo },
  ],
};
export default item;
