import { PanZoom, type PanZoomProps } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  wheel: NonNullable<PanZoomProps["wheel"]>;
  minimap: boolean;
  toolbar: boolean;
  minZoom: number;
  maxZoom: number;
  step: number;
};
const defaults: DemoProps = { wheel: "pan", minimap: true, toolbar: true, minZoom: 0.1, maxZoom: 8, step: 1.25 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "wheel", label: "Wheel", options: ["pan", "zoom", "off"] },
  { type: "boolean", prop: "minimap", label: "Minimap" },
  { type: "boolean", prop: "toolbar", label: "Toolbar" },
  { type: "number", prop: "minZoom", label: "Min zoom", min: 0.1, max: 1, step: 0.05 },
  { type: "number", prop: "maxZoom", label: "Max zoom", min: 2, max: 16, step: 1 },
  { type: "number", prop: "step", label: "Step", min: 1.1, max: 2, step: 0.05 },
];

const ROOMS = [
  { x: 20, y: 20, w: 300, h: 220, name: "Open office", seats: 24, tone: "var(--pui-chart-1)" },
  { x: 320, y: 20, w: 200, h: 140, name: "Focus room", seats: 4, tone: "var(--pui-chart-2)" },
  { x: 520, y: 20, w: 260, h: 140, name: "Boardroom", seats: 14, tone: "var(--pui-chart-3)" },
  { x: 320, y: 160, w: 460, h: 80, name: "Corridor", seats: 0, tone: "var(--pui-muted)" },
  { x: 20, y: 240, w: 180, h: 200, name: "Kitchen", seats: 10, tone: "var(--pui-chart-4)" },
  { x: 200, y: 240, w: 240, h: 200, name: "Lounge", seats: 12, tone: "var(--pui-chart-5)" },
  { x: 440, y: 240, w: 160, h: 200, name: "Phone booths", seats: 3, tone: "var(--pui-chart-2)" },
  { x: 600, y: 240, w: 180, h: 200, name: "Studio", seats: 6, tone: "var(--pui-chart-1)" },
];

function FloorPlan() {
  return (
    <svg width={800} height={460} viewBox="0 0 800 460" role="img" aria-label="Floor plan of the third floor">
      <rect x={10} y={10} width={780} height={440} rx={8} fill="var(--pui-background)" stroke="var(--pui-foreground)" strokeWidth={4} />
      {ROOMS.map((r) => (
        <g key={r.name}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={r.tone} fillOpacity={0.18} stroke="var(--pui-border)" strokeWidth={2} />
          <text x={r.x + 12} y={r.y + 24} fontSize={14} fontWeight={600} fill="var(--pui-foreground)">
            {r.name}
          </text>
          {r.seats > 0 ? (
            <text x={r.x + 12} y={r.y + 42} fontSize={11} fill="var(--pui-muted-foreground)">
              {r.seats} seats
            </text>
          ) : null}
          {Array.from({ length: Math.min(r.seats, 12) }, (_, i) => (
            <circle
              key={i}
              cx={r.x + 24 + (i % 6) * 26}
              cy={r.y + 70 + Math.floor(i / 6) * 26}
              r={7}
              fill={r.tone}
              fillOpacity={0.7}
            />
          ))}
        </g>
      ))}
      <text x={400} y={444} textAnchor="middle" fontSize={10} fill="var(--pui-muted-foreground)">
        Level 3 · scale 1:100
      </text>
    </svg>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-2">
      <PanZoom {...props} label="Level 3 floor plan" className="h-96">
        <FloorPlan />
      </PanZoom>
      <p className="m-0 text-xs text-pui-muted-foreground">
        Drag or scroll to pan, Ctrl/Cmd + scroll or pinch to zoom. Focus the surface for + − 0 1 and arrow keys.
      </p>
    </div>
  );
}

const SERVICES = [
  ["Web app", 60, 60],
  ["API gateway", 300, 60],
  ["Auth", 540, 20],
  ["Orders", 540, 120],
  ["Queue", 780, 120],
  ["Billing", 1020, 60],
  ["Search", 540, 220],
  ["Database", 780, 260],
] as const;
const LINKS = [
  [0, 1],
  [1, 2],
  [1, 3],
  [1, 6],
  [3, 4],
  [4, 5],
  [3, 7],
  [6, 7],
] as const;

