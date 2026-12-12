import { VideoChapters, type VideoChapter, type VideoChaptersProps, type VideoChaptersState } from "changelui";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  tone: NonNullable<VideoChaptersProps["tone"]>;
  list: NonNullable<VideoChaptersProps["list"]>;
  step: number;
};
const defaults: DemoProps = { tone: "primary", list: "side", step: 5 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "neutral", "info", "success", "warning"] },
  { type: "select", prop: "list", label: "Chapter list", options: ["side", "stack", "none"] },
  { type: "number", prop: "step", label: "Arrow step (s)", min: 1, max: 15, step: 1 },
];
const RATE = 8000;
/** A narration-like clip synthesized in the browser (no network, no files), played by the video element. */
function synthClip(seconds: number, seed: number): string {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const n = Math.floor(seconds * RATE);
  const samples = new Float32Array(n);
  let t = 0.3;
  while (t < seconds - 0.4) {
    const syllables = 3 + Math.floor(rand() * 6);
    for (let k = 0; k < syllables && t < seconds - 0.4; k++) {
      const len = 0.12 + rand() * 0.14;
      const loud = 0.3 + rand() * 0.6;
      const f0 = 120 + rand() * 60;
      const start = Math.floor(t * RATE);
      const end = Math.min(n, Math.floor((t + len) * RATE));
      for (let i = start; i < end; i++) {
        const p = (i - start) / Math.max(1, end - start);
        const ph = (2 * Math.PI * f0 * i) / RATE;
        samples[i] = 0.14 * Math.sin(Math.PI * p) ** 1.6 * loud * (Math.sin(ph) + 0.45 * Math.sin(2 * ph) + 0.2 * Math.sin(3 * ph));
      }
      t += len + 0.03;
    }
    t += 0.4 + rand() * 0.5;
  }
  const buffer = new ArrayBuffer(44 + n * 2);
  const view = new DataView(buffer);
  const text = (at: number, str: string) => [...str].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + n * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i] ?? 0)) * 0x7fff, true);
  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}
