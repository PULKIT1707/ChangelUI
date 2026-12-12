import { ByteSizeInput, formatByteSize, type ByteSizeInputProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  base: "1024" | "1000";
  maxGb: number;
  label: string;
};

const defaults: DemoProps = { base: "1024", maxGb: 50, label: "Storage quota" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "base", label: "Base", options: ["1024", "1000"] },
  { type: "number", prop: "maxGb", label: "Max (GB)", min: 1, max: 500, step: 1 },
  { type: "text", prop: "label", label: "Label", maxLength: 40 },
];

function Preview({ props }: { props: DemoProps }) {
  const base = Number(props.base) as 1000 | 1024;
  const max = props.maxGb * base ** 3;
  const [bytes, setBytes] = useState<number | null>(10 * 1024 ** 3);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-pui-lg border border-pui-border bg-pui-surface p-5 shadow-pui-sm">
      <ByteSizeInput label={props.label || undefined} base={base} max={max} value={bytes} onValueChange={setBytes} hint="Type 1.5 GB or pick a unit" />
      <p className="m-0 text-xs text-pui-muted-foreground">
        Saved: <code className="font-mono text-pui-foreground">{bytes === null ? "—" : `${bytes} bytes (${formatByteSize(bytes, base)})`}</code>. Try “2048 MB”, “75 GB” or Arrow Up.
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <ByteSizeInput label="Upload limit" defaultValue={1.5 * 1024 ** 3} max={2 * 1024 ** 3} />
    </div>
  );
}

/** Decimal units for a bandwidth cap, with a floor. */
function DecimalDemo() {
  return <ByteSizeInput label="Monthly transfer" base={1000} defaultValue={250_000_000_000} min={1_000_000_000} max={2_000_000_000_000} />;
}

/** Empty start inside a form; the hidden input posts bytes. */
function FormDemo() {
  return <ByteSizeInput label="Max attachment size" name="maxAttachment" defaultValue={null} max={25 * 1024 ** 2} hint="Up to 25 MiB" />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ByteSizeInput\n  label="${props.label || "Size"}"\n  value={bytes}\n  onValueChange={setBytes}${props.base === "1000" ? "\n  base={1000}" : ""}\n  max={${props.maxGb} * ${props.base} ** 3}\n/>`,
  propsTable: propDocs<ByteSizeInputProps>()([
    { name: "value", type: "number | null", description: "Controlled size in bytes." },
    { name: "defaultValue", type: "number | null", default: "null", description: "Initial size in bytes." },
    { name: "onValueChange", type: "(bytes: number | null) => void", description: "Called on Enter, blur, unit change or arrow keys." },
    { name: "min", type: "number", default: "0", description: "Smallest allowed size in bytes." },
    { name: "max", type: "number", description: "Largest allowed size in bytes; also draws a usage line under the field." },
    { name: "base", type: "1000 | 1024", default: "1024", description: "1024 shows KiB/MiB/GiB, 1000 shows KB/MB/GB. Typed units are read in this base." },
    { name: "label", type: "string", default: '"Size"', description: "Visible label." },
    { name: "hint", type: "string", description: "Helper text when the field is empty." },
    { name: "name", type: "string", description: "Posts the size in bytes through a hidden input." },
    { name: "disabled", type: "boolean", description: "Disables the field." },
  ]),
  keyboard: [
    { keys: "ArrowUp / ArrowDown", action: "Step by 1 in the current unit (Shift: 10)" },
    { keys: "Enter", action: "Commit and tidy the unit" },
    { keys: "Escape", action: "Undo the typing" },
  ],
  a11y: [
    "The field is labelled and described by the bytes or error message.",
    "Out-of-range or unreadable text sets aria-invalid; Use max fixes it in one step.",
    "The unit menu is a native select named Unit.",
  ],
  reducedMotion: "The message swaps without sliding and the usage line resizes without easing.",
  examples: [
    { title: "Decimal units", description: "base={1000} for bandwidth, with a 1 GB floor.", Demo: DecimalDemo },
    { title: "Inside a form", description: "Starts empty and posts bytes as maxAttachment.", Demo: FormDemo },
  ],
};

export default item;
