import { MenuToggle, type MenuToggleProps, type MenuToggleVariant } from "changelui";
import { useId, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { variant: MenuToggleVariant; size: "sm" | "md" | "lg"; showLabel: boolean };
const defaults: DemoProps = { variant: "cross", size: "lg", showLabel: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["cross", "arrow", "minus", "squeeze"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "boolean", prop: "showLabel", label: "Show label" },
];

const LINKS = ["Product", "Pricing", "Customers", "Docs"];

function Preview({ props }: { props: DemoProps }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  return (
    <div className="w-full max-w-md overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
      <div className="flex items-center justify-between border-b border-pui-border px-4 py-2">
        <span className="text-sm font-semibold text-pui-foreground">Northwind</span>
        <MenuToggle open={open} onOpenChange={setOpen} controls={menuId} variant={props.variant} size={props.size} showLabel={props.showLabel} />
      </div>
      <nav id={menuId} aria-label="Site" hidden={!open} className="px-2 py-2">
        <ul className="m-0 flex list-none flex-col p-0">
          {LINKS.map((l) => (
            <li key={l}>
              <a href={`#${l.toLowerCase()}`} onClick={(e) => e.preventDefault()} className="block rounded-pui-md px-3 py-2 text-sm text-pui-foreground no-underline hover:bg-pui-muted">
                {l}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {open ? null : <p className="m-0 px-4 py-6 text-sm text-pui-muted-foreground">Press the menu button to open the site navigation.</p>}
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex gap-3">
      <MenuToggle size="lg" tabIndex={-1} />
      <MenuToggle size="lg" defaultOpen tabIndex={-1} />
    </div>
  );
}

/** All four variants side by side, each with its own state. */
function VariantsDemo() {
  const variants: MenuToggleVariant[] = ["cross", "arrow", "minus", "squeeze"];
  return (
    <div className="flex flex-wrap items-center gap-6">
      {variants.map((v) => (
        <div key={v} className="flex flex-col items-center gap-2">
          <MenuToggle variant={v} size="lg" label={`Menu (${v})`} className="border border-pui-border" />
          <span className="text-xs text-pui-muted-foreground">{v}</span>
        </div>
      ))}
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [open, setOpen] = useState(false);\n\n<MenuToggle\n  open={open}\n  onOpenChange={setOpen}\n  controls="site-menu"${props.variant !== "cross" ? `\n  variant="${props.variant}"` : ""}${props.size !== "md" ? `\n  size="${props.size}"` : ""}${props.showLabel ? "\n  showLabel" : ""}\n/>\n<nav id="site-menu" hidden={!open}>…</nav>`,
  propsTable: propDocs<MenuToggleProps>()([
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial state when uncontrolled." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Fires on press." },
    { name: "variant", type: "\"cross\" | \"arrow\" | \"minus\" | \"squeeze\"", default: "\"cross\"", description: "Shape the lines morph into when open." },
    { name: "size", type: "\"sm\" | \"md\" | \"lg\"", default: "\"md\"", description: "32, 36 or 44px." },
    { name: "label", type: "string", default: "\"Menu\"", description: "Accessible name (or visible text with showLabel)." },
    { name: "controls", type: "string", description: "id of the menu, set as aria-controls." },
    { name: "showLabel", type: "boolean", default: "false", description: "Show the label next to the icon." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Toggle the menu" }],
  a11y: [
    "A real button with aria-expanded and aria-controls; the name stays \"Menu\" so the state is not announced twice.",
    "The icon is decorative; size lg meets the 44px touch target.",
  ],
  reducedMotion: "The lines switch shape instantly.",
  examples: [{ title: "Variants", description: "Cross, arrow, minus and squeeze.", Demo: VariantsDemo }],
};
export default item;
