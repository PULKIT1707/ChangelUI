import { Badge, CubeCarousel, type CubeCarouselProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { width: number; height: number; faces: "3" | "4" | "5" | "6"; controls: boolean };
const defaults: DemoProps = { width: 320, height: 220, faces: "4", controls: true };
const controlSpecs: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "width", label: "Width", min: 200, max: 440, step: 10 },
  { type: "number", prop: "height", label: "Height", min: 140, max: 320, step: 10 },
  { type: "select", prop: "faces", label: "Faces", options: ["3", "4", "5", "6"] },
  { type: "boolean", prop: "controls", label: "Controls" },
];

const FEATURES = [
  { tag: "Sync", title: "Real-time sync", body: "Edits land on every device in under 100 ms.", tone: "primary" },
  { tag: "Offline", title: "Works offline", body: "Keep writing on a plane; changes merge when you land.", tone: "success" },
  { tag: "Share", title: "One-click sharing", body: "Invite by link with view, comment or edit access.", tone: "info" },
  { tag: "Secure", title: "End-to-end encrypted", body: "Your keys never leave your devices.", tone: "warning" },
  { tag: "API", title: "Open API", body: "Automate anything with webhooks and a typed SDK.", tone: "neutral" },
  { tag: "Help", title: "Human support", body: "Real people reply within an hour, every day.", tone: "danger" },
] as const;

function FeatureFace({ f, i }: { f: (typeof FEATURES)[number]; i: number }) {
  return (
    <div className="flex h-full flex-col justify-between p-6">
      <div className="flex items-center justify-between">
        <Badge tone={f.tone}>{f.tag}</Badge>
        <span className="text-xs tabular-nums text-pui-muted-foreground">0{i + 1}</span>
      </div>
      <div>
        <p className="m-0 font-pui-display text-2xl font-semibold text-pui-foreground">{f.title}</p>
        <p className="m-0 mt-2 text-sm text-pui-muted-foreground">{f.body}</p>
      </div>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const n = Number(props.faces);
  return (
    <div className="grid min-h-96 w-full place-items-center py-6">
      <CubeCarousel width={props.width} height={props.height} controls={props.controls} label="Product features">
        {FEATURES.slice(0, n).map((f, i) => (
          <FeatureFace key={f.tag} f={f} i={i} />
        ))}
      </CubeCarousel>
    </div>
  );
}

const PHOTOS = [
  { title: "Lisbon", tint: "absolute inset-0 opacity-70 bg-pui-chart-1" },
  { title: "Kyoto", tint: "absolute inset-0 opacity-70 bg-pui-chart-2" },
  { title: "Oaxaca", tint: "absolute inset-0 opacity-70 bg-pui-chart-3" },
  { title: "Reykjavík", tint: "absolute inset-0 opacity-70 bg-pui-chart-4" },
];

function TravelDemo() {
  return (
    <div className="dark grid w-full place-items-center rounded-pui-xl bg-pui-background py-8">
      <CubeCarousel width={260} height={180} label="Destinations">
        {PHOTOS.map((p) => (
          <div key={p.title} className="relative flex h-full items-end p-4">
            <div aria-hidden="true" className={p.tint} />
            <p className="relative m-0 font-pui-display text-xl font-bold text-pui-foreground">{p.title}</p>
          </div>
        ))}
      </CubeCarousel>
    </div>
  );
}

function Mini() {
  return (
    <div className="pointer-events-none grid h-24 w-56 place-items-center">
      <CubeCarousel width={120} height={72} controls={false} defaultIndex={0}>
        {FEATURES.slice(0, 4).map((f) => (
          <div key={f.tag} className="grid h-full place-items-center text-xs font-semibold text-pui-foreground">
            {f.title}
          </div>
        ))}
      </CubeCarousel>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls: controlSpecs,
  snippet: ({ faces, ...props }) =>
    toJsx(
      "CubeCarousel",
      props,
      { width: 320, height: 220, controls: true },
      `{features.slice(0, ${faces}).map((f) => <FeatureFace key={f.id} {...f} />)}`,
    ),
  propsTable: propDocs<CubeCarouselProps>()([
    { name: "children", type: "ReactNode", description: "One face per child; 4 make a cube, other counts a prism." },
    { name: "index", type: "number", description: "Controlled face index." },
    { name: "defaultIndex", type: "number", default: "0", description: "Initial face when uncontrolled." },
    { name: "onIndexChange", type: "(index: number) => void", description: "Called when the face changes." },
    { name: "width", type: "number", default: "320", description: "Face width in px." },
    { name: "height", type: "number", default: "220", description: "Face height in px." },
    { name: "label", type: "string", default: '"Showcase"', description: "Accessible name of the carousel." },
    { name: "controls", type: "boolean", default: "true", description: "Previous/next buttons and dots." },
    { name: "prevLabel", type: "string", default: '"Previous face"', description: "Label of the previous button." },
    { name: "nextLabel", type: "string", default: '"Next face"', description: "Label of the next button." },
  ]),
  keyboard: [
    { keys: "← / →", action: "Turn to the previous / next face" },
    { keys: "Home / End", action: "First / last face" },
  ],
  a11y: [
    "role=region with aria-roledescription=carousel; each face is a labelled slide group.",
    "Faces turned away are aria-hidden; a polite live region announces the active face.",
    "Swipe left or right on touch screens.",
  ],
  reducedMotion: "Faces switch instantly without rotating.",
  examples: [{ title: "Destinations", description: "A small cube of photo-style faces in dark mode.", Demo: TravelDemo }],
};
export default item;
