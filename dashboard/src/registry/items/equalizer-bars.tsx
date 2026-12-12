import { EqualizerBars, type EqualizerBarsProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { playing: boolean; bars: number; size: string; tone: string; speed: number };
const defaults: DemoProps = { playing: true, bars: 4, size: "lg", tone: "primary", speed: 0.9 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "playing", label: "Playing" },
  { type: "number", prop: "bars", label: "Bars", min: 3, max: 7, step: 1 },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "success", "info", "warning", "danger", "neutral"] },
  { type: "number", prop: "speed", label: "Speed (s)", min: 0.4, max: 2, step: 0.1 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-surface px-5 py-4 shadow-pui-sm">
      <EqualizerBars
        playing={props.playing}
        bars={props.bars}
        size={props.size as EqualizerBarsProps["size"]}
        tone={props.tone as EqualizerBarsProps["tone"]}
        speed={props.speed}
        label="Now playing: Midnight Drive"
      />
      <div className="flex flex-col">
        <span className="text-sm font-semibold text-pui-foreground">Midnight Drive</span>
        <span className="text-xs text-pui-muted-foreground">{props.playing ? "Playing" : "Paused"} · Lumen Collective</span>
      </div>
    </div>
  );
}

function Mini() {
  return <EqualizerBars aria-hidden="true" size="lg" bars={5} />;
}

/** Play/pause toggle on a playlist row. */
function PlaylistDemo() {
  const [current, setCurrent] = useState(1);
  const [playing, setPlaying] = useState(true);
  const tracks = ["Morning Static", "Paper Planes", "Slow Tide", "Neon Garden"];
  return (
    <ol className="m-0 flex w-full max-w-sm list-none flex-col gap-1 p-0">
      {tracks.map((t, i) => (
        <li key={t} className={`flex items-center gap-3 rounded-pui-lg px-3 py-2 ${i === current ? "bg-pui-muted" : ""}`}>
          {i === current ? (
            <EqualizerBars size="sm" playing={playing} onPlayingChange={setPlaying} label={t} />
          ) : (
            <button
              type="button"
              onClick={() => {
                setCurrent(i);
                setPlaying(true);
              }}
              aria-label={`Play ${t}`}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-xs text-pui-muted-foreground tabular-nums hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-pui-ring"
            >
              {i + 1}
            </button>
          )}
          <span className={`text-sm ${i === current ? "font-semibold text-pui-foreground" : "text-pui-muted-foreground"}`}>{t}</span>
        </li>
      ))}
    </ol>
  );
}

/** Live call and stream indicators. */
function LiveDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-2 rounded-pui-full bg-pui-danger/10 px-3 py-1 text-sm font-medium text-pui-danger-text">
        <EqualizerBars size="sm" tone="danger" bars={3} label="Live" speed={0.6} /> Live
      </span>
      <span className="inline-flex items-center gap-2 rounded-pui-full bg-pui-success/10 px-3 py-1 text-sm font-medium text-pui-success-text">
        <EqualizerBars size="sm" tone="success" label="Jonas is speaking" speed={0.5} /> Jonas is speaking
      </span>
      <span className="inline-flex items-center gap-2 rounded-pui-full bg-pui-muted px-3 py-1 text-sm text-pui-muted-foreground">
        <EqualizerBars size="sm" tone="neutral" playing={false} label="Priya" /> Priya (muted)
      </span>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<EqualizerBars${props.playing ? "" : " playing={false}"}${props.bars !== 4 ? ` bars={${props.bars}}` : ""}${props.size !== "md" ? ` size="${props.size}"` : ""}${props.tone !== "primary" ? ` tone="${props.tone}"` : ""}${props.speed !== 0.9 ? ` speed={${props.speed}}` : ""} label="Now playing" />`,
  propsTable: propDocs<EqualizerBarsProps>()([
    { name: "playing", type: "boolean", default: "true", description: "Bars bounce while true and settle when false." },
    { name: "onPlayingChange", type: "(playing: boolean) => void", description: "Renders a play/pause toggle with aria-pressed." },
    { name: "bars", type: "number", default: "4", description: "3 to 7 bars." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Bar height and width." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Bar color." },
    { name: "label", type: "string", default: '"Now playing"', description: "Accessible name (track, speaker or stream)." },
    { name: "speed", type: "number", default: "0.9", description: "Seconds per bounce cycle." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Toggle play and pause (with onPlayingChange)" }],
  a11y: ['As a toggle it is a button with aria-pressed; otherwise role="img" whose name adds "(paused)".'],
  reducedMotion: "Bars hold a still silhouette; the state is carried by the label and aria-pressed.",
  examples: [
    { title: "Playlist", description: "The current row becomes a play/pause toggle.", Demo: PlaylistDemo },
    { title: "Live states", description: "Stream, speaking and muted indicators.", Demo: LiveDemo },
  ],
};
export default item;
