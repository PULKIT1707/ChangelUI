import { HeroVideoDialog, type HeroVideoDialogProps } from "changelui";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  title: string;
  caption: string;
  playStyle: NonNullable<HeroVideoDialogProps["playStyle"]>;
  poster: boolean;
};

const defaults: DemoProps = { title: "See Ledger close a month in 90 seconds", caption: "Product tour · 1:32", playStyle: "solid", poster: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "title", label: "Title", maxLength: 60 },
  { type: "text", prop: "caption", label: "Caption", maxLength: 40 },
  { type: "select", prop: "playStyle", label: "Play button", options: ["solid", "glass"] },
  { type: "boolean", prop: "poster", label: "Poster image" },
];

/** A stand-in player page so the demo needs no network: swap it for your video file or embed URL. */
function demoPlayer(label: string) {
  const html = `<!doctype html><html><body style="margin:0;height:100vh;display:grid;place-items:center;font:600 16px system-ui;color:#fff;background:linear-gradient(120deg,#4338ca,#7c3aed,#db2777);background-size:300% 300%;animation:m 6s ease infinite"><style>@keyframes m{50%{background-position:100% 50%}}@media (prefers-reduced-motion:reduce){body{animation:none}}</style><p>${label}</p></body></html>`;
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-2xl">
      <HeroVideoDialog
        src={demoPlayer("Your video plays here")}
        kind="iframe"
        title={props.title}
        caption={props.caption || undefined}
        playStyle={props.playStyle}
        poster={props.poster ? landscape(SCENES[3]!, 2, 1280, 720) : undefined}
      />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative aspect-video w-64 overflow-hidden rounded-pui-xl border border-pui-border shadow-pui-md">
      <img src={landscape(SCENES[0]!, 4, 640, 360)} alt="" className="absolute inset-0 size-full object-cover" />
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid size-12 place-items-center rounded-full bg-pui-primary text-pui-primary-foreground shadow-pui-xl ring-8 ring-pui-background/30">
          <svg viewBox="0 0 24 24" className="ms-0.5 size-5" fill="currentColor">
            <path d="M8 5.6v12.8a1 1 0 0 0 1.52.85l10.2-6.4a1 1 0 0 0 0-1.7L9.52 4.75A1 1 0 0 0 8 5.6Z" />
          </svg>
        </span>
      </span>
    </div>
  );
}

/** A landing hero: headline on the left, the video card on the right with a glass play button. */
function HeroDemo() {
  return (
    <div className="mx-auto grid w-full max-w-4xl items-center gap-8 md:grid-cols-[1fr_1.2fr]">
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold tracking-wide text-pui-primary-text uppercase">New in 4.0</p>
        <h3 className="text-2xl font-semibold text-pui-foreground">Reconcile every account before lunch</h3>
        <p className="text-sm text-pui-muted-foreground">
          The video only loads when someone presses play, so the hero stays fast for everyone who just scrolls on.
        </p>
      </div>
      <HeroVideoDialog
        src={demoPlayer("Keynote replay")}
        kind="iframe"
        title="Keynote replay"
        caption="Launch week · 12:08"
        playStyle="glass"
        poster={landscape(SCENES[4]!, 9, 1280, 720)}
      />
    </div>
  );
}

/** Vertical shorts and reels: a 9:16 card with no poster, using the theme gradient. */
function ShortsDemo() {
  return (
    <div className="mx-auto grid w-full max-w-xl grid-cols-3 gap-3">
      {["Set up in 30s", "Invite your team", "Your first report"].map((title, i) => (
        <HeroVideoDialog
          key={title}
          src={demoPlayer(title)}
          kind="iframe"
          title={title}
          caption={`0:${String(18 + i * 7)}`}
          aspectRatio={9 / 16}
          playStyle={i === 1 ? "glass" : "solid"}
        />
      ))}
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<HeroVideoDialog\n  src="https://www.youtube-nocookie.com/embed/VIDEO_ID?autoplay=1" // or "/media/tour.mp4"\n  title="${props.title}"${props.caption ? `\n  caption="${props.caption}"` : ""}${props.poster ? `\n  poster="/media/tour-poster.jpg"` : ""}${props.playStyle !== "solid" ? `\n  playStyle="${props.playStyle}"` : ""}\n/>`,
  propsTable: propDocs<HeroVideoDialogProps>()([
    { name: "src", type: "string", description: "Video file or embed URL. Mounted only while the dialog is open." },
    { name: "title", type: "string", description: "Shown on the thumbnail and names the dialog and the iframe." },
    { name: "poster", type: "string", description: "Thumbnail image. Without one, a theme gradient stands in." },
    { name: "posterAlt", type: "string", default: '""', description: "Alt text for the poster; decorative by default." },
    { name: "caption", type: "ReactNode", description: "Line under the title, e.g. a duration." },
    { name: "captions", type: "string", description: "WebVTT captions URL for the native player." },
    { name: "captionsLang", type: "string", default: '"en"', description: "Language of captions." },
    { name: "kind", type: '"auto" | "video" | "iframe"', default: '"auto"', description: "Native player or embed. auto decides from the file extension." },
    { name: "aspectRatio", type: "number", default: "16 / 9", description: "Ratio of the thumbnail and the player." },
    { name: "playStyle", type: '"solid" | "glass"', default: '"solid"', description: "Solid primary disc or a frosted glass disc." },
    { name: "playLabel", type: "string", default: '"Play video: {title}"', description: "Accessible name of the thumbnail button." },
    { name: "closeLabel", type: "string", default: '"Close video"', description: "Accessible name of the close button." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial open state when uncontrolled." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the dialog opens or closes." },
  ]),
  a11y: [
    'The thumbnail is one button named "Play video: {title}" with aria-haspopup="dialog" and aria-expanded.',
    "The player opens in a modal dialog named by the title: focus moves in and is trapped, Escape or the backdrop closes it, and focus returns to the thumbnail.",
    "The close button has its own label and a visible focus ring.",
  ],
  reducedMotion: "The thumbnail does not morph into the player and the pulse rings and hover zoom are off; the dialog fades in instead.",
  examples: [
    { title: "Landing hero", description: "Headline beside the video card, with a glass play button.", Demo: HeroDemo },
    { title: "Shorts row", description: "Vertical 9:16 cards with the gradient fallback poster.", Demo: ShortsDemo },
  ],
};

export default item;
