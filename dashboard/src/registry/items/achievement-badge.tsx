import { AchievementBadge, Avatar, Badge, Button, Progress, type AchievementBadgeProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  tier: NonNullable<AchievementBadgeProps["tier"]>;
  size: NonNullable<AchievementBadgeProps["size"]>;
  goal: number;
  secret: boolean;
  celebrate: boolean;
  tone: NonNullable<AchievementBadgeProps["tone"]>;
};
const defaults: DemoProps = { tier: "gold", size: "lg", goal: 5, secret: false, celebrate: true, tone: "primary" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "tier", label: "Tier", options: ["bronze", "silver", "gold", "platinum"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "number", prop: "goal", label: "Goal", min: 1, max: 10, step: 1 },
  { type: "boolean", prop: "secret", label: "Secret until earned" },
  { type: "boolean", prop: "celebrate", label: "Celebrate" },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "success", "warning", "danger", "info", "neutral"] },
];

/** Small engraved glyphs drawn for the demos (24 x 24, filled). */
function Glyph({ name, size }: { name: keyof typeof GLYPHS; size: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ width: size, height: size }}>
      {GLYPHS[name]}
    </svg>
  );
}
const GLYPHS = {
  moon: <path d="M15.5 3.2a8.8 8.8 0 1 0 5.3 13.6A7.4 7.4 0 0 1 15.5 3.2z" />,
  flame: <path d="M12.6 2.4c.4 3-1.5 4.7-3 6.4C8 10.6 6.8 12.3 6.8 14.8A5.2 5.2 0 0 0 12 20a5.4 5.4 0 0 0 5.2-5.6c0-2-1-3.6-2-4.6.1 1.6-.5 2.7-1.6 3.2.6-3.8-.3-7.6-1-10.6z" />,
  book: (
    <>
      <path d="M3.5 5.5c0-.8.7-1.5 1.5-1.5h4.6c.8 0 1.4.6 1.4 1.4V19.6a2.4 2.4 0 0 0-1.9-.9H5c-.8 0-1.5-.7-1.5-1.5z" />
      <path d="M20.5 5.5c0-.8-.7-1.5-1.5-1.5h-4.6c-.8 0-1.4.6-1.4 1.4V19.6a2.4 2.4 0 0 1 1.9-.9H19c.8 0 1.5-.7 1.5-1.5z" />
    </>
  ),
  bolt: <path d="M13.4 2 5 13.4h5.6L9.8 22l8.6-11.6h-5.7z" />,
  mountain: <path d="m2.5 19.5 6.6-11 3.3 5.3 2-3 7.1 8.7z" />,
  globe: (
    <path
      fillRule="evenodd"
      d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm-1.4 2.3A7.3 7.3 0 0 0 4.8 11h3.3c.1-2.3.9-4.4 2.5-6.2zm2.8 0A10 10 0 0 1 15.9 11h3.3a7.3 7.3 0 0 0-5.8-6.2zM10.3 11h3.4A8 8 0 0 0 12 6.4 8 8 0 0 0 10.3 11zm-5.5 2a7.3 7.3 0 0 0 5.8 6.2A10 10 0 0 1 8.1 13zm5.5 0a8 8 0 0 0 1.7 4.6 8 8 0 0 0 1.7-4.6zm5.6 0a10 10 0 0 1-2.5 6.2 7.3 7.3 0 0 0 5.8-6.2z"
    />
  ),
  heart: <path d="M12 20.3s-8-4.7-8-10.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.9c0 5.7-8 10.4-8 10.4z" />,
  trophy: <path d="M7 3.5h10v2h3v2.3a4.2 4.2 0 0 1-4.1 4.2A5 5 0 0 1 13 14.9V17h3v2.5H8V17h3v-2.1A5 5 0 0 1 8.1 12 4.2 4.2 0 0 1 4 7.8V5.5h3zm0 4v2.3A2 2 0 0 1 6 8V7.5zm10 0h1V8a2 2 0 0 1-1 1.8z" />,
} as const;

const GLYPH_SIZE = { sm: 20, md: 32, lg: 44 } as const;

function Preview({ props }: { props: DemoProps }) {
  const { goal, size, ...rest } = props;
  const [done, setDone] = useState(2);
  const unlocked = done >= goal;
  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <AchievementBadge
        {...rest}
        size={size}
        title="Night owl"
        description={`Finish ${goal} lesson${goal === 1 ? "" : "s"} after 10 pm`}
        icon={<Glyph name="moon" size={GLYPH_SIZE[size]} />}
        value={done}
        goal={goal}
        progressLabel={`${Math.min(done, goal)} of ${goal} lessons`}
        unlocked={unlocked}
        rarity="Earned by 6% of learners"
        earnedAt="2026-11-12"
      />
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" onClick={() => setDone((n) => n + 1)} disabled={unlocked}>
          Log a late lesson
        </Button>
        <Button size="sm" variant="outline" tone="neutral" onClick={() => setDone(0)}>
          Reset
        </Button>
      </div>
    </div>
  );
}

