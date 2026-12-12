import { WordCloud, type WordCloudDatum, type WordCloudProps } from "changelui";
import { mulberry32 } from "@pui-src/lib/random";
import { useState } from "react";
import { ChartDemo } from "../../components/chart-demo";
import { useSeed } from "../../lib/chart-data";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { rotate: NonNullable<WordCloudProps["rotate"]>; minFont: number; maxFont: number; seed: string; byTheme: boolean };
const defaults: DemoProps = { rotate: "none", minFont: 13, maxFont: 54, seed: "cloud", byTheme: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "rotate", label: "Rotation", options: ["none", "mixed"] },
  { type: "number", prop: "minFont", label: "Min font", min: 8, max: 20, step: 1 },
  { type: "number", prop: "maxFont", label: "Max font", min: 28, max: 80, step: 2 },
  { type: "text", prop: "seed", label: "Layout seed", maxLength: 20 },
  { type: "boolean", prop: "byTheme", label: "Color by sentiment" },
];

const TERMS: [string, number, "Praise" | "Problem" | "Request"][] = [
  ["fast shipping", 96, "Praise"],
  ["easy setup", 74, "Praise"],
  ["battery life", 68, "Problem"],
  ["dark mode", 52, "Request"],
  ["support", 49, "Praise"],
  ["price", 44, "Problem"],
  ["sync", 38, "Problem"],
  ["design", 35, "Praise"],
  ["offline", 31, "Request"],
  ["widgets", 27, "Request"],
  ["login bug", 25, "Problem"],
  ["export", 22, "Request"],
  ["onboarding", 20, "Praise"],
  ["notifications", 18, "Problem"],
  ["calendar", 16, "Request"],
  ["speed", 15, "Praise"],
  ["pairing", 13, "Problem"],
  ["family plan", 12, "Request"],
  ["quality", 11, "Praise"],
  ["shortcuts", 10, "Request"],
  ["refund", 9, "Problem"],
  ["fonts", 8, "Request"],
  ["packaging", 7, "Praise"],
  ["tablet", 6, "Request"],
];
const SENTIMENT: Record<string, string> = { Praise: "var(--pui-success)", Problem: "var(--pui-danger)", Request: "var(--pui-chart-2)" };

function reviews(seed: number, byTheme: boolean): WordCloudDatum[] {
  const rand = mulberry32(seed * 104729 + 11);
  return TERMS.map(([text, v, group]) => ({
    text,
    value: Math.max(3, Math.round(v * (0.6 + rand() * 0.8))),
    group,
    color: byTheme ? SENTIMENT[group] : undefined,
  }));
}

function Preview({ props }: { props: DemoProps }) {
  const [seed, randomize] = useSeed(1);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <ChartDemo onRandomize={randomize} hint="Hover or Tab to a word for its count; arrow keys move between words. Click one to filter.">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
        <WordCloud
          title="What customers mention"
          description="1,284 app store reviews, last 90 days"
          data={reviews(seed, props.byTheme)}
          rotate={props.rotate}
          minFont={props.minFont}
          maxFont={props.maxFont}
          seed={props.seed || "cloud"}
          selected={picked}
          onSelect={(d) => setPicked((p) => (p === d.text ? null : d.text))}
        />
        <p className="m-0 text-xs text-pui-muted-foreground">
          {picked ? (
            <>
              Showing reviews that mention <strong className="text-pui-foreground">{picked}</strong>.{" "}
              <button type="button" onClick={() => setPicked(null)} className="cursor-pointer underline">
                Clear
              </button>
            </>
          ) : (
            "No filter."
          )}
        </p>
      </div>
    </ChartDemo>
  );
}

function Mini() {
  return (
    <WordCloud
      data={[
        { text: "fast", value: 9 },
        { text: "easy", value: 6 },
        { text: "bug", value: 4 },
        { text: "price", value: 3 },
        { text: "sync", value: 2 },
      ]}
      width={200}
      height={110}
      minFont={11}
      maxFont={34}
      animation="never"
      className="w-36 [&>div:first-of-type]:hidden"
    />
  );
}

/** Search queries with no results, mixed rotation to pack tighter. */
function SearchDemo() {
  const data: WordCloudDatum[] = [
    ["invoice pdf", 58],
    ["dark theme", 41],
    ["api key", 37],
    ["sso", 33],
    ["webhooks", 29],
    ["csv import", 24],
    ["2fa", 21],
    ["audit log", 18],
    ["slack", 16],
    ["zapier", 13],
    ["roles", 11],
    ["sandbox", 9],
    ["gdpr", 8],
    ["timezone", 7],
    ["ics", 6],
  ].map(([text, value]) => ({ text: String(text), value: Number(value) }));
  return (
    <div className="w-full max-w-xl">
      <WordCloud title="Searches with zero results" description="Help center, this week" data={data} rotate="mixed" seed="search" unit="searches" height={260} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<WordCloud\n  title="What customers mention"\n  data={[{ text: "fast shipping", value: 96, group: "Praise" }, …]}${p.rotate !== "none" ? `\n  rotate="${p.rotate}"` : ""}${p.minFont !== 13 ? `\n  minFont={${p.minFont}}` : ""}${p.maxFont !== 54 ? `\n  maxFont={${p.maxFont}}` : ""}${p.seed !== "cloud" ? `\n  seed="${p.seed}"` : ""}\n  onSelect={(word) => setFilter(word.text)}\n/>`,
  propsTable: propDocs<WordCloudProps>()([
    { name: "data", type: "WordCloudDatum[]", description: "{ text, value, key?, group?, color? } per term." },
    { name: "width", type: "number", default: "640", description: "Layout width in SVG units; scales to the container." },
    { name: "height", type: "number", default: "320", description: "Layout height in SVG units." },
    { name: "minFont", type: "number", default: "13", description: "Smallest font size." },
    { name: "maxFont", type: "number", default: "54", description: "Largest font size." },
    { name: "rotate", type: '"none" | "mixed"', default: '"none"', description: "Turn some words vertical to pack tighter." },
    { name: "seed", type: "string", default: '"cloud"', description: "Layout seed; same seed, same cloud on server and client." },
    { name: "onSelect", type: "(datum, index) => void", description: "Click, Enter or Space on a word." },
    { name: "selected", type: "string | null", description: "Highlighted word (key or text)." },
    { name: "unit", type: "string", default: '"mentions"', description: "Noun for counts." },
    { name: "format", type: "NumberFormat", description: "Count format." },
    { name: "title", type: "ReactNode", description: "Chart title." },
    { name: "description", type: "ReactNode", description: "Subtitle." },
    { name: "animation", type: '"auto" | "always" | "never"', default: '"auto"', description: "Entrance policy." },
  ]),
  a11y: [
    "The cloud is a list: one Tab stop, arrow keys, Home and End move between words; each word announces its count.",
    "A sr-only summary and data table list every term, including those too small to fit.",
  ],
  reducedMotion: "Words appear in place without the pop.",
  examples: [{ title: "Zero-result searches", description: "Mixed rotation, single color.", Demo: SearchDemo }],
};
export default item;
