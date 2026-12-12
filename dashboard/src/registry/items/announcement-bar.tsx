import { AnnouncementBar, Button, type Announcement, type AnnouncementBarProps } from "changelui";
import { useState, type ReactNode } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  variant: NonNullable<AnnouncementBarProps["variant"]>;
  tone: NonNullable<AnnouncementBarProps["tone"]>;
  interval: number;
  dismissible: boolean;
  countdown: boolean;
};
const defaults: DemoProps = { variant: "shine", tone: "primary", interval: 6000, dismissible: true, countdown: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["shine", "solid", "soft"] },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "neutral", "info", "success", "warning"] },
  { type: "number", prop: "interval", label: "Rotate every (ms)", min: 0, max: 12000, step: 1000 },
  { type: "boolean", prop: "dismissible", label: "Dismissible" },
  { type: "boolean", prop: "countdown", label: "Sale countdown" },
];
const MESSAGES: Announcement[] = [
  { id: "v2", badge: "New", content: "Workflows 2.0: branch, retry and schedule any step", href: "#changelog", linkLabel: "See what changed" },
  { id: "sale", content: "Annual plans are 30% off through Sunday", href: "#pricing", linkLabel: "Compare plans" },
  { id: "event", badge: "Live", content: "Join the product walkthrough on Thursday at 10:00", href: "#events", linkLabel: "Save a seat" },
];
function SiteFrame({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background text-pui-foreground shadow-pui-md">
      {children}
      <div className="flex h-14 items-center justify-between border-b border-pui-border px-5">
        <span className="text-sm font-semibold">Relay</span>
        <span className="hidden gap-5 text-sm text-pui-muted-foreground sm:flex">
          <span>Product</span>
          <span>Pricing</span>
          <span>Docs</span>
        </span>
        <span className="rounded-pui-full bg-pui-foreground px-3 py-1 text-xs font-medium text-pui-background">Sign in</span>
      </div>
      <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
        <p className="m-0 max-w-md text-2xl font-semibold tracking-tight">Automate the busywork between your tools</p>
        <p className="m-0 max-w-sm text-sm text-pui-muted-foreground">The bar keeps its 40px height while messages rotate, so this headline never jumps.</p>
        {note}
      </div>
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const { countdown, ...rest } = props;
  const [endsAt] = useState(() => Date.now() + (2 * 24 + 5) * 3_600_000 + 17 * 60_000);
  const [mount, setMount] = useState(0);
  const reset = () => {
    try {
      window.localStorage.removeItem("pui-demo-announcement");
    } catch {
      // storage unavailable
    }
    setMount((m) => m + 1);
  };
  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-3">
      <SiteFrame note={<Button size="sm" variant="outline" tone="neutral" onClick={reset}>Reset dismissal</Button>}>
        <AnnouncementBar key={mount} {...rest} messages={MESSAGES} storageKey="pui-demo-announcement" endsAt={countdown ? endsAt : undefined} />
      </SiteFrame>
    </div>
  );
}
function LaunchDemo() {
  const [endsAt] = useState(() => Date.now() + 47 * 60_000);
  return (
    <div className="w-full overflow-hidden rounded-pui-xl border border-pui-border">
      <AnnouncementBar
        variant="soft"
        tone="warning"
        storageKey="pui-demo-launch"
        dismissible={false}
        endsAt={endsAt}
        endsLabel="Early-bird pricing ends in"
        messages={[{ id: "early", badge: "Last call", content: "Early-bird tickets for Build Week close soon", href: "#tickets", linkLabel: "Get tickets" }]}
      />
      <div className="h-16 bg-pui-surface" />
    </div>
  );
}
function VersionDemo() {
  const [version, setVersion] = useState(1);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="w-full overflow-hidden rounded-pui-xl border border-pui-border">
        <AnnouncementBar
          variant="solid"
          tone="neutral"
          version={String(version)}
          storageKey="pui-demo-version"
          messages={[{ id: `r${version}`, badge: `v${version}.0`, content: version === 1 ? "Release 1.0 is here" : `Release ${version}.0 shipped with new reports`, href: "#notes", linkLabel: "Notes" }]}
        />
        <div className="h-12 bg-pui-surface" />
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-pui-muted-foreground">
        <span>Dismiss it, reload the page and it stays closed. Ship a new version and it returns.</span>
        <Button size="sm" variant="soft" tone="neutral" onClick={() => setVersion((v) => v + 1)}>
          Ship version {version + 1}
        </Button>
      </div>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none w-72 overflow-hidden rounded-pui-md">
      <AnnouncementBar storageKey="pui-mini-announcement" interval={0} variant="solid" messages={[{ id: "m", badge: "New", content: "Reports are here" }]} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ countdown, ...props }) =>
    toJsx<Record<string, unknown>>("AnnouncementBar", props, { variant: "shine", tone: "primary", interval: 6000, dismissible: true }).replace(
      "<AnnouncementBar",
      `<AnnouncementBar messages={messages} version="2026-10"${countdown ? ' endsAt="2026-11-01T08:00:00Z"' : ""}`,
    ),
  propsTable: propDocs<AnnouncementBarProps>()([
    { name: "messages", type: "Announcement[]", required: true, description: "{ id, content, badge?, href?, linkLabel? }. With href the whole message is the link; linkLabel shows on wide bars." },
    { name: "version", type: "string", default: '"1"', description: "Dismissal is remembered per version; bump it to show the bar again." },
    { name: "storageKey", type: "string", default: '"pui-announcement"', description: "localStorage key for the dismissed version." },
    { name: "dismissible", type: "boolean", default: "true", description: "Shows the close button." },
    { name: "open", type: "boolean", description: "Controlled visibility (skips the stored dismissal)." },
    { name: "defaultOpen", type: "boolean", default: "true", description: "Starting visibility." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Opened or closed." },
    { name: "onDismiss", type: "() => void", description: "The visitor closed it." },
    { name: "interval", type: "number", default: "6000", description: "ms per message; 0 turns rotation off." },
    { name: "endsAt", type: "string | number | Date", description: "Sale or launch deadline. Shows a countdown chip and closes the bar once it passes." },
    { name: "endsLabel", type: "string", default: '"Ends in"', description: "Screen reader text before the countdown." },
    { name: "variant", type: '"shine" | "solid" | "soft"', default: '"shine"', description: "shine adds a slow passing highlight to solid." },
    { name: "label", type: "string", default: '"Announcements"', description: "Accessible name of the region." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Bar color." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Pause, link, previous, next and dismiss buttons" },
    { keys: "Enter / Space", action: "Activate the focused button or link" },
  ],
  a11y: [
    "A labelled region; with several messages it is a carousel whose slides are named \"2 of 3\".",
    "Rotation stops while hovered or focused and in background tabs, and the pause button meets WCAG 2.2.2.",
    "Automatic rotation is silent; stepping with the arrows makes the message area a polite live region.",
  ],
  reducedMotion: "Messages do not rotate on their own (arrows still work), they swap with a fade, and the shine and progress line are off.",
  examples: [
    { title: "Launch countdown", description: "A single soft message with a deadline; it retires itself when the time passes.", Demo: LaunchDemo, wide: true },
    { title: "Remembered per version", description: "Closing stores the version; a new release shows the bar again.", Demo: VersionDemo, wide: true },
  ],
};
export default item;
