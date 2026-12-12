import { Button, ProgressiveImage, type ProgressiveImageProps } from "changelui";
import { useEffect, useState } from "react";
import { landscape, SCENES, type Scene } from "../../lib/demo-art";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  delayMs: number;
  fit: NonNullable<ProgressiveImageProps["fit"]>;
  radius: NonNullable<ProgressiveImageProps["radius"]>;
  caption: boolean;
};

const defaults: DemoProps = { delayMs: 1600, fit: "cover", radius: "xl", caption: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "delayMs", label: "Network delay (ms)", min: 0, max: 5000, step: 200 },
  { type: "select", prop: "fit", label: "Fit", options: ["cover", "contain"] },
  { type: "select", prop: "radius", label: "Radius", options: ["none", "md", "xl"] },
  { type: "boolean", prop: "caption", label: "Caption" },
];

/** A two-stop gradient the size of a thumbnail: what a real LQIP or blurhash would give you. */
function tinyPreview(scene: Scene) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 8"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${scene.sky[0]}"/><stop offset=".55" stop-color="${scene.sky[1]}"/><stop offset=".7" stop-color="${scene.hills[0]}"/><stop offset="1" stop-color="${scene.hills[2]}"/></linearGradient></defs><rect width="12" height="8" fill="url(#g)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Hands the URL over after a delay, the way a slow network would. */
function useDelayedSrc(url: string, delayMs: number, run: number) {
  const [ready, setReady] = useState<{ run: number; url: string } | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady({ run, url }), delayMs);
    return () => window.clearTimeout(timer);
  }, [url, delayMs, run]);
  return ready?.run === run && ready.url === url ? url : undefined;
}

function Preview({ props }: { props: DemoProps }) {
  const [run, setRun] = useState(0);
  const scene = SCENES[0]!;
  const src = useDelayedSrc(landscape(scene, 3, 1200, 800), props.delayMs, run);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <ProgressiveImage
        src={src}
        alt="Purple hills under a pink dawn sky"
        width={1200}
        height={800}
        placeholder={tinyPreview(scene)}
        fit={props.fit}
        radius={props.radius}
        caption={props.caption ? scene.name : undefined}
        className="shadow-pui-lg"
      />
      <Button size="sm" variant="outline" tone="neutral" onClick={() => setRun((n) => n + 1)}>
        Load again
      </Button>
    </div>
  );
}

function Mini() {
  const scene = SCENES[4]!;
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <ProgressiveImage alt="" width={4} height={3} placeholder={tinyPreview(scene)} radius="xl" />
    </div>
  );
}

/** A feed of photos arriving at different speeds: nothing jumps, every tile holds its space. */
function FeedDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {SCENES.slice(0, 6).map((scene, i) => (
          <FeedTile key={scene.name} scene={scene} delayMs={500 + ((i * 731) % 2400)} run={run} />
        ))}
      </div>
      <Button size="sm" variant="ghost" tone="neutral" className="self-start" onClick={() => setRun((n) => n + 1)}>
        Reload feed
      </Button>
    </div>
  );
}

function FeedTile({ scene, delayMs, run }: { scene: Scene; delayMs: number; run: number }) {
  const src = useDelayedSrc(landscape(scene, 7, 600, 600), delayMs, run);
  return <ProgressiveImage src={src} alt={scene.name} width={1} height={1} placeholder={tinyPreview(scene)} color={scene.sky[1]} />;
}

/** A broken URL: a calm message with Retry instead of the browser's broken-image icon. */
function ErrorDemo() {
  return (
    <div className="mx-auto w-full max-w-sm">
      <ProgressiveImage src="data:image/png;base64,broken" alt="Team offsite photo" width={16} height={9} color="var(--pui-muted)" errorLabel="This photo didn't load" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ProgressiveImage\n  src={photo.url}\n  alt={photo.alt}\n  width={photo.width}\n  height={photo.height}\n  placeholder={photo.thumbDataUrl} // 16-32 px preview, or use color={photo.dominantColor}${props.fit !== "cover" ? `\n  fit="${props.fit}"` : ""}${props.radius !== "md" ? `\n  radius="${props.radius}"` : ""}${props.caption ? "\n  caption={photo.title}" : ""}\n/>`,
  propsTable: propDocs<ProgressiveImageProps>()([
    { name: "src", type: "string", description: "Full image. Left out, the placeholder keeps showing." },
    { name: "alt", type: "string", description: "Required. \"\" marks the image as decorative." },
    { name: "width", type: "number", description: "Intrinsic width; with height it sets the aspect ratio so the layout never shifts." },
    { name: "height", type: "number", description: "Intrinsic height." },
    { name: "srcSet", type: "string", description: "Passed to the img for responsive sources." },
    { name: "sizes", type: "string", description: "Passed to the img with srcSet." },
    { name: "placeholder", type: "string", description: "A tiny preview URL shown blurred until the full image has loaded." },
    { name: "color", type: "string", description: "Background color while loading, e.g. the dominant color." },
    { name: "fit", type: '"cover" | "contain"', default: '"cover"', description: "object-fit of the image." },
    { name: "loading", type: '"lazy" | "eager"', default: '"lazy"', description: "Native lazy loading." },
    { name: "radius", type: '"none" | "md" | "xl"', default: '"md"', description: "Corner radius." },
    { name: "caption", type: "ReactNode", description: "Caption over a soft gradient at the bottom." },
    { name: "errorLabel", type: "string", default: '"Couldn\'t load image"', description: "Error message." },
    { name: "retryLabel", type: "string", default: '"Retry"', description: "Retry button copy." },
    { name: "onStateChange", type: "(state) => void", description: "loading, loaded or error." },
  ]),
  a11y: [
    'The box is role="img" with the alt text and aria-busy while loading, so it is announced once whatever layer is showing; alt="" makes it decorative.',
    'A failed load announces the error with role="alert" and offers a Retry button.',
  ],
  reducedMotion: "The image fades in without the blur and scale settle, and the loading shimmer is off.",
  examples: [
    { title: "Photo feed", description: "Six tiles arriving at different speeds, each holding its space.", Demo: FeedDemo },
    { title: "Failed load", description: "A broken URL shows a calm message and Retry.", Demo: ErrorDemo },
  ],
};

export default item;
