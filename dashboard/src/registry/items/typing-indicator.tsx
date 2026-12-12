import { Button, TypingIndicator, type TypingIndicatorProps, type TypingUser } from "changelui";
import { useEffect, useRef, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  variant: NonNullable<TypingIndicatorProps["variant"]>;
  people: number;
  maxAvatars: number;
  showAvatars: boolean;
};
const defaults: DemoProps = { variant: "bubble", people: 2, maxAvatars: 3, showAvatars: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["bubble", "inline"] },
  { type: "number", prop: "people", label: "People typing", min: 0, max: 6, step: 1 },
  { type: "number", prop: "maxAvatars", label: "Max avatars", min: 1, max: 5, step: 1 },
  { type: "boolean", prop: "showAvatars", label: "Avatars" },
];
const TEAM: TypingUser[] = [
  { id: "ana", name: "Ana Ruiz" },
  { id: "ben", name: "Ben Okafor" },
  { id: "chen", name: "Chen Wei" },
  { id: "dara", name: "Dara Holm" },
  { id: "eli", name: "Eli Novak" },
  { id: "fay", name: "Fay Lund" },
];
const firstNames = (users: TypingUser[]) => users.map((u) => ({ ...u, name: u.name.split(" ")[0] ?? u.name }));
function Bubble({ who, children }: { who: string; children: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-pui-muted-foreground">{who}</span>
      <p className="m-0 max-w-xs rounded-pui-xl rounded-bl-pui-sm border border-pui-border bg-pui-surface px-3 py-2 text-sm text-pui-surface-foreground">
        {children}
      </p>
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const users = firstNames(TEAM.slice(0, props.people));
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-background p-4">
      <Bubble who="Ana">Deploy is green on staging. Can someone sanity-check the billing page?</Bubble>
      <Bubble who="Ben">On it, opening it now.</Bubble>
      <TypingIndicator users={users} variant={props.variant} maxAvatars={props.maxAvatars} showAvatars={props.showAvatars} className="min-h-8" />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <TypingIndicator users={firstNames(TEAM.slice(0, 2))} />
    </div>
  );
}
/** Each "keystroke" stamps `at`; stop pressing and the person drops out after staleAfter. */
function LiveDemo() {
  const [typing, setTyping] = useState<TypingUser[]>([]);
  const stamp = (user: TypingUser) =>
    setTyping((prev) => [...prev.filter((u) => u.id !== user.id), { ...user, at: Date.now() }]);
  const robots = useRef(firstNames(TEAM.slice(2, 4)));
  useEffect(() => {
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      const bot = robots.current[i % 2];
      if (bot && i % 5 < 3) stamp(bot);
    }, 1400);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <TypingIndicator users={typing} staleAfter={2500} className="min-h-8" />
      <label className="flex flex-col gap-1 text-xs text-pui-muted-foreground">
        Type as Ana (you drop out 2.5 s after your last key)
        <input
          className="rounded-pui-md border border-pui-input bg-pui-background px-3 py-2 text-sm text-pui-foreground outline-hidden focus-visible:outline-2 focus-visible:outline-pui-ring"
          placeholder="Write a reply..."
          onKeyDown={() => stamp({ id: "ana", name: "Ana" })}
        />
      </label>
    </div>
  );
}
/** Inline variant in a composer footer, next to the send button. */
function ComposerDemo() {
  const [count, setCount] = useState(3);
  return (
    <div className="mx-auto w-full max-w-lg overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
      <div className="px-3 py-3 text-sm text-pui-muted-foreground">Reply to #launch-planning...</div>
      <div className="flex items-center justify-between gap-3 border-t border-pui-border px-3 py-2">
        <TypingIndicator users={firstNames(TEAM.slice(0, count))} variant="inline" className="min-w-0 flex-1" />
        <div className="flex gap-1.5">
          <Button size="sm" variant="ghost" tone="neutral" onClick={() => setCount((c) => (c >= 5 ? 0 : c + 1))}>
            {count >= 5 ? "Clear" : "+1 typer"}
          </Button>
          <Button size="sm">Send</Button>
        </div>
      </div>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `// Stamp at: Date.now() on each typing event from your socket.\n<TypingIndicator\n  users={typingUsers}${props.variant !== "bubble" ? `\n  variant="${props.variant}"` : ""}${props.maxAvatars !== 3 ? `\n  maxAvatars={${props.maxAvatars}}` : ""}${props.showAvatars ? "" : "\n  showAvatars={false}"}\n  staleAfter={8000}\n/>`,
  propsTable: propDocs<TypingIndicatorProps>()([
    { name: "users", type: "TypingUser[]", required: true, description: "{ id, name, src?, at? }. An empty list hides the indicator." },
    { name: "variant", type: '"bubble" | "inline"', default: '"bubble"', description: "Incoming-message bubble, or a compact row for a composer footer." },
    { name: "staleAfter", type: "number", default: "8000", description: "Drop a user whose `at` is older than this (ms). 0 turns expiry off." },
    { name: "maxAvatars", type: "number", default: "3", description: "Avatars before the rest fold into +N." },
    { name: "showAvatars", type: "boolean", default: "true", description: "Show the avatar stack." },
    { name: "formatLabel", type: "(names: string[]) => string", default: "formatTypingLabel", description: "Builds the sentence; swap it for other languages." },
  ]),
  a11y: [
    'The root is a polite role="status" live region that stays mounted, so "Ana is typing" is announced without moving focus and the region never re-registers.',
    "Avatars and dots are decorative (aria-hidden); the names are always written out.",
  ],
  reducedMotion: "Dots hold still at reduced opacity, and the indicator and avatars fade instead of sliding and popping.",
  examples: [
    { title: "Live with expiry", description: "Two teammates type on and off; type in the box to join, then stop and watch yourself drop out.", Demo: LiveDemo },
    { title: "Composer footer", description: "Inline variant beside the send button; past four names it summarizes as \"and N others\".", Demo: ComposerDemo },
  ],
};
export default item;
