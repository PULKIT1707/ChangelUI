import { Avatar, Poll, type PollOption, type PollProps } from "changelui";
import { useEffect, useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type Closes = "none" | "5 hours" | "2 days" | "ended";
type DemoProps = {
  question: string;
  results: NonNullable<PollProps["results"]>;
  tone: NonNullable<PollProps["tone"]>;
  closes: Closes;
  allowUndo: boolean;
};
const defaults: DemoProps = { question: "Which should we build next?", results: "after-vote", tone: "primary", closes: "2 days", allowUndo: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "question", label: "Question", maxLength: 80 },
  { type: "select", prop: "results", label: "Results", options: ["after-vote", "always"] },
  { type: "select", prop: "closes", label: "Closes", options: ["none", "5 hours", "2 days", "ended"] },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "success", "warning", "danger", "info", "neutral"] },
  { type: "boolean", prop: "allowUndo", label: "Undo" },
];

const ROADMAP: PollOption[] = [
  { id: "dark", label: "Dark mode for the mobile app", votes: 412 },
  { id: "offline", label: "Offline drafts", votes: 287 },
  { id: "export", label: "Export to PDF", votes: 163 },
  { id: "sso", label: "Single sign-on for teams", votes: 98 },
];
const OFFSET: Record<Closes, number | null> = { none: null, "5 hours": 5 * 3_600_000, "2 days": 2 * 86_400_000 + 4 * 3_600_000, ended: -60_000 };

function useCloses(closes: Closes) {
  const [base] = useState(() => Date.now());
  const offset = OFFSET[closes];
  return offset === null ? undefined : base + offset;
}

function Preview({ props }: { props: DemoProps }) {
  const { closes, ...rest } = props;
  const closesAt = useCloses(closes);
  return (
    <div className="w-full max-w-md">
      <Poll key={`${rest.results}-${closes}`} {...rest} options={ROADMAP} closesAt={closesAt} footer="Public" />
    </div>
  );
}

const LUNCH: PollOption[] = [
  { id: "tacos", label: "Tacos on 5th", icon: "🌮", votes: 4 },
  { id: "ramen", label: "Ramen bar", icon: "🍜", votes: 3 },
  { id: "salad", label: "Salad place", icon: "🥗", votes: 1 },
];
function ChatDemo() {
  const [base] = useState(() => Date.now());
  return (
    <div className="flex w-full flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-background p-4">
      <div className="flex items-start gap-2.5">
        <Avatar size="sm" name="Mia Ruiz" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="text-sm">
            <span className="font-semibold">Mia Ruiz</span> <span className="text-xs text-pui-muted-foreground">11:42</span>
          </p>
          <p className="text-sm text-pui-foreground">Team lunch Friday, where to? 🍽️</p>
          <Poll question="Lunch on Friday" options={LUNCH} closesAt={base + 3 * 3_600_000 + 20 * 60_000} footer="Anonymous" className="shadow-none" />
        </div>
      </div>
    </div>
  );
}

const LIVE_START: PollOption[] = [
  { id: "a", label: "Monthly releases", votes: 58 },
  { id: "b", label: "Weekly releases", votes: 71 },
  { id: "c", label: "Release when ready", votes: 44 },
];
function LiveDemo() {
  const [options, setOptions] = useState(LIVE_START);
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => {
    const timer = setInterval(() => {
      setOptions((prev) => {
        const pick = Math.random();
        const index = pick < 0.42 ? 1 : pick < 0.72 ? 0 : 2;
        return prev.map((o, i) => (i === index ? { ...o, votes: (o.votes ?? 0) + 1 + Math.floor(Math.random() * 3) } : o));
      });
    }, 1400);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center gap-2 text-xs font-medium text-pui-danger-text">
        <span aria-hidden="true" className="relative flex size-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-pui-danger opacity-60 motion-reduce:hidden" />
          <span className="relative size-2 rounded-full bg-pui-danger" />
        </span>
        Live during the all-hands
      </div>
      <Poll question="How often should we ship?" options={options} value={value} onValueChange={setValue} results="always" tone="info" />
    </div>
  );
}

