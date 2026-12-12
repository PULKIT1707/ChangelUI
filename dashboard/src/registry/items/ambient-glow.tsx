import { AmbientGlow, Button, type AmbientGlowProps } from "changelui";
import { useEffect, useRef, useState } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  source: "video" | "image" | "colors";
  intensity: number;
  blur: number;
  spread: number;
  saturate: number;
  trigger: NonNullable<AmbientGlowProps["trigger"]>;
  follow: boolean;
};
const defaults: DemoProps = { source: "video", intensity: 0.7, blur: 40, spread: 0.06, saturate: 1.4, trigger: "always", follow: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "source", label: "Source", options: ["video", "image", "colors"] },
  { type: "number", prop: "intensity", label: "Intensity", min: 0, max: 1, step: 0.05 },
  { type: "number", prop: "blur", label: "Blur (px)", min: 0, max: 96, step: 4 },
  { type: "number", prop: "spread", label: "Spread", min: 0, max: 0.2, step: 0.01 },
  { type: "number", prop: "saturate", label: "Saturate", min: 1, max: 2.5, step: 0.1 },
  { type: "select", prop: "trigger", label: "Trigger", options: ["always", "hover"] },
  { type: "boolean", prop: "follow", label: "Lean toward pointer" },
];
function VideoCard({ glow }: { glow: Omit<AmbientGlowProps, "children"> }) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  // A generated clip: a canvas scene streamed into a real <video>, so the demo needs no media files.
  useEffect(() => {
    const el = video.current;
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext("2d");
    if (!el || !ctx || typeof canvas.captureStream !== "function") return;
    let raf = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const hue = (t * 24) % 360;
      const bg = ctx.createLinearGradient(0, 0, 640, 360);
      bg.addColorStop(0, `hsl(${hue} 80% 45%)`);
      bg.addColorStop(1, `hsl(${(hue + 70) % 360} 85% 30%)`);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 640, 360);
      for (let i = 0; i < 3; i++) {
        const x = 320 + Math.cos(t * (0.5 + i * 0.2) + i * 2) * 220;
        const y = 180 + Math.sin(t * (0.7 + i * 0.15) + i) * 120;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 170);
        g.addColorStop(0, `hsla(${(hue + 120 * i + 40) % 360} 95% 65% / 0.95)`);
        g.addColorStop(1, `hsla(${(hue + 120 * i + 40) % 360} 95% 65% / 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 640, 360);
      }
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.font = "600 28px system-ui, sans-serif";
      ctx.fillText("Ocean drive", 32, 312);
      ctx.font = "400 16px system-ui, sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillText("Episode 4 · Night shift", 32, 336);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    el.srcObject = canvas.captureStream(30);
    el.play().catch(() => {});
    return () => {
      cancelAnimationFrame(raf);
      const stream = el.srcObject as MediaStream | null;
      stream?.getTracks().forEach((track) => track.stop());
      el.srcObject = null;
    };
  }, []);
  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setPaused(false);
    } else {
      el.pause();
      setPaused(true);
    }
  };
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5 py-6">
      <AmbientGlow {...glow} className="w-full rounded-pui-xl">
        <video ref={video} muted playsInline aria-label="Ocean drive, episode 4" className="block aspect-video w-full rounded-pui-xl bg-pui-muted object-cover" />
      </AmbientGlow>
      <Button size="sm" variant="outline" tone="neutral" onClick={toggle}>
        {paused ? "Play" : "Pause"} the clip
      </Button>
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const { source, ...glow } = props;
  if (source === "video") return <VideoCard glow={glow} />;
  if (source === "image") {
    return (
      <div className="flex w-full max-w-md justify-center py-6">
        <AmbientGlow {...glow} className="w-full rounded-pui-xl">
          <img src={landscape(SCENES[0]!, 3, 1200, 800)} alt="Dawn ridge" className="block aspect-[3/2] w-full rounded-pui-xl object-cover" />
        </AmbientGlow>
      </div>
    );
  }
  return (
    <div className="flex w-full max-w-md justify-center py-6">
      <AmbientGlow {...glow} className="w-full rounded-pui-xl">
        <CodeCard />
      </AmbientGlow>
    </div>
  );
}
function CodeCard() {
  return (
    <div className="flex flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-5 font-mono text-xs text-pui-foreground shadow-pui-sm">
      <div className="flex gap-1.5" aria-hidden="true">
        <span className="size-2.5 rounded-pui-full bg-pui-danger/70" />
        <span className="size-2.5 rounded-pui-full bg-pui-warning/70" />
        <span className="size-2.5 rounded-pui-full bg-pui-success/70" />
      </div>
      <code className="block leading-relaxed whitespace-pre text-pui-muted-foreground">
        <span className="text-pui-primary-text">import</span> {"{ AmbientGlow }"} <span className="text-pui-primary-text">from</span> "changelui";{"\n\n"}
        {"<AmbientGlow>"}
        {"\n  <img src={cover} alt=\"\" />\n"}
        {"</AmbientGlow>"}
      </code>
    </div>
  );
}
function PlayerDemo() {
  const art = landscape(SCENES[5]!, 7, 800, 800);
  return (
    <div className="flex w-full justify-center rounded-pui-xl bg-pui-background py-8">
      <div className="flex w-64 flex-col gap-4">
        <AmbientGlow intensity={0.8} blur={48} className="rounded-pui-xl">
          <img src={art} alt="Rose hills album cover" className="block aspect-square w-full rounded-pui-xl object-cover shadow-pui-lg" />
        </AmbientGlow>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-pui-foreground">Rose hills</span>
          <span className="text-xs text-pui-muted-foreground">Lowtide · Side A</span>
        </div>
        <div className="h-1 overflow-hidden rounded-pui-full bg-pui-muted">
          <div className="h-full w-2/5 rounded-pui-full bg-pui-foreground" />
        </div>
      </div>
    </div>
  );
}
function GridDemo() {
  const scenes = [SCENES[1]!, SCENES[3]!, SCENES[4]!, SCENES[2]!];
  return (
    <ul className="m-0 grid w-full list-none grid-cols-2 gap-5 p-4">
      {scenes.map((scene, i) => (
        <li key={scene.name}>
          <AmbientGlow trigger="hover" intensity={0.85} className="rounded-pui-lg">
            <a href={`#${scene.name}`} className="block rounded-pui-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
              <img src={landscape(scene, i + 2, 640, 400)} alt={scene.name} className="block aspect-[16/10] w-full rounded-pui-lg object-cover" />
            </a>
          </AmbientGlow>
        </li>
      ))}
    </ul>
  );
}
function LiveUiDemo() {
  return (
    <div className="flex w-full justify-center p-6">
      <AmbientGlow colors={["var(--pui-primary)", "var(--pui-info)"]} intensity={0.55} className="w-full max-w-sm rounded-pui-xl">
        <CodeCard />
      </AmbientGlow>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none w-40 p-4">
      <AmbientGlow follow={false} className="rounded-pui-lg">
        <img src={landscape(SCENES[3]!, 2, 480, 320)} alt="" className="block aspect-[3/2] w-full rounded-pui-lg object-cover" />
      </AmbientGlow>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ source, ...props }) =>
    toJsx<Record<string, unknown>>(
      "AmbientGlow",
      { ...props, className: "rounded-xl" },
      { intensity: 0.7, blur: 40, spread: 0.06, saturate: 1.4, trigger: "always", follow: true, className: "" },
      source === "video" ? '<video src="/trailer.mp4" muted autoPlay loop playsInline />' : source === "image" ? '<img src="/cover.jpg" alt="Album cover" />' : "<Card>…</Card>",
    ),
  propsTable: propDocs<AmbientGlowProps>()([
    { name: "children", type: "ReactNode", required: true, description: "An <img>, a <video>, or any content (then pass src or colors)." },
    { name: "src", type: "string", description: "Image for the glow. Default: the first <img> child's src. A <video> child is sampled live instead." },
    { name: "colors", type: "string[]", default: "primary, info, success", description: "Glow colors for content without media." },
    { name: "intensity", type: "number", default: "0.7", description: "Glow opacity, 0 to 1." },
    { name: "blur", type: "number", default: "40", description: "Blur radius in px." },
    { name: "spread", type: "number", default: "0.06", description: "How far it reaches past the edges, as a fraction of the size." },
    { name: "saturate", type: "number", default: "1.4", description: "Saturation boost." },
    { name: "trigger", type: '"always" | "hover"', default: '"always"', description: "Glow at rest, or only while hovered or focused (grids)." },
    { name: "follow", type: "boolean", default: "true", description: "The glow leans toward the pointer." },
    { name: "fps", type: "number", default: "12", description: "Video frames sampled per second." },
  ]),
  a11y: [
    "The glow layer is aria-hidden and its image copy has an empty alt, so screen readers meet the media once.",
    'trigger="hover" also lights on keyboard focus inside, so links in a grid get the same cue.',
  ],
  reducedMotion: "The glow does not lean or rotate, and a video glow holds a still frame that updates on play, pause and seek.",
  examples: [
    { title: "Music player", description: "Album art that tints the space around it.", Demo: PlayerDemo },
    { title: "Hover-only grid", description: "Each thumbnail glows its own colors on hover or focus, so the page stays calm.", Demo: GridDemo },
    { title: "Live UI", description: "Content without media glows in given brand colors.", Demo: LiveUiDemo, wide: true },
  ],
};
export default item;
