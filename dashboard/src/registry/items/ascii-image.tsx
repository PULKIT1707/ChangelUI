import { AsciiImage, type AsciiImageProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { pattern: string; density: number; animated: boolean; interactive: boolean; invert: boolean; charset: string };
const defaults: DemoProps = { pattern: "orb", density: 9, animated: true, interactive: true, invert: false, charset: " .:-=+*#%@" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "pattern", label: "Pattern", options: ["orb", "waves", "rings", "image"] },
  { type: "number", prop: "density", label: "Cell (px)", min: 5, max: 18, step: 1 },
  { type: "boolean", prop: "animated", label: "Shimmer" },
  { type: "boolean", prop: "interactive", label: "Pointer ripple" },
  { type: "boolean", prop: "invert", label: "Invert" },
  { type: "text", prop: "charset", label: "Charset", maxLength: 24 },
];

// A small inline SVG "photo" (mountain at dusk) so the demo needs no network or asset.
const MOUNTAIN = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><radialGradient id="s" cx="0.7" cy="0.3" r="0.6"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#222"/></radialGradient></defs><rect width="320" height="180" fill="url(#s)"/><circle cx="224" cy="54" r="22" fill="#fff"/><path d="M0 150 L70 70 L120 120 L180 50 L260 140 L320 100 L320 180 L0 180Z" fill="#555"/><path d="M0 170 L90 120 L160 160 L240 110 L320 160 L320 180 L0 180Z" fill="#111"/></svg>`,
)}`;

function Preview({ props }: { props: DemoProps }) {
  const image = props.pattern === "image";
  return (
    <AsciiImage
      alt={image ? "Mountains at dusk drawn in ASCII characters" : `ASCII ${props.pattern} pattern`}
      src={image ? MOUNTAIN : undefined}
      pattern={image ? "orb" : (props.pattern as AsciiImageProps["pattern"])}
      density={props.density}
      animated={props.animated}
      interactive={props.interactive}
      invert={props.invert}
      charset={props.charset || undefined}
      className="max-w-3xl rounded-pui-xl border border-pui-border bg-pui-surface"
    />
  );
}

function Mini() {
  return <AsciiImage alt="" aria-hidden="true" density={6} interactive={false} className="w-48" />;
}

/** 404 hero with glyph art behind the copy. */
function NotFoundDemo() {
  return (
    <div className="relative w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
      <AsciiImage alt="" aria-hidden="true" pattern="rings" density={8} className="absolute inset-0 aspect-auto h-full text-pui-muted-foreground" />
      <div className="relative flex flex-col items-center gap-2 px-6 py-16 text-center">
        <span className="font-mono text-5xl font-bold text-pui-foreground">404</span>
        <p className="m-0 max-w-xs rounded-pui-md bg-pui-background/80 px-2 text-sm text-pui-muted-foreground">This page drifted off. Try the search, or head back home.</p>
      </div>
    </div>
  );
}

/** Image source with a custom charset. */
function ImageDemo() {
  return (
    <figure className="m-0 flex w-full flex-col gap-2">
      <AsciiImage alt="Mountains at dusk drawn in ASCII characters" src={MOUNTAIN} density={7} charset=" .,:;ox%#@" className="rounded-pui-lg bg-pui-surface" />
      <figcaption className="text-xs text-pui-muted-foreground">Rendered from a 2 KB inline SVG.</figcaption>
    </figure>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<AsciiImage\n  ${props.pattern === "image" ? 'src="/hero.jpg"' : `pattern="${props.pattern}"`}\n  alt="Describe the picture"${props.density !== 9 ? `\n  density={${props.density}}` : ""}${props.animated ? "" : "\n  animated={false}"}${props.interactive ? "" : "\n  interactive={false}"}${props.invert ? "\n  invert" : ""}\n  className="rounded-xl"\n/>`,
  propsTable: propDocs<AsciiImageProps>()([
    { name: "alt", type: "string", required: true, description: "Description of the picture (the root is role=img)." },
    { name: "src", type: "string", description: "Image URL (same-origin or CORS). Without it the pattern is drawn." },
    { name: "pattern", type: '"orb" | "waves" | "rings"', default: '"orb"', description: "Built-in luminance pattern." },
    { name: "density", type: "number", default: "9", description: "Cell width in px." },
    { name: "charset", type: "string", default: '" .:-=+*#%@"', description: "Glyphs from darkest to brightest." },
    { name: "animated", type: "boolean", default: "true", description: "Gentle shimmer over time." },
    { name: "interactive", type: "boolean", default: "true", description: "Ripple that follows a mouse or pen." },
    { name: "invert", type: "boolean", default: "false", description: "Swap dark and bright." },
    { name: "accent", type: "string", default: "primary token", description: "Color of the brightest glyphs." },
    { name: "fps", type: "number", default: "30", description: "Frame cap." },
  ]),
  a11y: [
    'The root is role="img" with your alt; the canvas is aria-hidden.',
    "Glyph colors follow the text color class, so light and dark themes just work.",
  ],
  reducedMotion: "One still frame: no shimmer and no pointer ripple.",
  examples: [
    { title: "404 hero", description: "Decorative rings behind a message.", Demo: NotFoundDemo, wide: true },
    { title: "From an image", description: "An inline SVG drawn as glyphs.", Demo: ImageDemo },
  ],
};
export default item;
