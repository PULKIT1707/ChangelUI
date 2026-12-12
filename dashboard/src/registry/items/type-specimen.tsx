import { TypeSpecimen, type TypeSpecimenProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { family: "sans" | "serif" | "mono"; variable: boolean; columns: number };
const defaults: DemoProps = { family: "sans", variable: true, columns: 12 };
const FAMILIES = {
  sans: { family: "ui-sans-serif, system-ui, sans-serif", name: "System Sans", note: "The UI font of this device" },
  serif: { family: "Georgia, 'Times New Roman', serif", name: "Georgia", note: "Classic screen serif" },
  mono: { family: "ui-monospace, 'SF Mono', Menlo, monospace", name: "System Mono", note: "For code and numbers" },
} as const;
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "family", label: "Typeface", options: ["sans", "serif", "mono"] },
  { type: "boolean", prop: "variable", label: "Weight slider" },
  { type: "number", prop: "columns", label: "Grid columns", min: 4, max: 16, step: 1 },
];
function Preview({ props }: { props: DemoProps }) {
  const f = FAMILIES[props.family];
  return <TypeSpecimen key={props.family} {...f} variable={props.variable} columns={props.columns} className="max-w-2xl" />;
}
function Mini() {
  return <TypeSpecimen name="Sans" glyphs="AaBb12" columns={6} weights={[400, 700]} className="pointer-events-none w-72 origin-top-left scale-[0.6]" />;
}
function NumbersDemo() {
  return (
    <TypeSpecimen
      family="ui-monospace, 'SF Mono', Menlo, monospace"
      name="Tabular figures"
      note="Check digits line up before you ship a pricing table"
      sample="$1,234.50  $9,870.00  $  411.11"
      glyphs="0123456789$€£%.,+-"
      columns={9}
      weights={[400, 600]}
      className="max-w-lg"
    />
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<TypeSpecimen\n  family="${FAMILIES[p.family].family.replace(/"/g, "'")}"\n  name="${FAMILIES[p.family].name}"${p.variable ? "\n  variable" : ""}${p.columns !== 10 ? `\n  columns={${p.columns}}` : ""}\n/>`,
  propsTable: propDocs<TypeSpecimenProps>()([
    { name: "family", type: "string", default: '"inherit"', description: "CSS font-family the specimen shows." },
    { name: "name", type: "string", default: '"Sans"', description: "Display name of the typeface." },
    { name: "note", type: "ReactNode", description: "Line under the name (foundry, licence, use)." },
    { name: "sample", type: "string", default: "a pangram", description: "Starting text of the editable sample." },
    { name: "weights", type: "readonly number[]", default: "[300, 400, 600, 800]", description: "Quick weight picks." },
    { name: "defaultWeight", type: "number", default: "400", description: "Starting weight." },
    { name: "variable", type: "boolean", default: "false", description: "Continuous weight slider for variable fonts." },
    { name: "glyphs", type: "string", default: "A-Z a-z 0-9 & ? ! @ # %", description: "Characters in the glyph grid." },
    { name: "columns", type: "number", default: "10", description: "Glyph grid columns (4 to 16)." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Copy button, sample, weights, slider, then the glyph grid (one stop)" },
    { keys: "Arrow keys", action: "Move through the glyph grid; the glyph shows large" },
    { keys: "Home / End", action: "First or last glyph" },
  ],
  a11y: [
    "An article named by the typeface; weight picks are toggle buttons with aria-pressed.",
    "The glyph grid is one tab stop with roving focus; each glyph button names its code point.",
    "The large glyph's code point is announced politely, and the copy result is a status message.",
  ],
  reducedMotion: "The large glyph swaps without the pop.",
  examples: [{ title: "Checking figures", description: "A mono specimen limited to digits and currency marks.", Demo: NumbersDemo }],
};
export default item;
