import { Badge, Button, Countdown, type CountdownProps, type CountdownUnit } from "changelui";
import { useMemo, useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type UnitPreset = "d h m s" | "h m s" | "d h m" | "m s";
type DemoProps = {
  variant: NonNullable<CountdownProps["variant"]>;
  size: NonNullable<CountdownProps["size"]>;
  tone: NonNullable<CountdownProps["tone"]>;
  units: UnitPreset;
  hours: number;
  trim: boolean;
  urgent: boolean;
  roll: boolean;
};
const defaults: DemoProps = { variant: "tiles", size: "md", tone: "neutral", units: "d h m s", hours: 53, trim: false, urgent: false, roll: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["tiles", "plain", "inline"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "select", prop: "tone", label: "Tone", options: ["neutral", "primary", "success", "warning", "danger", "info"] },
  { type: "select", prop: "units", label: "Units", options: ["d h m s", "h m s", "d h m", "m s"] },
  { type: "number", prop: "hours", label: "Ends in (hours)", min: 0, max: 120, step: 1 },
  { type: "boolean", prop: "trim", label: "Trim zero units" },
  { type: "boolean", prop: "urgent", label: "Urgent in the last hour" },
  { type: "boolean", prop: "roll", label: "Rolling digits" },
];
const unitsOf = (preset: UnitPreset) => preset.split(" ") as CountdownUnit[];
function Preview({ props }: { props: DemoProps }) {
  const { units, hours, urgent, ...rest } = props;
  const [base] = useState(() => Date.now());
  const to = base + hours * 3_600_000 + 17 * 60_000 + 9_000;
  const list = useMemo(() => unitsOf(units), [units]);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5 rounded-pui-xl border border-pui-border bg-pui-surface px-6 py-8 text-center shadow-pui-md">
      <div className="flex flex-col items-center gap-2">
        <Badge tone="danger" variant="soft">
          Black Friday
        </Badge>
        <p className="m-0 text-2xl font-semibold tracking-tight text-pui-foreground">Annual plans are 40% off</p>
        <p className="m-0 text-sm text-pui-muted-foreground">The offer ends at the same moment for everyone, wherever they are.</p>
      </div>
      <Countdown {...rest} to={to} units={list} urgentBelow={urgent ? 3_600_000 : 0} label="Offer ends in">
        <span className="text-sm font-medium text-pui-muted-foreground">The offer has ended.</span>
      </Countdown>
      <Button>Claim 40% off</Button>
    </div>
  );
}
function LaunchDemo() {
  const [base, setBase] = useState(() => Date.now());
  return (
    <div className="flex w-full flex-col items-center gap-4 overflow-hidden rounded-pui-xl border border-pui-border bg-linear-to-b from-pui-primary/8 to-pui-surface px-6 py-10 text-center">
      <span className="text-xs font-semibold tracking-[0.18em] text-pui-primary-text uppercase">Launching in</span>
      <Countdown
        key={base}
        to={base + 12_000}
        variant="plain"
        size="lg"
        units={["h", "m", "s"]}
        tone="primary"
        label="Launch in"
        endedLabel="We are live"
      >
        <div className="flex flex-col items-center gap-3">
          <span className="text-4xl font-semibold tracking-tight text-pui-foreground">We are live</span>
          <Button>Open the app</Button>
        </div>
      </Countdown>
      <Button size="sm" variant="ghost" tone="neutral" onClick={() => setBase(Date.now())}>
        Restart the 12 second launch
      </Button>
    </div>
  );
}
function FlashSaleDemo() {
  const [base] = useState(() => Date.now());
  return (
    <div className="flex w-full max-w-sm items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4 shadow-pui-sm">
      <div className="grid size-20 shrink-0 place-items-center rounded-pui-lg bg-linear-to-br from-pui-warning/30 to-pui-danger/25 text-3xl" aria-hidden="true">
        🎧
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="text-sm font-semibold text-pui-foreground">Studio headphones</span>
        <span className="text-sm text-pui-foreground">
          <strong>$129</strong> <s className="text-pui-muted-foreground">$199</s>
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-pui-muted-foreground">
          Deal ends in
          <Countdown to={base + 9 * 60_000 + 30_000} variant="inline" size="sm" units={["m", "s"]} urgentBelow={10 * 60_000} tone="warning" label="Deal ends in" />
        </span>
      </div>
    </div>
  );
}
const ZONES = [
  { zone: "UTC", name: "UTC" },
  { zone: "America/Los_Angeles", name: "Los Angeles" },
  { zone: "Europe/Berlin", name: "Berlin" },
  { zone: "Asia/Tokyo", name: "Tokyo" },
];
function ZonesDemo() {
  const [deadline] = useState(() => Math.ceil((Date.now() + 2 * 86_400_000) / 3_600_000) * 3_600_000);
  return (
    <div className="flex w-full flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <Countdown to={deadline} size="sm" tone="info" label="Webinar starts in" />
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 text-xs">
        {ZONES.map((z) => (
          <li key={z.zone} className="flex flex-col rounded-pui-md bg-pui-muted px-3 py-2">
            <span className="text-pui-muted-foreground">{z.name}</span>
            <span className="font-medium text-pui-foreground tabular-nums">
              {new Intl.DateTimeFormat("en-US", { timeZone: z.zone, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).format(deadline)}
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 text-xs text-pui-muted-foreground">One ISO instant, so every city counts to the same moment.</p>
    </div>
  );
}
function Mini() {
  const [to] = useState(() => Date.now() + 2 * 86_400_000 + 5 * 3_600_000);
  return (
    <div aria-hidden="true" inert className="pointer-events-none">
      <Countdown to={to} size="sm" roll={false} announce="off" />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ variant, size, tone, units, trim, urgent, roll }) =>
    toJsx<Record<string, unknown>>(
      "Countdown",
      { variant, size, tone, units: units === "d h m s" ? undefined : unitsOf(units), trim, urgentBelow: urgent ? 3_600_000 : undefined, roll },
      { variant: "tiles", size: "md", tone: "neutral", trim: false, roll: true },
      "<p>The offer has ended.</p>",
    ).replace("<Countdown", '<Countdown to="2026-11-27T08:00:00Z" label="Offer ends in"'),
  propsTable: propDocs<CountdownProps>()([
    { name: "to", type: "string | number | Date", required: true, description: "Deadline as an ISO instant with an offset, epoch ms or a Date: the same moment for every visitor." },
    { name: "units", type: '("d" | "h" | "m" | "s")[]', default: '["d", "h", "m", "s"]', description: "Units to show; the largest absorbs the rest, so [\"h\", \"m\", \"s\"] can read 53 hours." },
    { name: "variant", type: '"tiles" | "plain" | "inline"', default: '"tiles"', description: "Tiles with labels, large digits with blinking colons, or a compact inline run." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Digit and tile size." },
    { name: "tone", type: "Tone", default: '"neutral"', description: "Digit and tile color." },
    { name: "labels", type: "Partial<Record<Unit, string>>", default: "Days, Hours, Minutes, Seconds", description: "Visible labels for tiles and plain." },
    { name: "shortLabels", type: "Partial<Record<Unit, string>>", default: "d, h, m, s", description: "Suffixes for the inline variant." },
    { name: "label", type: "string", default: '"Time left"', description: "Accessible name of the timer and prefix of its announcements." },
    { name: "trim", type: "boolean", default: "false", description: "Hide leading units that reached zero. Off by default so the width never changes." },
    { name: "urgentBelow", type: "number", default: "0", description: "ms left below which the tone switches to urgentTone and the last unit pulses." },
    { name: "urgentTone", type: "Tone", default: '"danger"', description: "Tone in the urgent window." },
    { name: "announce", type: '"milestones" | "minute" | "off"', default: '"milestones"', description: "Polite updates at 1 day, 1 hour, 10 minutes and 1 minute left, every minute, or never." },
    { name: "endedLabel", type: "string", default: '"Time is up"', description: "Spoken when the deadline passes." },
    { name: "formatSpoken", type: "(parts, units) => string", description: "Spoken remaining time, for other languages. Default English." },
    { name: "roll", type: "boolean", default: "true", description: "Odometer digits; false swaps plain text." },
    { name: "onComplete", type: "() => void", description: "Called once when the deadline passes (right after mount if it already has)." },
    { name: "children", type: "ReactNode", description: "End slot shown in place of the digits once the time is up." },
  ]),
  a11y: [
    'role="timer" named by label; the full remaining time ("2 days, 5 hours, 17 minutes") is readable on demand while the ticking digits are hidden from screen readers.',
    "A polite status speaks only at milestones (1 day, 1 hour, 10 minutes, 1 minute) and at the end, never every second.",
    "The server renders placeholders of the same width, so no clock value is baked into HTML and hydration never mismatches.",
  ],
  reducedMotion: "Digits change in place without rolling, colons stop blinking, the urgent pulse is off and the end slot fades in.",
  examples: [
    { title: "Launch with an end state", description: "Plain digits that hand over to a live call to action when the time is up.", Demo: LaunchDemo, wide: true },
    { title: "Flash sale", description: "Inline minutes and seconds that turn urgent in the last ten minutes.", Demo: FlashSaleDemo },
    { title: "Same moment everywhere", description: "One instant shown in four time zones; the countdown is identical in each.", Demo: ZonesDemo },
  ],
};
export default item;