function ArchitectureDemo() {
  const [zoom, setZoom] = useState(1);
  return (
    <div className="flex w-full flex-col gap-2">
      <PanZoom label="Service architecture" wheel="zoom" onZoomChange={setZoom} className="h-72">
        <svg width={1220} height={340} viewBox="0 0 1220 340" role="img" aria-label="Service architecture diagram">
          {LINKS.map(([a, b]) => {
            const [, ax, ay] = SERVICES[a];
            const [, bx, by] = SERVICES[b];
            return (
              <path
                key={`${a}-${b}`}
                d={`M${ax + 140} ${ay + 28} C${ax + 190} ${ay + 28} ${bx - 50} ${by + 28} ${bx} ${by + 28}`}
                fill="none"
                stroke="var(--pui-muted-foreground)"
                strokeWidth={1.5}
              />
            );
          })}
          {SERVICES.map(([name, x, y], i) => (
            <g key={name}>
              <rect x={x} y={y} width={140} height={56} rx={10} fill="var(--pui-surface)" stroke="var(--pui-border)" strokeWidth={1.5} />
              <circle cx={x + 18} cy={y + 28} r={5} fill={i === 4 ? "var(--pui-warning)" : "var(--pui-success)"} />
              <text x={x + 32} y={y + 33} fontSize={14} fontWeight={600} fill="var(--pui-foreground)">
                {name}
              </text>
            </g>
          ))}
        </svg>
      </PanZoom>
      <p className="m-0 text-xs tabular-nums text-pui-muted-foreground">onZoomChange: {zoom.toFixed(2)}×</p>
    </div>
  );
}

function Mini() {
  return (
    <div className="pointer-events-none h-24 w-56">
      <PanZoom toolbar={false} minimap={false} wheel="off" className="h-24" tabIndex={-1}>
        <FloorPlan />
      </PanZoom>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx("PanZoom", props, defaults, "<img src={floorPlan} alt=\"Level 3 floor plan\" />", controls),
  propsTable: propDocs<PanZoomProps>()([
    { name: "children", type: "ReactNode", description: "The content: an image, SVG, diagram or plan." },
    { name: "minZoom", type: "number", default: "0.1", description: "Lowest zoom level." },
    { name: "maxZoom", type: "number", default: "8", description: "Highest zoom level." },
    { name: "step", type: "number", default: "1.25", description: "Zoom factor per button or key press." },
    { name: "wheel", type: '"pan" | "zoom" | "off"', default: '"pan"', description: "Wheel pans (Ctrl/Cmd zooms), always zooms, or is left to the page." },
    { name: "fitOnMount", type: "boolean", default: "true", description: "Fit the content once measured." },
    { name: "minimap", type: "boolean", default: "true", description: "Clickable minimap (renders the content twice)." },
    { name: "toolbar", type: "boolean", default: "true", description: "Zoom out / level / zoom in / fit toolbar." },
    { name: "label", type: "string", default: '"Zoomable view"', description: "Accessible name of the surface." },
    { name: "onZoomChange", type: "(zoom: number) => void", description: "Called with the zoom level when it changes." },
  ]),
  keyboard: [
    { keys: "+ / −", action: "Zoom in / out around the center" },
    { keys: "0", action: "Fit to view" },
    { keys: "1", action: "Actual size (100%)" },
    { keys: "Arrows (Shift for more)", action: "Pan" },
  ],
  a11y: [
    "Focusable role=application surface with aria-roledescription and aria-keyshortcuts.",
    "Toolbar buttons are labelled; the level button names the current zoom.",
    "The minimap is aria-hidden (a pointer shortcut); everything it does is also on the keyboard.",
  ],
  reducedMotion: "Zoom and pan jump instead of easing.",
  examples: [{ title: "Architecture diagram", description: "Wheel always zooms; onZoomChange drives a readout.", Demo: ArchitectureDemo, wide: true }],
};
export default item;