interface Case {
  title: string;
  description: string;
  glyph: keyof typeof GLYPHS;
  tier: AchievementBadgeProps["tier"];
  unlocked?: boolean;
  value?: number;
  goal?: number;
  progressLabel?: string;
  rarity?: string;
  earnedAt?: string;
  secret?: boolean;
}
const CASE: Case[] = [
  { title: "First steps", description: "Complete your first lesson", glyph: "book", tier: "bronze", unlocked: true, rarity: "Earned by 92% of learners", earnedAt: "2026-09-02" },
  { title: "On fire", description: "Keep a 30-day streak", glyph: "flame", tier: "gold", unlocked: true, rarity: "Earned by 9% of learners", earnedAt: "2026-10-18" },
  { title: "Globetrotter", description: "Practice in 3 languages", glyph: "globe", tier: "silver", unlocked: true, rarity: "Earned by 21% of learners", earnedAt: "2026-10-30" },
  { title: "Lightning round", description: "Score 100% in under 2 minutes", glyph: "bolt", tier: "platinum", unlocked: true, rarity: "Earned by 1% of learners", earnedAt: "2026-11-09" },
  { title: "Summit", description: "Finish the advanced course", glyph: "mountain", tier: "gold", value: 14, goal: 20, progressLabel: "14 of 20 units" },
  { title: "Good neighbor", description: "Answer 10 questions in the forum", glyph: "heart", tier: "silver", value: 3, goal: 10, progressLabel: "3 of 10 answers" },
  { title: "Champion", description: "Win a weekly league", glyph: "trophy", tier: "platinum", value: 0, goal: 1, progressLabel: "Not started" },
  { title: "Moonlighter", description: "", glyph: "moon", tier: "gold", secret: true },
];

function TrophyCaseDemo() {
  const earned = CASE.filter((c) => c.unlocked).length;
  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-base font-semibold text-pui-foreground">Achievements</p>
          <p className="text-sm text-pui-muted-foreground">
            {earned} of {CASE.length} earned
          </p>
        </div>
        <Progress value={(earned / CASE.length) * 100} className="w-40" label="Achievements earned" />
      </div>
      <div className="grid grid-cols-2 justify-items-center gap-x-4 gap-y-8 sm:grid-cols-4">
        {CASE.map((c) => (
          <AchievementBadge
            key={c.title}
            size="md"
            title={c.title}
            description={c.description || undefined}
            icon={<Glyph name={c.glyph} size={GLYPH_SIZE.md} />}
            tier={c.tier}
            unlocked={c.unlocked}
            value={c.value}
            goal={c.goal}
            progressLabel={c.progressLabel}
            rarity={c.rarity}
            earnedAt={c.earnedAt}
            secret={c.secret}
          />
        ))}
      </div>
    </div>
  );
}

function LessonCompleteDemo() {
  const [finished, setFinished] = useState(false);
  return (
    <div className="flex w-full flex-col items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-6 text-center text-pui-surface-foreground shadow-pui-sm">
      <div className="flex w-full flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs font-medium text-pui-muted-foreground">
          <span>Unit 4 · Past tense</span>
          <span className="tabular-nums">{finished ? "12 / 12" : "11 / 12"}</span>
        </div>
        <Progress value={finished ? 100 : 92} tone="success" label="Lesson progress" />
      </div>
      <AchievementBadge
        size="md"
        tier="silver"
        tone="success"
        title="Time traveler"
        description="Master the past tense"
        icon={<Glyph name="book" size={GLYPH_SIZE.md} />}
        value={finished ? 12 : 11}
        goal={12}
        progressLabel="11 of 12 exercises"
        unlocked={finished}
        rarity="+40 XP · Earned by 34% of learners"
      />
      {finished ? (
        <Button size="sm" variant="outline" tone="neutral" onClick={() => setFinished(false)}>
          Replay
        </Button>
      ) : (
        <Button size="sm" tone="success" onClick={() => setFinished(true)}>
          Check answer
        </Button>
      )}
    </div>
  );
}

