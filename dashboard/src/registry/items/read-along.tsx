import { Button, Progress, ReadAlong, type ReadAlongCue, type ReadAlongProps } from "changelui";
import { useEffect, useRef, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  size: NonNullable<ReadAlongProps["size"]>;
  timestamps: boolean;
  autoScroll: boolean;
  rate: number;
};

const defaults: DemoProps = { size: "md", timestamps: true, autoScroll: true, rate: 1 };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "boolean", prop: "timestamps", label: "Timestamps" },
  { type: "boolean", prop: "autoScroll", label: "Follow playback" },
  { type: "number", prop: "rate", label: "Playback rate", min: 0.5, max: 2, step: 0.25 },
];

const EPISODE: ReadAlongCue[] = [
  { start: 0, end: 4.2, speaker: "Maya", text: "Welcome back to Small Habits, the show about tiny changes that stick." },
  { start: 4.2, end: 8.6, speaker: "Maya", text: "Today I'm talking with Dr. Ravi Shah about sleep and screens." },
  { start: 8.6, end: 13.4, speaker: "Ravi", text: "Thanks for having me. Most people don't need a new routine, they need a darker room." },
  { start: 13.4, end: 18, speaker: "Ravi", text: "Light in the hour before bed tells your brain it is still afternoon." },
  { start: 18, end: 22.4, speaker: "Maya", text: "So the phone on the nightstand is the real problem?" },
  { start: 22.4, end: 28.2, speaker: "Ravi", text: "Partly. Charge it across the room, and use a paper book for the last twenty minutes." },
  { start: 28.2, end: 33, speaker: "Maya", text: "That sounds almost too simple. What's one thing listeners can try tonight?" },
  { start: 33, end: 38.5, speaker: "Ravi", text: "Pick a wake-up time and keep it on weekends too. The rest follows from that." },
];
const DURATION = EPISODE[EPISODE.length - 1]!.end;

/** A fake media clock: play, pause and seek without an audio file. */
function usePlayback(duration: number, rate: number) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = (now: number) => {
      const prev = last.current ?? now;
      last.current = now;
      setTime((t) => {
        const next = t + ((now - prev) / 1000) * rate;
        if (next >= duration) {
          setPlaying(false);
          return duration;
        }
        return next;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      last.current = null;
    };
  }, [playing, duration, rate]);
  const toggle = () => {
    if (!playing && time >= duration) setTime(0);
    setPlaying(!playing);
  };
  return { time, playing, toggle, seek: (t: number) => setTime(Math.min(duration, Math.max(0, t))) };
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Player({ time, playing, toggle, seek }: ReturnType<typeof usePlayback>) {
  return (
    <div className="flex items-center gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-2.5 shadow-pui-xs">
      <Button size="sm" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="w-16">
        {playing ? "Pause" : "Play"}
      </Button>
      <Button size="sm" variant="ghost" tone="neutral" onClick={() => seek(time - 5)} aria-label="Back 5 seconds">
        −5s
      </Button>
      <Progress value={time} max={DURATION} size="sm" aria-label="Episode progress" className="flex-1" />
      <span className="min-w-20 text-right font-mono text-xs text-pui-muted-foreground tabular-nums">
        {clock(time)} / {clock(DURATION)}
      </span>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const playback = usePlayback(DURATION, props.rate);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Player {...playback} />
      <ReadAlong
        cues={EPISODE}
        time={playback.time}
        onSeek={playback.seek}
        size={props.size}
        timestamps={props.timestamps}
        autoScroll={props.autoScroll}
        label="Episode transcript"
        className="max-h-80 border border-pui-border bg-pui-surface p-2"
      />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <ReadAlong cues={EPISODE.slice(2, 4)} time={10.6} size="sm" timestamps={false} />
    </div>
  );
}

/** A language-learning card: one sentence, large type, replay on tap. */
function LessonDemo() {
  const cue: ReadAlongCue[] = [{ start: 0, end: 4, text: "¿Dónde está la estación de tren, por favor?" }];
  const playback = usePlayback(4, 0.8);
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <ReadAlong cues={cue} time={playback.time} onSeek={playback.seek} size="lg" timestamps={false} label="Sentence" />
      <p className="m-0 px-2 text-sm text-pui-muted-foreground">Where is the train station, please?</p>
      <Button size="sm" variant="soft" className="self-start" onClick={playback.toggle}>
        {playback.playing ? "Pause" : playback.time > 0 ? "Replay" : "Listen"}
      </Button>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [time, setTime] = useState(0);\n\n<audio ref={audio} src={episode.url} onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} controls />\n<ReadAlong\n  cues={episode.captions} // { start, end, text, speaker?, words? }\n  time={time}\n  onSeek={(t) => { audio.current.currentTime = t; }}${props.size !== "md" ? `\n  size="${props.size}"` : ""}${props.timestamps ? "" : "\n  timestamps={false}"}${props.autoScroll ? "" : "\n  autoScroll={false}"}\n  className="max-h-80"\n/>`,
  propsTable: propDocs<ReadAlongProps>()([
    { name: "cues", type: "ReadAlongCue[]", description: "{ start, end, text, speaker?, words? } in seconds. Without words, timings are estimated." },
    { name: "time", type: "number", description: "The media's current time in seconds." },
    { name: "onSeek", type: "(time: number) => void", description: "Makes cues buttons; clicking a word seeks to it." },
    { name: "autoScroll", type: "boolean", default: "true", description: "Keeps the current cue in view; backs off for 4 s after someone scrolls." },
    { name: "timestamps", type: "boolean", default: "true", description: "Start time beside each cue." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Text size." },
    { name: "label", type: "string", default: '"Transcript"', description: "Region name." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Move between cues" },
    { keys: "Enter / Space", action: "Play from the start of the cue" },
  ],
  a11y: [
    'The transcript is a labelled region; the current cue has aria-current so screen readers can find it without the highlight being re-announced on every word.',
    "With onSeek each cue is a native button (Enter plays from its start), and pointer users can click any single word.",
  ],
  reducedMotion: "The highlight jumps from word to word instead of gliding, and follow scrolling jumps instead of smooth scrolling.",
  examples: [{ title: "Language lesson", description: "One sentence in large type, slowed down, with word-level replay.", Demo: LessonDemo }],
};

export default item;
