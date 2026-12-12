import { SlugInput, type SlugInputProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  prefix: string;
  availability: boolean;
  maxLength: number;
};
const defaults: DemoProps = { prefix: "acme.com/blog/", availability: true, maxLength: 60 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "prefix", label: "Prefix", maxLength: 40 },
  { type: "boolean", prop: "availability", label: "Check availability" },
  { type: "number", prop: "maxLength", label: "Max length", min: 12, max: 80, step: 4 },
];

const TAKEN = new Set(["hello-world", "pricing", "launch-week", "launch-week-2", "about"]);
const fakeCheck = (slug: string) => new Promise<boolean>((resolve) => setTimeout(() => resolve(!TAKEN.has(slug)), 450));

function Preview({ props }: { props: DemoProps }) {
  const [title, setTitle] = useState("Launch week: what we shipped");
  const [slug, setSlug] = useState("");
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-pui-lg border border-pui-border bg-pui-surface p-5 shadow-pui-sm">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-pui-foreground">
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-10 rounded-pui-md border border-pui-input bg-pui-background px-3 font-normal text-pui-foreground outline-hidden focus-visible:border-pui-ring"
        />
      </label>
      <SlugInput source={title} onValueChange={setSlug} prefix={props.prefix || undefined} check={props.availability ? fakeCheck : undefined} maxLength={props.maxLength} />
      <p className="m-0 text-xs text-pui-muted-foreground">
        Saved slug: <code className="font-mono text-pui-foreground">{slug || "—"}</code>. Try a title of “Launch week” or “Pricing” to hit a taken slug.
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <SlugInput source="Hello there, friends" prefix="acme.com/" />
    </div>
  );
}

/** A slug edited by hand stays put; Sync with title relinks it. */
function ManualDemo() {
  return <SlugInput label="Handle" source="Ada Lovelace" defaultValue="ada" prefix="@" />;
}

/** Product pages under a store path. */
function StoreDemo() {
  return <SlugInput label="Product URL" source="Café Crème — 250 g bag" prefix="shop.example/p/" check={fakeCheck} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<SlugInput\n  source={title}\n  onValueChange={setSlug}${props.prefix ? `\n  prefix="${props.prefix}"` : ""}${props.availability ? "\n  check={(slug) => api.isSlugFree(slug)}" : ""}${props.maxLength === 60 ? "" : `\n  maxLength={${props.maxLength}}`}\n/>`,
  propsTable: propDocs<SlugInputProps>()([
    { name: "source", type: "string", description: "The title the slug follows while synced." },
    { name: "value", type: "string", description: "Controlled slug once it's edited by hand." },
    { name: "defaultValue", type: "string", description: "Initial slug; a value that differs from the title starts unsynced." },
    { name: "onValueChange", type: "(slug: string) => void", description: "Called whenever the slug changes, including while synced." },
    { name: "prefix", type: "string", description: "Shown before the slug, e.g. the site path." },
    { name: "check", type: "(slug) => boolean | Promise<boolean>", description: "Resolves true when the slug is free; enables the status and a suggestion." },
    { name: "debounce", type: "number", default: "350", description: "Milliseconds to wait after typing before checking." },
    { name: "maxLength", type: "number", default: "60", description: "Longest slug allowed." },
    { name: "label", type: "string", default: '"URL"', description: "Visible label." },
    { name: "name", type: "string", description: "Form field name." },
    { name: "disabled", type: "boolean", description: "Disables the field." },
  ]),
  keyboard: [{ keys: "Tab", action: "Move between Sync with title, the field and Use <suggestion>" }],
  a11y: [
    "The field is labelled and described by a status region that announces Checking, Available or Already in use.",
    "Sync with title is a toggle button with aria-pressed.",
    "A taken or empty slug sets aria-invalid.",
  ],
  reducedMotion: "The status icon swaps without scaling; the checking ring doesn't spin.",
  examples: [
    { title: "Edited by hand", description: "Starts unsynced because the default differs from the title.", Demo: ManualDemo },
    { title: "Accents and symbols", description: "“Café Crème — 250 g” becomes cafe-creme-250-g-bag.", Demo: StoreDemo },
  ],
};
export default item;