function ProfileDemo() {
  const row: { title: string; glyph: keyof typeof GLYPHS; tier: AchievementBadgeProps["tier"] }[] = [
    { title: "On fire", glyph: "flame", tier: "gold" },
    { title: "Lightning round", glyph: "bolt", tier: "platinum" },
    { title: "Globetrotter", glyph: "globe", tier: "silver" },
    { title: "First steps", glyph: "book", tier: "bronze" },
  ];
  return (
    <div className="flex w-full flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-sm">
      <div className="flex items-center gap-3">
        <Avatar size="lg" name="Hana Sato" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Hana Sato</p>
          <p className="text-sm text-pui-muted-foreground">Learning Spanish · 41-day streak</p>
        </div>
        <Badge variant="soft" tone="warning">
          Gold league
        </Badge>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {row.map((b) => (
          <AchievementBadge key={b.title} size="sm" className="w-full" unlocked title={b.title} tier={b.tier} icon={<Glyph name={b.glyph} size={GLYPH_SIZE.sm} />} />
        ))}
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none flex items-start gap-3">
      <AchievementBadge size="md" unlocked tier="gold" title="On fire" icon={<Glyph name="flame" size={GLYPH_SIZE.md} />} />
      <AchievementBadge size="md" tier="silver" title="Summit" value={3} goal={5} icon={<Glyph name="mountain" size={GLYPH_SIZE.md} />} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ tier, size, goal, secret, celebrate, tone }) =>
    [
      "<AchievementBadge",
      '  title="Night owl"',
      `  description="Finish ${goal} lessons after 10 pm"`,
      "  icon={<MoonIcon />}",
      tier !== "gold" ? `  tier="${tier}"` : null,
      size !== "md" ? `  size="${size}"` : null,
      tone !== "primary" ? `  tone="${tone}"` : null,
      secret ? "  secret" : null,
      celebrate ? null : "  celebrate={false}",
      "  value={lateLessons}",
      `  goal={${goal}}`,
      `  unlocked={lateLessons >= ${goal}}`,
      '  rarity="Earned by 6% of learners"',
      "  earnedAt={earnedAt}",
      "/>",
    ]
      .filter((line) => line !== null)
      .join("\n"),
  propsTable: propDocs<AchievementBadgeProps>()([
    { name: "title", type: "string", required: true, description: "Badge name; also names the group." },
    { name: "description", type: "ReactNode", description: "How to earn it, or what it was for." },
    { name: "icon", type: "ReactNode", description: "Glyph engraved on the medal (it inherits the engraved color). Default a star." },
    { name: "tier", type: '"bronze" | "silver" | "gold" | "platinum"', default: '"gold"', description: "Metal, mixed from theme tokens." },
    { name: "unlocked", type: "boolean", default: "false", description: "Turning it on while mounted plays the unlock moment and announces it." },
    { name: "value", type: "number", description: "Progress toward goal while locked, drawn as a ring." },
    { name: "goal", type: "number", description: "Target for value." },
    { name: "progressLabel", type: "ReactNode", description: 'Text under a locked badge. Default "value / goal".' },
    { name: "rarity", type: "ReactNode", description: 'Unlocked line, "Earned by 4% of learners".' },
    { name: "earnedAt", type: "string | number | Date", description: 'Shown as "Earned Nov 12, 2026" when unlocked.' },
    { name: "secret", type: "boolean", default: "false", description: "Hide title, description and glyph until unlocked." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "56, 88 or 120 px medal; sm drops the tier ribbon." },
    { name: "celebrate", type: "boolean", default: "true", description: "Flip, pop, stars and a shine sweep on unlock." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Progress ring and rarity color." },
    { name: "locale", type: "string", default: '"en-US"', description: "Earned date format." },
    { name: "labels", type: "Partial<AchievementBadgeLabels>", description: "locked, unlocked, secretTitle, secretDescription, earned, achievement, unlockedAnnouncement, tiers." },
  ]),
  a11y: [
    'A group named like "Night owl. Gold achievement, locked."; the medal art is hidden from screen readers.',
    'Progress is a progressbar with the goal as its max and the progress label as its value text ("2 of 5 lessons").',
    'Unlocking while mounted is announced politely ("Achievement unlocked: Night owl"); a badge that renders unlocked is not announced.',
  ],
  reducedMotion: "No flip, pop, stars, tilt or shine; the medal fades from grey to color and the progress ring is drawn at its value.",
  examples: [
    { title: "Trophy case", description: "Earned badges with rarity and date, locked ones with progress, and a secret one.", Demo: TrophyCaseDemo, wide: true },
    { title: "Unlock in the flow", description: "The last exercise of a unit unlocks the badge in place.", Demo: LessonCompleteDemo },
    { title: "Profile shelf", description: "Small badges in a profile header.", Demo: ProfileDemo },
  ],
};
export default item;
