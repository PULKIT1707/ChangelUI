import { IndexScrubber, type IndexScrubberProps } from "changelui";
import { useMemo, useRef, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { bubble: boolean; skipEmpty: boolean };
const defaults: DemoProps = { bubble: true, skipEmpty: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "bubble", label: "Letter bubble" },
  { type: "boolean", prop: "skipEmpty", label: "Dim empty letters" },
];

const NAMES = [
  "Aaliyah Brooks", "Adrian Castillo", "Amara Okafor", "Ben Hartley", "Bianca Rossi", "Carlos Mendes", "Chloe Park",
  "Daniel Kim", "Dev Patel", "Elena Petrova", "Emeka Obi", "Farah Haddad", "Gabriel Silva", "Grace Liu", "Hana Sato",
  "Hugo Laurent", "Ingrid Berg", "Isaac Cohen", "Jade Thompson", "Jonas Weber", "Kai Nakamura", "Kofi Mensah",
  "Lena Fischer", "Lucas Martin", "Maya Singh", "Mateo Garcia", "Nadia Ali", "Noah Wilson", "Olivia Chen",
  "Priya Raman", "Quinn Murphy", "Rosa Diaz", "Sami Nieminen", "Sofia Rossi", "Tariq Aziz", "Uma Iyer",
  "Victor Hugo", "Wen Zhao", "Yara Haddad", "Zoe Adams",
];

function Contacts({ bubble, skipEmpty }: DemoProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState("A");
  const groups = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const n of NAMES) map.set(n[0] ?? "#", [...(map.get(n[0] ?? "#") ?? []), n]);
    return map;
  }, []);
  const available = useMemo(() => [...groups.keys()], [groups]);
  const jump = (key: string) => {
    setCurrent(key);
    const list = listRef.current;
    const target = list?.querySelector<HTMLElement>(`[data-section="${key}"]`);
    if (list && target) list.scrollTop = target.offsetTop - list.offsetTop;
  };
  const onScroll = () => {
    const list = listRef.current;
    if (!list) return;
    let at = available[0] ?? "A";
    for (const el of list.querySelectorAll<HTMLElement>("[data-section]")) {
      if (el.offsetTop - list.offsetTop <= list.scrollTop + 4) at = el.dataset.section ?? at;
    }
    setCurrent(at);
  };
  return (
    <div className="relative flex h-[420px] w-full max-w-xs overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
      <div ref={listRef} onScroll={onScroll} className="relative flex-1 overflow-y-auto pr-7">
        {[...groups].map(([key, names]) => (
          <section key={key} data-section={key} aria-label={key}>
            <h3 className="sticky top-0 m-0 bg-pui-muted px-4 py-1 text-xs font-semibold text-pui-muted-foreground">{key}</h3>
            <ul className="m-0 list-none p-0">
              {names.map((n) => (
                <li key={n} className="border-b border-pui-border px-4 py-2.5 text-sm text-pui-foreground last:border-b-0">
                  {n}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <IndexScrubber
        className="absolute top-1/2 right-1 -translate-y-1/2"
        onSelect={jump}
        value={current}
        available={skipEmpty ? available : undefined}
        bubble={bubble}
        label="Jump to contacts by letter"
      />
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return <Contacts {...props} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <IndexScrubber onSelect={() => {}} value="M" letters={[..."ABCDEFGHIJKLMN"]} available={[..."ABCDEGHIJLMN"]} tabIndex={-1} />
    </div>
  );
}

function Countries() {
  const [picked, setPicked] = useState("");
  return (
    <div className="flex items-center gap-4">
      <IndexScrubber onSelect={setPicked} letters={["#", ..."ABCDEFGH"]} available={["#", "A", "B", "C", "E", "F", "G"]} label="Jump to country" />
      <p className="m-0 w-40 text-sm text-pui-foreground" aria-live="polite">
        {picked ? `Jumped to ${picked}` : "Drag down the rail or focus it and type a letter."}
      </p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<IndexScrubber\n  onSelect={(letter) => scrollToSection(letter)}\n  value={sectionInView}\n${p.skipEmpty ? "  available={lettersWithContacts}\n" : ""}${p.bubble ? "" : "  bubble={false}\n"}/>`,
  propsTable: propDocs<IndexScrubberProps>()([
    { name: "onSelect", type: "(key: string) => void", required: true, description: "Scroll your list to this section." },
    { name: "letters", type: "string[]", default: "A–Z, #", description: "Section keys in order." },
    { name: "available", type: "string[]", default: "all", description: "Keys that have a section; others are dimmed and skipped." },
    { name: "value", type: "string", description: "The section in view." },
    { name: "bubble", type: "boolean", default: "true", description: "Big letter preview while dragging." },
    { name: "label", type: "string", default: '"Jump to section"', description: "Accessible name." },
  ]),
  keyboard: [
    { keys: "↑ / ↓", action: "Previous or next section with entries" },
    { keys: "Home / End", action: "First or last section" },
    { keys: "A–Z", action: "Jump to that letter (or the nearest one)" },
  ],
  a11y: [
    "One tab stop with role slider; aria-valuetext reads \"Section M\".",
    "Pointer capture keeps scrubbing working when the finger leaves the rail.",
  ],
  reducedMotion: "The bubble appears without springing.",
  examples: [{ title: "Custom keys", description: "Any keys, including # for numbers.", Demo: Countries }],
};
export default item;
