import { Avatar, peaksFromSamples, WaveformPlayer, type WaveformPlayerProps } from "changelui";
import { useMemo } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  bars: number;
  size: NonNullable<WaveformPlayerProps["size"]>;
  tone: NonNullable<WaveformPlayerProps["tone"]>;
  step: number;
  animate: boolean;
};
const defaults: DemoProps = { bars: 64, size: "md", tone: "primary", step: 5, animate: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "bars", label: "Bars", min: 24, max: 120, step: 8 },
  { type: "select", prop: "size", label: "Size", options: ["md", "sm"] },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "neutral", "info", "success", "warning"] },
  { type: "number", prop: "step", label: "Arrow step (s)", min: 1, max: 15, step: 1 },
  { type: "boolean", prop: "animate", label: "Grow bars on view" },
];
const RATE = 8000;
/** A speech-like test clip synthesized in the browser (no network, no files): voiced syllables with pauses. */
function synthClip(seconds: number, seed: number): { url: string; samples: Float32Array } {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const n = Math.floor(seconds * RATE);
  const samples = new Float32Array(n);
  let t = 0.25;
  while (t < seconds - 0.4) {
    const words = 2 + Math.floor(rand() * 4);
    for (let w = 0; w < words && t < seconds - 0.4; w++) {
      const syllables = 1 + Math.floor(rand() * 3);
      for (let k = 0; k < syllables; k++) {
        const len = 0.12 + rand() * 0.16;
        const loud = 0.35 + rand() * 0.65;
        const f0 = 115 + rand() * 70;
        const start = Math.floor(t * RATE);
        const end = Math.min(n, Math.floor((t + len) * RATE));
        for (let i = start; i < end; i++) {
          const p = (i - start) / Math.max(1, end - start);
          const env = Math.sin(Math.PI * p) ** 1.6 * loud;
          const ph = (2 * Math.PI * f0 * i) / RATE;
          const voice = Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.28 * Math.sin(3 * ph) + 0.12 * Math.sin(5 * ph);
          samples[i] = (samples[i] ?? 0) + 0.16 * env * voice;
        }
        t += len + 0.02;
      }
      t += 0.06 + rand() * 0.12;
    }
    t += 0.35 + rand() * 0.5;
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
  return { url: URL.createObjectURL(new Blob([buffer], { type: "audio/wav" })), samples };
}
/** Clips are deterministic, so each one is built once per page load and shared (blob URLs are browser-only). */
const clips = new Map<string, { url: string; peaks: number[] }>();
function getClip(seconds: number, seed: number) {
  const key = `${seconds}:${seed}`;
  let clip = clips.get(key);
  if (!clip && typeof window !== "undefined") {
    const { url, samples } = synthClip(seconds, seed);
    clip = { url, peaks: peaksFromSamples(samples, 240) };
    clips.set(key, clip);
  }
  return clip;
}
function useClip(seconds: number, seed: number, bars: number) {
  const clip = useMemo(() => getClip(seconds, seed), [seconds, seed]);
  return { src: clip?.url, peaks: clip?.peaks, bars, duration: seconds };
}
function Preview({ props }: { props: DemoProps }) {
  const clip = useClip(14, 42, props.bars);
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-md">
      <div className="flex items-center gap-3">
        <Avatar name="Dana Okafor" size="md" />
        <div className="min-w-0">
          <p className="m-0 text-sm font-medium">Dana Okafor</p>
          <p className="m-0 text-xs text-pui-muted-foreground">Site visit notes · Today 9:41</p>
        </div>
      </div>
      <WaveformPlayer {...props} {...clip} />
      <p className="m-0 border-t border-pui-border pt-3 text-xs leading-5 text-pui-muted-foreground">
        The clip is synthesized in your browser. Hover the waveform to preview a time, click or drag to seek, and try the arrow keys on the focused waveform.
      </p>
    </div>
  );
}
function ChatDemo() {
  const a = useClip(7, 9, 36);
  const b = useClip(11, 23, 36);
  return (
    <div className="flex w-full flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-background p-4">
      <div className="flex max-w-[19rem] items-end gap-2">
        <Avatar name="Leo Brandt" size="sm" />
        <div className="w-full rounded-pui-xl rounded-bl-pui-sm border border-pui-border bg-pui-surface px-3 py-2.5 text-pui-surface-foreground">
          <WaveformPlayer {...a} size="sm" tone="neutral" />
        </div>
      </div>
      <div className="ml-auto w-full max-w-[19rem] rounded-pui-xl rounded-br-pui-sm bg-pui-primary/12 px-3 py-2.5">
        <WaveformPlayer {...b} size="sm" tone="primary" />
      </div>
    </div>
  );
}
function PodcastDemo() {
  const clip = useClip(36, 77, 80);
  return (
    <div className="flex w-full flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground sm:flex-row sm:items-center">
      <div aria-hidden="true" className="grid size-20 shrink-0 place-items-center rounded-pui-lg bg-linear-135 from-pui-info to-pui-primary text-2xl font-bold text-pui-primary-foreground">
        42
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="m-0 text-xs font-medium text-pui-muted-foreground">Shipping Notes · Episode 42</p>
        <WaveformPlayer {...clip} title="Designing for the second visit" speeds={[1, 1.25, 1.5, 2, 0.75]} tone="info" />
      </div>
    </div>
  );
}
function Mini() {
  const clip = useClip(5, 3, 32);
  return (
    <div aria-hidden="true" inert className="pointer-events-none w-64">
      <WaveformPlayer {...clip} animate={false} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    toJsx<Record<string, unknown>>("WaveformPlayer", props, { bars: 48, size: "md", tone: "primary", step: 5, animate: true }).replace(
      "<WaveformPlayer",
      '<WaveformPlayer src="/notes/visit.m4a" peaks={peaks} duration={14}',
    ),
  propsTable: propDocs<WaveformPlayerProps>()([
    { name: "src", type: "string", description: "Audio URL (file, blob: or data:), played by a native audio element." },
    { name: "peaks", type: "number[]", description: "Loudness per slice, any scale; resampled to bars. peaksFromSamples() builds it from raw samples." },
    { name: "duration", type: "number", description: "Seconds, shown before metadata loads and on the server." },
    { name: "bars", type: "number", default: "48", description: "Bars in the waveform." },
    { name: "title", type: "ReactNode", description: "Line above the waveform." },
    { name: "speeds", type: "number[]", default: "[1, 1.5, 2]", description: "Rates the speed pill cycles through; one value hides it." },
    { name: "step", type: "number", default: "5", description: "Seconds per arrow key." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "sm fits chat bubbles." },
    { name: "label", type: "string", default: '"Seek"', description: "Accessible name of the seek slider." },
    { name: "preload", type: '"none" | "metadata" | "auto"', default: '"metadata"', description: "Passed to the audio element." },
    { name: "animate", type: "boolean", default: "true", description: "Bars grow in once when scrolled into view." },
    { name: "captions", type: "string", description: "WebVTT URL, added as a captions track." },
    { name: "captionsLang", type: "string", default: '"en"', description: "Language of the captions." },
    { name: "onPlay", type: "() => void", description: "Playback started." },
    { name: "onPause", type: "() => void", description: "Playback paused." },
    { name: "onEnded", type: "() => void", description: "Reached the end." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Button and played-part color." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Play button, waveform, speed pill" },
    { keys: "← / → or ↓ / ↑", action: "Seek back or forward by step seconds" },
    { keys: "Page Up / Page Down", action: "Seek by a tenth of the clip" },
    { keys: "Home / End", action: "Start or end" },
    { keys: "Space or K", action: "Play or pause while the waveform has focus" },
  ],
  a11y: [
    "The waveform is a slider whose value text reads the position in words (\"12 seconds of 1 minute 4 seconds\").",
    "The play button's name switches between Play and Pause; the speed pill says the current rate.",
    "Bars are decorative; hovering shows the time under the pointer without moving playback.",
  ],
  reducedMotion: "Bars render at full height, the icon swaps without rotating and the playing pulse is off.",
  examples: [
    { title: "Chat voice notes", description: "Small players inside incoming and outgoing bubbles.", Demo: ChatDemo, wide: true },
    { title: "Podcast episode", description: "A longer clip with a title and five speeds.", Demo: PodcastDemo, wide: true },
  ],
};
export default item;