const FINAL: PollOption[] = [
  { id: "berlin", label: "Berlin", icon: "🇩🇪", votes: 186 },
  { id: "lisbon", label: "Lisbon", icon: "🇵🇹", votes: 241 },
  { id: "kyoto", label: "Kyoto", icon: "🇯🇵", votes: 203 },
  { id: "austin", label: "Austin", icon: "🇺🇸", votes: 77 },
];
function FinalDemo() {
  return (
    <div className="w-full">
      <Poll question="Where should the 2027 offsite be?" options={FINAL} defaultValue="kyoto" closed tone="success" footer="Closed Oct 30" />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none w-64">
      <Poll question="Build next?" options={ROADMAP.slice(0, 3)} defaultValue="dark" allowUndo={false} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ question, results, tone, closes, allowUndo }) =>
    toJsx<Record<string, unknown>>(
      "Poll",
      { question, results, tone, allowUndo },
      { results: "after-vote", tone: "primary", allowUndo: true } as Record<string, unknown>,
    ).replace(
      " />",
      `\n  options={[\n    { id: "dark", label: "Dark mode for the mobile app", votes: 412 },\n    { id: "offline", label: "Offline drafts", votes: 287 },\n  ]}${closes === "none" ? "" : '\n  closesAt="2026-11-30T17:00:00Z"'}\n  value={vote}\n  onValueChange={setVote}\n/>`,
    ),
  propsTable: propDocs<PollProps>()([
    { name: "question", type: "ReactNode", required: true, description: "The question; it names the group." },
    { name: "options", type: "PollOption[]", required: true, description: "{ id, label, votes?, icon? }. votes are everyone else's; the viewer's vote is added on top." },
    { name: "value", type: "string | null", description: "The viewer's vote (controlled). null before voting." },
    { name: "defaultValue", type: "string | null", default: "null", description: "Initial vote (uncontrolled), e.g. for a returning voter." },
    { name: "onValueChange", type: "(id: string | null) => void", description: "Vote cast (an id) or undone (null)." },
    { name: "results", type: '"after-vote" | "always"', default: '"after-vote"', description: "Hide numbers until the viewer votes so they cannot sway the answer, or show live bars you can vote on." },
    { name: "allowUndo", type: "boolean", default: "true", description: "Show Undo vote while the poll is open." },
    { name: "closesAt", type: "string | number | Date", description: "Shows Ends in 2d 4h, then switches to Final results." },
    { name: "closed", type: "boolean", default: "false", description: "End voting now and mark the top answer." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Bars and the chosen answer." },
    { name: "locale", type: "string", default: '"en-US"', description: "Vote count format." },
    { name: "footer", type: "ReactNode", description: "Extra footer text such as Anonymous." },
    { name: "labels", type: "Partial<PollLabels>", description: "votes, vote, voteFor, yourVote, undo, closed, endsIn, top." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Move between answers, then Undo vote" },
    { keys: "Enter / Space", action: "Vote for the focused answer" },
  ],
  a11y: [
    'A group named by the question. Before voting each answer is a button read as "Vote for Offline drafts".',
    'After voting each row reads its label, percent and count ("Offline drafts, 30%, 288 votes"), with ", Your vote" on yours.',
    'A polite status confirms the vote and the leader ("Voted for Offline drafts. Dark mode for the mobile app leads with 43%.") and announces Undo.',
  ],
  reducedMotion: "Bars and percents appear at their final values without growing or counting, and there is no check pop or burst.",
  examples: [
    { title: "In a chat thread", description: "Emoji answers, a close time and an anonymous footer inside a message.", Demo: ChatDemo },
    { title: "Live results", description: 'results="always": votes stream in and bars glide; press a bar to vote.', Demo: LiveDemo },
    { title: "Final results", description: "A closed poll marks the top answer and keeps your vote checked.", Demo: FinalDemo },
  ],
};
export default item;
