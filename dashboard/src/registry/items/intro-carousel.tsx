import { IntroCarousel, type IntroCarouselProps, type IntroSlide } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  hideSkip: boolean;
  finishLabel: string;
  slideCount: number;
};

const defaults: DemoProps = { hideSkip: false, finishLabel: "Get started", slideCount: 3 };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "slideCount", label: "Slides", min: 2, max: 4, step: 1 },
  { type: "boolean", prop: "hideSkip", label: "Hide Skip" },
  { type: "text", prop: "finishLabel", label: "Finish label", maxLength: 24 },
];

function Art({ variant }: { variant: number }) {
  const shapes = [
    <g key="a">
      <rect x="30" y="34" width="70" height="52" rx="8" className="fill-pui-surface stroke-pui-border" />
      <rect x="40" y="46" width="34" height="6" rx="3" className="fill-pui-primary" />
      <rect x="40" y="58" width="50" height="5" rx="2.5" className="fill-pui-muted-foreground/30" />
      <rect x="40" y="68" width="42" height="5" rx="2.5" className="fill-pui-muted-foreground/30" />
      <circle cx="122" cy="44" r="16" className="fill-pui-primary/20" />
      <path d="m115 44 5 5 9-10" className="stroke-pui-primary" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>,
    <g key="b">
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={32 + i * 22} y={86 - [24, 40, 30, 52, 44][i]!} width="14" height={[24, 40, 30, 52, 44][i]} rx="4" className={i === 3 ? "fill-pui-primary" : "fill-pui-primary/30"} />
      ))}
      <path d="M30 90h120" className="stroke-pui-border" strokeWidth="2" />
    </g>,
    <g key="c">
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={60 + i * 30} cy="60" r="16" className={i === 1 ? "fill-pui-primary" : "fill-pui-primary/25"} />
      ))}
      <path d="M76 60h14M106 60h14" className="stroke-pui-primary" strokeWidth="3" strokeLinecap="round" />
    </g>,
    <g key="d">
      <path d="M90 26c18 0 30 14 30 30 0 22-30 40-30 40S60 78 60 56c0-16 12-30 30-30Z" className="fill-pui-primary/25 stroke-pui-primary" strokeWidth="2" />
      <circle cx="90" cy="56" r="9" className="fill-pui-primary" />
    </g>,
  ];
  return (
    <svg viewBox="0 0 180 120" aria-hidden="true" className="h-36 w-auto">
      {shapes[variant % shapes.length]}
    </svg>
  );
}

const allSlides: IntroSlide[] = [
  { id: "plan", title: "Plan the week in one place", description: "Drag tasks onto days and see what fits before Monday starts.", media: <Art variant={0} /> },
  { id: "track", title: "See progress without asking", description: "Charts update as work moves, so standups stay short.", media: <Art variant={1} /> },
  { id: "team", title: "Bring your team along", description: "Invite people now or later; everything you made stays put.", media: <Art variant={2} /> },
  { id: "where", title: "Work from anywhere", description: "Phone, tablet or laptop, your board follows you.", media: <Art variant={3} /> },
];

function Preview({ props }: { props: DemoProps }) {
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 text-sm text-pui-foreground">
        <p>Welcome aboard. The tour is finished.</p>
        <button type="button" onClick={() => setDone(false)} className="h-8 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-3 text-xs hover:bg-pui-muted">
          Replay tour
        </button>
      </div>
    );
  }
  return <IntroCarousel key={props.slideCount} slides={allSlides.slice(0, props.slideCount)} hideSkip={props.hideSkip} finishLabel={props.finishLabel} onFinish={() => setDone(true)} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none origin-top scale-75">
      <IntroCarousel slides={allSlides.slice(0, 3)} defaultIndex={1} />
    </div>
  );
}

function TextOnly() {
  return (
    <IntroCarousel
      label="What's new"
      finishLabel="Got it"
      slides={[
        { title: "Dark mode is here", description: "It follows your system setting, or pick one in Settings." },
        { title: "Faster search", description: "Results show as you type, even offline." },
      ]}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<IntroCarousel\n  slides={[\n    { title: "Plan the week in one place", description: "…", media: <PlanArt /> },\n    { title: "See progress without asking", description: "…", media: <ChartArt /> },\n  ]}${p.hideSkip ? "\n  hideSkip" : ""}${p.finishLabel !== "Get started" ? `\n  finishLabel="${p.finishLabel}"` : ""}\n  onFinish={() => markOnboarded()}\n/>`,
  propsTable: propDocs<IntroCarouselProps>()([
    { name: "slides", type: "{ id?, title, description?, media? }[]", required: true, description: "One per step." },
    { name: "index", type: "number", description: "Controlled slide." },
    { name: "defaultIndex", type: "number", default: "0", description: "Uncontrolled start." },
    { name: "onIndexChange", type: "(index) => void", description: "Slide changed." },
    { name: "onFinish", type: "() => void", description: "Final button." },
    { name: "onSkip", type: "() => void", description: "Skip; without it Skip jumps to the last slide." },
    { name: "hideSkip", type: "boolean", default: "false", description: "No Skip link." },
    { name: "label", type: "string", default: '"Welcome tour"', description: "Carousel name." },
    { name: "nextLabel", type: "string", default: '"Next"', description: "Next button text." },
    { name: "backLabel", type: "string", default: '"Back"', description: "Back button text." },
    { name: "skipLabel", type: "string", default: '"Skip"', description: "Skip link text." },
    { name: "finishLabel", type: "string", default: '"Get started"', description: "Last slide's button." },
  ]),
  keyboard: [
    { keys: "← →", action: "Previous / next slide" },
    { keys: "Tab", action: "Progress segments, Skip, Back, Next" },
  ],
  a11y: [
    "A region with aria-roledescription=\"carousel\"; each slide is a group named \"2 of 3\".",
    "The slide area is a polite live region, so a new slide's title is read after Next.",
    "Progress segments are buttons with aria-current=\"step\" on the active one.",
  ],
  reducedMotion: "Slides cross-fade without sliding and swipe-dragging is off (buttons and keys still work).",
  examples: [{ title: "Text-only what's new", description: "Two slides without art.", Demo: TextOnly }],
};

export default item;
