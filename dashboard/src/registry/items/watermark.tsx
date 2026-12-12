import { Watermark, type WatermarkProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { text: string; second: string; rotate: number; opacity: number; fontSize: number; layer: "over" | "under" };
const defaults: DemoProps = { text: "Confidential", second: "dana.r@example.com", rotate: -22, opacity: 0.1, fontSize: 14, layer: "over" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 30 },
  { type: "text", prop: "second", label: "Second line", maxLength: 40 },
  { type: "number", prop: "rotate", label: "Rotate", min: -60, max: 60, step: 1 },
  { type: "number", prop: "opacity", label: "Opacity", min: 0.04, max: 0.4, step: 0.02 },
  { type: "number", prop: "fontSize", label: "Font size", min: 10, max: 28, step: 1 },
  { type: "select", prop: "layer", label: "Layer", options: ["over", "under"] },
];

function Doc() {
  return (
    <article className="flex flex-col gap-3 p-6">
      <p className="m-0 text-xs font-medium uppercase tracking-wide text-pui-muted-foreground">Board memo · Draft 3</p>
      <h3 className="m-0 text-lg font-semibold text-pui-foreground">Q3 hiring plan</h3>
      <p className="m-0 text-sm leading-6 text-pui-muted-foreground">
        We plan to open eight roles next quarter, weighted toward support and platform. The budget assumes a staggered start so
        onboarding load stays under two new people per team per month.
      </p>
      <div className="grid grid-cols-3 gap-2 text-sm">
        {[
          ["Support", "3 roles"],
          ["Platform", "3 roles"],
          ["Design", "2 roles"],
        ].map(([team, n]) => (
          <div key={team} className="rounded-pui-lg border border-pui-border bg-pui-background p-3">
            <p className="m-0 text-xs text-pui-muted-foreground">{team}</p>
            <p className="m-0 font-semibold text-pui-foreground">{n}</p>
          </div>
        ))}
      </div>
      <p className="m-0 text-sm leading-6 text-pui-muted-foreground">
        Select this text: the watermark never gets in the way of copying, clicking or scrolling.
      </p>
    </article>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const lines = [props.text, props.second].filter(Boolean);
  return (
    <Watermark
      text={lines}
      rotate={props.rotate}
      opacity={props.opacity}
      fontSize={props.fontSize}
      layer={props.layer}
      label={`Watermarked: ${lines.join(", ")}`}
      className="w-full max-w-xl overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface"
    >
      <Doc />
    </Watermark>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56">
      <Watermark text="Draft" opacity={0.16} className="h-28 rounded-pui-lg border border-pui-border bg-pui-surface">
        <div className="flex flex-col gap-2 p-3">
          <span className="h-2.5 w-1/2 rounded-pui-sm bg-pui-muted" />
          <span className="h-2.5 w-full rounded-pui-sm bg-pui-muted/70" />
          <span className="h-2.5 w-4/5 rounded-pui-sm bg-pui-muted/70" />
        </div>
      </Watermark>
    </div>
  );
}

function ImageProof() {
  return (
    <Watermark text={["PROOF", "Not for print"]} fontSize={18} opacity={0.35} rotate={-30} gap={[90, 60]} className="w-full max-w-sm overflow-hidden rounded-pui-xl">
      <div
        className="h-56 w-full"
        style={{ background: "linear-gradient(135deg, var(--pui-primary), var(--pui-info) 60%, var(--pui-success))" }}
        role="img"
        aria-label="Sample photo"
      />
    </Watermark>
  );
}

function Under() {
  return (
    <Watermark text="Sample" layer="under" opacity={0.08} fontSize={22} className="w-full max-w-sm rounded-pui-xl border border-pui-border p-4">
      <p className="m-0 text-sm leading-6 text-pui-foreground">
        Under-layer watermarks sit behind text, like a sample invoice. Use “over” when screenshots must keep it.
      </p>
    </Watermark>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<Watermark text={${JSON.stringify([p.text, p.second].filter(Boolean))}}${p.rotate !== -22 ? ` rotate={${p.rotate}}` : ""}${p.opacity !== 0.1 ? ` opacity={${p.opacity}}` : ""}${p.fontSize !== 14 ? ` fontSize={${p.fontSize}}` : ""}${p.layer !== "over" ? ` layer="${p.layer}"` : ""}>\n  <DocumentPreview />\n</Watermark>`,
  propsTable: propDocs<WatermarkProps>()([
    { name: "text", type: "string | string[]", required: true, description: "One line, or several stacked lines per tile." },
    { name: "rotate", type: "number", default: "-22", description: "Tile rotation in degrees." },
    { name: "gap", type: "[number, number]", default: "[140, 96]", description: "Space between tiles (x, y) in px." },
    { name: "fontSize", type: "number", default: "14", description: "Font size in px." },
    { name: "opacity", type: "number", default: "0.1", description: "Ink opacity, 0 to 1." },
    { name: "layer", type: '"over" | "under"', default: '"over"', description: "Draw on top of or behind the content." },
    { name: "label", type: "string", description: "Screen-reader note. Default: the text joined." },
  ]),
  a11y: [
    "The repeated pattern is aria-hidden; one visually hidden note carries the meaning.",
    "pointer-events: none, so links, buttons and text selection underneath keep working.",
  ],
  reducedMotion: "Static by design: nothing animates.",
  examples: [
    { title: "Photo proof", description: "Heavier ink and a tighter grid over imagery.", Demo: ImageProof },
    { title: "Behind the content", description: "layer=\"under\" for sample documents.", Demo: Under },
  ],
};
export default item;
