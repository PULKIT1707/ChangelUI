import { RotaryKnob, type RotaryKnobProps } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  size: NonNullable<RotaryKnobProps["size"]>;
  tone: NonNullable<RotaryKnobProps["tone"]>;
  bipolar: boolean;
  showRange: boolean;
  ticks: number;
  disabled: boolean;
};
const defaults: DemoProps = { size: "lg", tone: "primary", bipolar: false, showRange: true, ticks: 21, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "success", "warning", "danger", "info", "neutral"] },
  { type: "boolean", prop: "bipolar", label: "Bipolar" },
  { type: "boolean", prop: "showRange", label: "Show range" },
  { type: "number", prop: "ticks", label: "Ticks", min: 0, max: 31, step: 1 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const pan = (v: number) => (v === 0 ? "C" : v < 0 ? `L ${-v}` : `R ${v}`);

const BARS = 18;
function Preview({ props }: { props: DemoProps }) {
  const [volume, setVolume] = useState(64);
  const [balance, setBalance] = useState(0);
  // A level meter shows what the knob does: bars light up with the volume, or lean left and right with the balance.
  const lit = (i: number) => {
    const t = (i + 0.5) / BARS;
    if (!props.bipolar) return t <= volume / 100;
    const b = 0.5 + balance / 100;
    return balance < 0 ? t >= b && t <= 0.5 : t >= 0.5 && t <= b;
  };
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-pui-xl border border-pui-border bg-pui-surface px-6 py-5 text-pui-surface-foreground shadow-pui-sm">
      <div className="flex w-full items-center justify-between text-xs">
        <span className="font-medium text-pui-foreground">Studio monitors</span>
        <span className="text-pui-muted-foreground">Output 1–2</span>
      </div>
      {props.bipolar ? (
        <RotaryKnob key="pan" {...props} label="Balance" min={-50} max={50} value={balance} onValueChange={setBalance} format={pan} />
      ) : (
        <RotaryKnob key="vol" {...props} label="Volume" defaultValue={64} value={volume} onValueChange={setVolume} unit="%" />
      )}
      <div aria-hidden="true" className="flex h-6 w-full items-end gap-1">
        {Array.from({ length: BARS }, (_, i) => (
          <span
            key={i}
            className={`flex-1 rounded-sm transition-colors duration-(--pui-duration-fast) ${lit(i) ? (i >= BARS - 3 && !props.bipolar ? "bg-pui-danger" : i >= BARS - 6 && !props.bipolar ? "bg-pui-warning" : "bg-pui-success") : "bg-pui-muted"}`}
            style={{ height: `${props.bipolar ? 60 + Math.abs(i - (BARS - 1) / 2) * 4 : 30 + (i / (BARS - 1)) * 70}%` }}
          />
        ))}
      </div>
    </div>
  );
}