const clips = new Map<string, string>();
function useClip(seconds: number, seed: number): string | undefined {
  return useMemo(() => {
    const key = `${seconds}:${seed}`;
    if (!clips.has(key) && typeof window !== "undefined") clips.set(key, synthClip(seconds, seed));
    return clips.get(key);
  }, [seconds, seed]);
}
interface Slide extends VideoChapter {
  kicker: string;
  body: string;
}
const ONBOARDING: Slide[] = [
  { start: 0, title: "Welcome", kicker: "Getting started", body: "What you will set up in the next minute." },
  { start: 8, title: "Create a project", kicker: "Step 1", body: "Name it, pick a region, choose a template." },
  { start: 19, title: "Invite your team", kicker: "Step 2", body: "Paste emails or share a link with a role." },
  { start: 30, title: "Connect your data", kicker: "Step 3", body: "Postgres, a CSV or the REST API." },
  { start: 41, title: "Ship your first view", kicker: "Step 4", body: "Publish, then watch the live counter tick." },
];
const LESSON: Slide[] = [
  { start: 0, title: "Why layout shifts", kicker: "Lesson 3", body: "The three causes behind most CLS reports." },
  { start: 12, title: "Reserve space for media", kicker: "Fix 1", body: "width, height and aspect-ratio on every image." },
  { start: 26, title: "Fonts without the jump", kicker: "Fix 2", body: "size-adjust and a matched fallback." },
  { start: 40, title: "Measure it", kicker: "Recap", body: "Field data versus a lab run." },
];
/** The chapter's slide, drawn over the picture. Swaps with a soft crossfade when the chapter changes. */
function Slides({ slides, state }: { slides: Slide[]; state: VideoChaptersState }) {
  const slide = slides[Math.max(0, state.index)]!;
  return (
    <div className="absolute inset-0 overflow-hidden bg-linear-135 from-pui-primary/18 via-pui-surface to-pui-info/14">
      <div aria-hidden="true" className="absolute -right-16 -bottom-20 size-72 rounded-full bg-pui-primary/12 blur-3xl" />
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={slide.start}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.35 }}
          className="absolute inset-0 flex flex-col justify-end gap-2 p-6 pb-10 sm:p-10"
        >
          <span className="text-xs font-semibold tracking-wide text-pui-primary-text uppercase">{slide.kicker}</span>
          <span className="text-2xl font-semibold tracking-tight text-pui-foreground sm:text-3xl">{slide.title}</span>
          <span className="max-w-sm text-sm text-pui-muted-foreground">{slide.body}</span>
          <span className="mt-3 flex gap-1.5" aria-hidden="true">
            {slides.map((s, i) => (
              <span key={s.start} className={i === state.index ? "h-1.5 w-6 rounded-full bg-pui-primary" : "h-1.5 w-1.5 rounded-full bg-pui-foreground/20"} />
            ))}
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const src = useClip(52, 11);
  return (
    <div className="w-full max-w-5xl">
      <VideoChapters {...props} src={src} duration={52} chapters={ONBOARDING}>
        {(state) => <Slides slides={ONBOARDING} state={state} />}
      </VideoChapters>
    </div>
  );
}
function LessonDemo() {
  const src = useClip(50, 29);
  return (
    <div className="w-full max-w-xl">
      <p className="m-0 mb-2 text-sm font-medium">Web performance · Lesson 3</p>
      <VideoChapters src={src} duration={50} chapters={LESSON} list="stack" tone="info" listLabel="Lesson chapters">
        {(state) => <Slides slides={LESSON} state={state} />}
      </VideoChapters>
    </div>
  );
}
function CompactDemo() {
  const src = useClip(52, 11);
  return (
    <div className="w-full max-w-md">
      <VideoChapters src={src} duration={52} chapters={ONBOARDING} list="none" tone="neutral">
        {(state) => <Slides slides={ONBOARDING} state={state} />}
      </VideoChapters>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none w-72">
      <VideoChapters duration={52} chapters={ONBOARDING} list="none">
        {(state) => <Slides slides={ONBOARDING} state={state} />}
      </VideoChapters>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    toJsx<Record<string, unknown>>("VideoChapters", props, defaults).replace(
      "<VideoChapters",
      `<VideoChapters
  src="/videos/onboarding.mp4"
  poster="/videos/onboarding.jpg"
  chapters={[
    { start: 0, title: "Welcome" },
    { start: 8, title: "Create a project", thumbnail: "/videos/thumbs/1.jpg" },
    { start: 19, title: "Invite your team" },
  ]}`,
    ),
  propsTable: propDocs<VideoChaptersProps>()([
    { name: "chapters", type: "{ start: number; title: string; thumbnail?: string }[]", description: "Chapters in any order; each runs until the next one starts." },
    { name: "src", type: "string", description: "Media URL, played by a native video element (audio-only files play too)." },
    { name: "poster", type: "string", description: "Image shown before playback." },
    { name: "duration", type: "number", description: "Seconds, used before metadata loads and on the server." },
    { name: "children", type: "ReactNode | (state) => ReactNode", description: "Overlay over the picture; the function form gets { chapter, index, time, progress, playing }." },
    { name: "list", type: '"side" | "stack" | "none"', default: '"side"', description: "Chapter list beside the media on wide containers, always below, or hidden." },
    { name: "step", type: "number", default: "5", description: "Seconds per arrow key." },
    { name: "label", type: "string", default: '"Seek"', description: "Accessible name of the seek slider." },
    { name: "listLabel", type: "string", default: '"Chapters"', description: "Accessible name of the chapter list." },
    { name: "preload", type: '"none" | "metadata" | "auto"', default: '"metadata"', description: "Passed to the video element." },
    { name: "captions", type: "string", description: "WebVTT URL, added as a captions track." },
    { name: "captionsLang", type: "string", default: '"en"', description: "Language of the captions." },
    { name: "onChapterChange", type: "(index: number) => void", description: "The playhead crossed into another chapter." },
    { name: "onPlay", type: "() => void", description: "Playback started." },
    { name: "onPause", type: "() => void", description: "Playback paused." },
    { name: "onEnded", type: "() => void", description: "Reached the end." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Played segments, chip number and active chapter color." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Seek bar, play, previous and next chapter, then each chapter in the list" },
    { keys: "← / → or ↓ / ↑", action: "Seek back or forward by step seconds" },
    { keys: "Page Up / Page Down", action: "Next chapter, or back to the start of this one (previous within its first 2 s)" },
    { keys: "Home / End", action: "Start or end" },
    { keys: "Space or K", action: "Play or pause while the seek bar has focus" },
  ],
  a11y: [
    "The seek bar is a slider whose value text names the chapter (\"Chapter 2 of 5, Create a project: 12 seconds of 52 seconds\").",
    "The chapter list is a navigation landmark of buttons; the current chapter has aria-current and the title next to the time is a polite live region.",
    "Segments, the hover preview and the chip are decorative copies of what the slider and list already say.",
  ],
  reducedMotion: "The chapter chip and the list highlight swap without sliding or blurring; segment fills follow playback without easing.",
  examples: [
    { title: "Course lesson", description: "Chapter list stacked under the player, info tone.", Demo: LessonDemo, wide: true },
    { title: "Compact embed", description: "No list: the segmented bar, chip and chapter buttons carry navigation.", Demo: CompactDemo },
  ],
};
export default item;
