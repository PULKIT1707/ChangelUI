import { VinylPlayer, type VinylPlayerProps } from "changelui";
import { useState } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { rpm: "33" | "45" | "78"; size: number; withDuration: boolean; defaultPlaying: boolean };
const defaults: DemoProps = { rpm: "33", size: 180, withDuration: true, defaultPlaying: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "rpm", label: "Speed (rpm)", options: ["33", "45", "78"] },
  { type: "number", prop: "size", label: "Cover size (px)", min: 110, max: 260, step: 10 },
  { type: "boolean", prop: "withDuration", label: "Seek bar" },
  { type: "boolean", prop: "defaultPlaying", label: "Start playing" },
];

const NIGHT = landscape(SCENES[3]!, 5, 400, 400);
const ROSE = landscape(SCENES[5]!, 9, 400, 400);

function Preview({ props }: { props: DemoProps }) {
  return (
    <VinylPlayer
      key={String(props.defaultPlaying)}
      title="Night Valley"
      artist="The Quiet Hours"
      cover={NIGHT}
      rpm={Number(props.rpm) as 33 | 45 | 78}
      size={props.size}
      duration={props.withDuration ? 214 : undefined}
      defaultTime={36}
      defaultPlaying={props.defaultPlaying}
    />
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <VinylPlayer title="Rose Hills" cover={ROSE} size={90} defaultPlaying labelColor="var(--pui-danger)" />
    </div>
  );
}

const TRACKS = [
  { title: "Night Valley", artist: "The Quiet Hours", cover: NIGHT, color: "var(--pui-primary)" },
  { title: "Rose Hills", artist: "Saltwater", cover: ROSE, color: "var(--pui-danger)" },
];

function ShelfDemo() {
  const [now, setNow] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-6">
        {TRACKS.map((t) => (
          <VinylPlayer key={t.title} title={t.title} artist={t.artist} cover={t.cover} labelColor={t.color} size={130} playing={now === t.title} onPlayingChange={(p) => setNow(p ? t.title : null)} />
        ))}
      </div>
      <p className="m-0 text-sm text-pui-muted-foreground">Controlled: only one record plays at a time{now ? `, now ${now}` : ""}.</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<VinylPlayer\n  title="Night Valley"\n  artist="The Quiet Hours"\n  cover="/covers/night-valley.jpg"${p.rpm !== "33" ? `\n  rpm={${p.rpm}}` : ""}${p.size !== 168 ? `\n  size={${p.size}}` : ""}${p.withDuration ? "\n  duration={214}\n  onSeek={(s) => audio.currentTime = s}" : ""}\n  playing={playing}\n  onPlayingChange={setPlaying}\n/>`,
  propsTable: propDocs<VinylPlayerProps>()([
    { name: "title", type: "string", description: "Track title.", required: true },
    { name: "artist", type: "string", description: "Artist name." },
    { name: "cover", type: "string | ReactNode", default: "gradient", description: "Album art URL or element." },
    { name: "playing", type: "boolean", description: "Controlled playing state." },
    { name: "defaultPlaying", type: "boolean", default: "false", description: "Starting state when uncontrolled." },
    { name: "onPlayingChange", type: "(playing: boolean) => void", description: "Fires on play and pause." },
    { name: "duration", type: "number", description: "Track length in seconds; shows a seek bar." },
    { name: "defaultTime", type: "number", default: "0", description: "Starting position in seconds." },
    { name: "onSeek", type: "(seconds: number) => void", description: "Fires when the listener seeks." },
    { name: "rpm", type: "33 | 45 | 78", default: "33", description: "Record speed." },
    { name: "labelColor", type: "string", default: "primary token", description: "Record label color." },
    { name: "size", type: "number", default: "168", description: "Cover size in px." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Play or pause" },
    { keys: "Arrow keys", action: "Seek, on the seek bar" },
  ],
  a11y: [
    "Play is a real button with aria-pressed and a name that includes the title and artist; the record and tonearm are aria-hidden.",
    "The seek bar is a native range input whose value is read as \"1:05 of 3:34\"; a polite status announces what is playing.",
  ],
  reducedMotion: "The record slides out at once and does not spin; time still advances.",
  examples: [{ title: "Record shelf", description: "Two controlled players; only one plays at a time.", Demo: ShelfDemo, wide: true }],
};

export default item;
