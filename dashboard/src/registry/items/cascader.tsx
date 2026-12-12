import { Cascader, type CascaderOption, type CascaderProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  searchable: boolean;
  separator: string;
  disabled: boolean;
};

const defaults: DemoProps = { searchable: true, separator: " / ", disabled: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "searchable", label: "Searchable" },
  { type: "select", prop: "separator", label: "Separator", options: [" / ", " › ", " · "] },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const city = (value: string, label: string): CascaderOption => ({ value, label });

const regions: CascaderOption[] = [
  {
    value: "eu",
    label: "Europe",
    children: [
      { value: "pt", label: "Portugal", children: [city("lis", "Lisbon"), city("opo", "Porto"), city("fao", "Faro")] },
      { value: "de", label: "Germany", children: [city("ber", "Berlin"), city("muc", "Munich"), city("ham", "Hamburg")] },
      { value: "fr", label: "France", children: [city("par", "Paris"), city("lyo", "Lyon")] },
      { value: "nl", label: "Netherlands", children: [city("ams", "Amsterdam"), city("rtm", "Rotterdam")] },
    ],
  },
  {
    value: "na",
    label: "North America",
    children: [
      { value: "us", label: "United States", children: [city("nyc", "New York"), city("sfo", "San Francisco"), city("aus", "Austin")] },
      { value: "ca", label: "Canada", children: [city("yto", "Toronto"), city("yvr", "Vancouver")] },
    ],
  },
  {
    value: "ap",
    label: "Asia Pacific",
    children: [
      { value: "jp", label: "Japan", children: [city("tyo", "Tokyo"), city("osa", "Osaka")] },
      { value: "sg", label: "Singapore", children: [city("sin", "Singapore")] },
      { value: "au", label: "Australia", children: [city("syd", "Sydney"), city("mel", "Melbourne")] },
    ],
  },
  { value: "sa", label: "South America", disabled: true },
];

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<string[]>(["eu", "pt", "lis"]);
  return (
    <div className="flex h-96 w-full max-w-xl flex-col gap-2">
      <span className="text-sm font-medium text-pui-foreground">Office location</span>
      <Cascader
        label="Office location"
        options={regions}
        value={value}
        onValueChange={setValue}
        levelLabels={["Region", "Country", "City"]}
        searchable={props.searchable}
        separator={props.separator}
        disabled={props.disabled}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">Value: {JSON.stringify(value)}</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <Cascader options={regions} defaultValue={["ap", "jp", "tyo"]} />
    </div>
  );
}

const categories: CascaderOption[] = [
  {
    value: "hw",
    label: "Hardware",
    children: [
      { value: "laptop", label: "Laptops" },
      { value: "monitor", label: "Monitors" },
      { value: "periph", label: "Peripherals", children: [{ value: "kb", label: "Keyboards" }, { value: "mouse", label: "Mice" }] },
    ],
  },
  { value: "sw", label: "Software", children: [{ value: "lic", label: "Licenses" }, { value: "saas", label: "SaaS seats" }] },
  { value: "travel", label: "Travel" },
];

/** Mixed depths: leaves can sit at any level. */
function CategoryDemo() {
  return (
    <div className="flex h-72 w-full max-w-sm flex-col gap-2">
      <span className="text-sm font-medium text-pui-foreground">Expense category</span>
      <Cascader label="Expense category" options={categories} placeholder="Pick a category" separator=" › " />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<Cascader\n  label="Office location"\n  options={regions}\n  value={path}\n  onValueChange={setPath}\n  levelLabels={["Region", "Country", "City"]}${props.searchable ? "" : "\n  searchable={false}"}${props.separator !== " / " ? `\n  separator="${props.separator}"` : ""}${props.disabled ? "\n  disabled" : ""}\n/>`,
  propsTable: propDocs<CascaderProps>()([
    { name: "options", type: "CascaderOption[]", description: "{ value, label, children?, disabled? }; leaves can sit at any depth." },
    { name: "value", type: "string[]", description: "Controlled selected path, root first." },
    { name: "defaultValue", type: "string[]", default: "[]", description: "Uncontrolled start." },
    { name: "onValueChange", type: "(path: string[]) => void", description: "Fires when a leaf is chosen." },
    { name: "levelLabels", type: "string[]", description: "Names each column for screen readers." },
    { name: "label", type: "string", default: '"Choose an option"', description: "Trigger and panel name." },
    { name: "placeholder", type: "string", default: '"Select…"', description: "Shown when nothing is selected." },
    { name: "searchable", type: "boolean", default: "true", description: "Search field that matches every full path." },
    { name: "separator", type: "string", default: '" / "', description: "Joins labels in the trigger and results." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables the trigger." },
  ]),
  keyboard: [
    { keys: "↓ / ↑", action: "Open from the trigger; move within a column" },
    { keys: "→ / ←", action: "Open the child column / go back to the parent" },
    { keys: "Enter", action: "Choose a leaf (or open a branch); in search, choose the highlighted path" },
    { keys: "Escape", action: "Clear the search, then close and return focus to the trigger" },
  ],
  a11y: [
    "The trigger reads the full path, e.g. “Office location: Europe / Portugal / Lisbon”.",
    "Each column is a listbox named by levelLabels, and search is a combobox with aria-activedescendant.",
    "Disabled branches stay visible but can't be chosen.",
  ],
  reducedMotion: "The panel appears without scaling or sliding.",
  examples: [{ title: "Mixed depths", description: "Leaves at levels one, two and three.", Demo: CategoryDemo }],
};

export default item;