const hz = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10_000 ? 0 : 1)} kHz` : `${Math.round(v)} Hz`);
function SynthDemo() {
  const [cutoff, setCutoff] = useState(2400);
  const [res, setRes] = useState(35);
  const [drive, setDrive] = useState(6);
  const [p, setP] = useState(-12);
  const [mix, setMix] = useState(80);
  return (
    <div className="flex w-full flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-muted/50 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-pui-foreground">Filter · Channel 2</p>
        <span className="rounded-pui-full bg-pui-success/15 px-2 py-0.5 text-[11px] font-semibold text-pui-success-text">ON</span>
      </div>
      <div className="flex flex-wrap items-end justify-around gap-x-6 gap-y-5">
        <RotaryKnob label="Cutoff" min={20} max={20000} step={10} defaultValue={2400} value={cutoff} onValueChange={setCutoff} format={hz} tone="info" />
        <RotaryKnob label="Resonance" value={res} onValueChange={setRes} defaultValue={35} unit="%" tone="info" />
        <RotaryKnob label="Drive" min={0} max={24} step={0.5} value={drive} onValueChange={setDrive} defaultValue={6} unit=" dB" tone="warning" />
        <RotaryKnob label="Pan" min={-50} max={50} bipolar value={p} onValueChange={setP} format={pan} />
        <RotaryKnob label="Mix" value={mix} onValueChange={setMix} defaultValue={80} unit="%" size="sm" tone="success" />
      </div>
    </div>
  );
}

function ThermostatDemo() {
  const [temp, setTemp] = useState(21.5);
  const current = 19;
  const tone = temp < 19 ? "info" : temp > 24 ? "danger" : "warning";
  const mode = temp > current + 0.4 ? "Heating" : temp < current - 0.4 ? "Cooling" : "Holding";
  return (
    <div className="flex w-full flex-col items-center gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-sm">
      <p className="text-xs font-medium tracking-wide text-pui-muted-foreground uppercase">Living room</p>
      <RotaryKnob label="Target temperature" min={10} max={30} step={0.5} value={temp} onValueChange={setTemp} defaultValue={21.5} unit="°" size="lg" tone={tone} ticks={41} />
      <p className="text-sm text-pui-muted-foreground">
        <span className="font-medium text-pui-foreground">{mode}</span> · now {current}°
      </p>
    </div>
  );
}

function PhotoDemo() {
  const [exposure, setExposure] = useState(0.4);
  const [contrast, setContrast] = useState(10);
  const [saturation, setSaturation] = useState(-20);
  const filter = `brightness(${(2 ** exposure).toFixed(3)}) contrast(${1 + contrast / 100}) saturate(${1 + saturation / 100})`;
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="overflow-hidden rounded-pui-xl border border-pui-border">
        <svg viewBox="0 0 320 150" role="img" aria-label="Mountain lake at sunset, with the adjustments applied" className="block h-auto w-full" style={{ filter }}>
          <defs>
            <linearGradient id="knob-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b4b8f" />
              <stop offset="0.6" stopColor="#e7867a" />
              <stop offset="1" stopColor="#f6c37a" />
            </linearGradient>
            <linearGradient id="knob-lake" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a8697a" />
              <stop offset="1" stopColor="#2c3566" />
            </linearGradient>
          </defs>
          <rect width="320" height="150" fill="url(#knob-sky)" />
          <circle cx="226" cy="84" r="16" fill="#ffe2a8" />
          <path d="M0 98 L58 52 L96 80 L142 34 L196 88 L238 62 L320 100 L320 150 L0 150 Z" fill="#41406d" />
          <path d="M0 108 L70 76 L120 98 L176 70 L250 102 L320 92 L320 150 L0 150 Z" fill="#2b2b52" />
          <rect y="112" width="320" height="38" fill="url(#knob-lake)" />
          <path d="M200 120 h52 M212 128 h30 M220 136 h16" stroke="#ffe2a8" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="flex flex-wrap items-end justify-around gap-4">
        <RotaryKnob label="Exposure" min={-2} max={2} step={0.1} bipolar value={exposure} onValueChange={setExposure} format={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)} EV`} size="md" />
        <RotaryKnob label="Contrast" min={-100} max={100} bipolar value={contrast} onValueChange={setContrast} format={(v) => `${v > 0 ? "+" : ""}${v}`} size="md" />
        <RotaryKnob label="Saturation" min={-100} max={100} bipolar value={saturation} onValueChange={setSaturation} format={(v) => `${v > 0 ? "+" : ""}${v}`} size="md" />
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none flex gap-4">
      <RotaryKnob label="Cutoff" defaultValue={68} unit="%" />
      <RotaryKnob label="Pan" min={-50} max={50} bipolar defaultValue={-18} format={pan} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ size, tone, bipolar, showRange, ticks, disabled }) =>
    toJsx<Record<string, unknown>>(
      "RotaryKnob",
      bipolar
        ? { label: "Balance", min: -50, max: 50, bipolar, size, tone, showRange, ticks, disabled }
        : { label: "Volume", unit: "%", size, tone, showRange, ticks, disabled },
      { size: "md", tone: "primary", showRange: false, ticks: size === "lg" ? 21 : 11, disabled: false } as Record<string, unknown>,
    ).replace(" />", "\n  value={value}\n  onValueChange={setValue}\n/>"),
  propsTable: propDocs<RotaryKnobProps>()([
    { name: "label", type: "ReactNode", required: true, description: "Visible label under the dial; names the slider." },
    { name: "value", type: "number", description: "Controlled value." },
    { name: "defaultValue", type: "number", description: "Initial value (uncontrolled); also the reset target." },
    { name: "onValueChange", type: "(value: number) => void", description: "Every change, including each drag step." },
    { name: "onValueCommit", type: "(value: number) => void", description: "Once per drag, key press, wheel burst or reset." },
    { name: "min", type: "number", default: "0", description: "Lowest value." },
    { name: "max", type: "number", default: "100", description: "Highest value." },
    { name: "step", type: "number", default: "1", description: "Snapping step for drag, keys and wheel." },
    { name: "largeStep", type: "number", default: "range / 10", description: "PageUp and PageDown step." },
    { name: "resetValue", type: "number", description: "Double-click or Delete target. Default defaultValue, the middle (bipolar) or min." },
    { name: "bipolar", type: "boolean", default: "false", description: "Fill from the middle with a soft center detent (pan, balance, exposure)." },
    { name: "sweep", type: "number", default: "270", description: "Degrees between min and max." },
    { name: "ticks", type: "number", default: "11 (lg: 21)", description: "Tick marks around the dial; 0 for none." },
    { name: "format", type: "(value: number) => string", description: "Display and aria-valuetext." },
    { name: "unit", type: "string", default: '""', description: 'Suffix for the default format: "%", " dB", "°".' },
    { name: "showRange", type: "boolean", default: "false", description: "Min and max under the dial." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "56, 80 or 128 px; lg shows the value inside the dial." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Arc and pointer color." },
    { name: "sensitivity", type: "number", default: "220", description: "Pointer pixels for the full range. Shift is 10x finer." },
    { name: "disabled", type: "boolean", default: "false", description: "Not focusable, ignores input." },
    { name: "name", type: "string", description: "Posts the value with a form (hidden input)." },
  ]),
  keyboard: [
    { keys: "↑ / → and ↓ / ←", action: "Step up or down (Shift: 10 steps)" },
    { keys: "PageUp / PageDown", action: "Large step" },
    { keys: "Home / End", action: "Minimum or maximum" },
    { keys: "Delete / Backspace", action: "Reset (double-click with a pointer)" },
    { keys: "Wheel (focused)", action: "Step; the page scrolls normally when the knob is not focused" },
  ],
  a11y: [
    'role="slider" named by the label, with aria-valuemin, aria-valuemax, aria-valuenow and a formatted aria-valuetext ("2.4 kHz", "L 12").',
    "Drag works up and right for clockwise, so it feels right with a mouse, a trackpad and touch; every gesture has a key equivalent.",
    "The wheel only turns a focused knob, so scrolling a page full of knobs never changes a setting by accident.",
  ],
  reducedMotion: "The dial jumps to new values instead of easing there; the drag itself is always direct.",
  examples: [
    { title: "Synth filter", description: "Hz formatting, dB steps, a bipolar pan with a center detent and a small Mix knob.", Demo: SynthDemo, wide: true },
    { title: "Thermostat", description: "Large dial with half-degree steps; the tone follows the target.", Demo: ThermostatDemo },
    { title: "Photo adjustments", description: "Bipolar knobs drive CSS filters on the image live.", Demo: PhotoDemo },
  ],
};
export default item;
