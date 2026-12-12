import { Button, FlyTarget, FlyToCart, IconButton, useFlyToCart, type FlyTargetProps, type FlyToCartProps } from "changelui";
import { useRef, useState, type SVGProps } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  duration: number;
  arc: number;
  shape: NonNullable<FlyToCartProps["shape"]>;
  source: "image" | "card";
};
const defaults: DemoProps = { duration: 0.8, arc: 0.35, shape: "rounded", source: "image" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "duration", label: "Duration (s)", min: 0.3, max: 2, step: 0.1 },
  { type: "number", prop: "arc", label: "Arc height", min: 0, max: 1, step: 0.05 },
  { type: "select", prop: "shape", label: "Shape", options: ["rounded", "circle"] },
  { type: "select", prop: "source", label: "Flies", options: ["image", "card"] },
];

function Glyph({ paths, ...props }: SVGProps<SVGSVGElement> & { paths: string[] }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className="size-5" {...props}>
      {paths.map((p) => (
        <path key={p} d={p} />
      ))}
    </svg>
  );
}
const BagGlyph = () => <Glyph paths={["M5 8h14l-1 12H6z", "M9 8V6a3 3 0 0 1 6 0v2"]} />;
const HeartGlyph = ({ filled = false }: { filled?: boolean }) => (
  <Glyph paths={["M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"]} fill={filled ? "currentColor" : "none"} />
);

const PRINTS = [
  { id: "dawn", name: "Dawn ridge", price: 48, scene: SCENES[0]! },
  { id: "noon", name: "High noon", price: 42, scene: SCENES[1]! },
  { id: "dusk", name: "Desert dusk", price: 56, scene: SCENES[2]! },
  { id: "lagoon", name: "Lagoon", price: 38, scene: SCENES[4]! },
];

function Store({ source }: { source: DemoProps["source"] }) {
  const fly = useFlyToCart();
  const [cart, setCart] = useState(0);
  const [saved, setSaved] = useState<string[]>([]);
  const cards = useRef(new Map<string, HTMLElement>());
  const art = (id: string) => cards.current.get(id)?.querySelector("img") ?? null;
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4 shadow-pui-sm">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-pui-foreground">Northlight Prints</p>
          <p className="text-xs text-pui-muted-foreground">Giclée prints, 30 × 40 cm</p>
        </div>
        <div className="flex items-center gap-3">
          <FlyTarget name="saved" count={saved.length} label="Saved">
            <IconButton aria-label={`Saved, ${saved.length}`} variant="ghost" tone="neutral">
              <HeartGlyph />
            </IconButton>
          </FlyTarget>
          <FlyTarget name="cart" count={cart}>
            <IconButton aria-label={`Cart, ${cart} items`} variant="soft" tone="neutral">
              <BagGlyph />
            </IconButton>
          </FlyTarget>
        </div>
      </header>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PRINTS.map((p, i) => {
          const isSaved = saved.includes(p.id);
          return (
            <li
              key={p.id}
              ref={(el) => {
                if (el) cards.current.set(p.id, el);
              }}
              className="flex flex-col gap-2 rounded-pui-lg border border-pui-border bg-pui-background p-2"
            >
              <div className="relative">
                <img src={landscape(p.scene, i + 3, 480, 600)} alt={`${p.name} print`} className="block aspect-[4/5] w-full rounded-pui-md object-cover" />
                <IconButton
                  aria-label={isSaved ? `Remove ${p.name} from saved` : `Save ${p.name}`}
                  aria-pressed={isSaved}
                  size="sm"
                  variant="soft"
                  tone={isSaved ? "danger" : "neutral"}
                  className="absolute top-1.5 right-1.5 bg-pui-surface/85 backdrop-blur"
                  onClick={() => {
                    if (isSaved) return setSaved((list) => list.filter((x) => x !== p.id));
                    void fly(art(p.id), { target: "saved", maxSize: 72 }).then(() => setSaved((list) => (list.includes(p.id) ? list : [...list, p.id])));
                  }}
                >
                  <HeartGlyph filled={isSaved} />
                </IconButton>
              </div>
              <div className="flex items-baseline justify-between px-0.5">
                <span className="text-xs font-medium text-pui-foreground">{p.name}</span>
                <span className="text-xs text-pui-muted-foreground tabular-nums">${p.price}</span>
              </div>
              <Button size="sm" onClick={() => void fly(source === "card" ? cards.current.get(p.id) : art(p.id)).then(() => setCart((c) => c + 1))}>
                Add to cart
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const { source, ...rest } = props;
  return (
    <FlyToCart {...rest}>
      <Store source={source} />
    </FlyToCart>
  );
}

const MENU = [
  { id: "ramen", name: "Shoyu ramen", note: "Chashu, egg, nori", price: 14, emoji: "🍜" },
  { id: "gyoza", name: "Pork gyoza", note: "6 pieces", price: 7, emoji: "🥟" },
  { id: "bao", name: "Crispy tofu bao", note: "Pickles, chili mayo", price: 9, emoji: "🥙" },
  { id: "tea", name: "Iced matcha", note: "Oat milk", price: 5, emoji: "🍵" },
];

function OrderList() {
  const fly = useFlyToCart();
  const [items, setItems] = useState(0);
  const [total, setTotal] = useState(0);
  return (
    <div className="relative mx-auto flex h-[26rem] w-full max-w-72 flex-col overflow-hidden rounded-[2rem] border border-pui-border bg-pui-background shadow-pui-md">
      <div className="flex-1 overflow-y-auto p-3">
        <p className="mb-2 px-1 text-sm font-semibold text-pui-foreground">Noodle Bar · Menu</p>
        <ul className="flex flex-col gap-2">
          {MENU.map((m) => (
            <li key={m.id} className="flex items-center gap-3 rounded-pui-lg border border-pui-border bg-pui-surface p-2">
              <span data-dish={m.id} className="grid size-12 shrink-0 place-items-center rounded-pui-md bg-pui-muted text-2xl" aria-hidden="true">
                {m.emoji}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-pui-foreground">{m.name}</span>
                <span className="truncate text-xs text-pui-muted-foreground">{m.note}</span>
              </span>
              <Button
                size="sm"
                variant="soft"
                aria-label={`Add ${m.name}, $${m.price}`}
                onClick={(e) =>
                  void fly(e.currentTarget.closest("li")?.querySelector(`[data-dish="${m.id}"]`), { target: "bag" }).then(() => {
                    setItems((n) => n + 1);
                    setTotal((t) => t + m.price);
                  })
                }
              >
                ${m.price}
              </Button>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-between border-t border-pui-border bg-pui-surface px-4 py-3">
        <span className="text-xs text-pui-muted-foreground">{items === 0 ? "Your bag is empty" : `Total $${total}`}</span>
        <FlyTarget name="bag" count={items} label="Bag">
          <Button size="sm">
            <BagGlyph /> View bag
          </Button>
        </FlyTarget>
      </div>
    </div>
  );
}

function OrderDemo() {
  return (
    <FlyToCart shape="circle" duration={0.7}>
      <OrderList />
    </FlyToCart>
  );
}

const BOARDS = [
  { id: "living", name: "Living room" },
  { id: "studio", name: "Studio" },
];
function Boards() {
  const fly = useFlyToCart();
  const [counts, setCounts] = useState<Record<string, number>>({ living: 2, studio: 0 });
  const image = landscape(SCENES[5]!, 9, 480, 360);
  return (
    <div className="flex w-full flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <img id="pin-source" src={image} alt="Rose hills at sunset" className="block aspect-[4/3] w-full rounded-pui-lg object-cover" />
      <p className="text-xs text-pui-muted-foreground">Save to a board:</p>
      <div className="flex flex-wrap gap-3">
        {BOARDS.map((b) => (
          <FlyTarget key={b.id} name={b.id} count={counts[b.id]} label={b.name}>
            <Button
              size="sm"
              variant="outline"
              tone="neutral"
              onClick={() => void fly(document.getElementById("pin-source"), { target: b.id, image, maxSize: 96 }).then(() => setCounts((c) => ({ ...c, [b.id]: (c[b.id] ?? 0) + 1 })))}
            >
              {b.name}
            </Button>
          </FlyTarget>
        ))}
      </div>
    </div>
  );
}

function BoardsDemo() {
  return (
    <FlyToCart arc={0.2}>
      <Boards />
    </FlyToCart>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-28 w-56">
      <svg viewBox="0 0 224 112" className="absolute inset-0 size-full" fill="none">
        <path d="M30 86 Q 110 -10 196 24" stroke="var(--pui-primary)" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="4 5" />
      </svg>
      <img src={landscape(SCENES[0]!, 3, 120, 120)} alt="" className="absolute bottom-3 left-3 size-14 rounded-pui-md object-cover shadow-pui-md" />
      <img src={landscape(SCENES[0]!, 3, 120, 120)} alt="" className="absolute top-3 left-24 size-8 rotate-6 rounded-pui-sm object-cover opacity-80 shadow-pui-md" />
      <span className="absolute top-3 right-3 grid size-10 place-items-center rounded-pui-full bg-pui-muted text-pui-foreground">
        <BagGlyph />
        <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-pui-full bg-pui-primary px-1 text-[10px] font-semibold text-pui-primary-foreground">3</span>
      </span>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ duration, arc, shape }) =>
    `const fly = useFlyToCart();\n\n${toJsx<Record<string, unknown>>(
      "FlyToCart",
      { duration, arc, shape },
      { duration: 0.8, arc: 0.35, shape: "rounded" },
      `<FlyTarget name="cart" count={count}>\n  <CartButton />\n</FlyTarget>\n<img ref={photo} src={product.image} alt={product.name} />\n<Button onClick={() => fly(photo.current).then(() => setCount((c) => c + 1))}>\n  Add to cart\n</Button>`,
    )}`,
  propsTable: [
    ...propDocs<FlyToCartProps>()([
      { name: "duration", type: "number", default: "0.8", description: "Flight time in seconds." },
      { name: "arc", type: "number", default: "0.35", description: "Arc height as a share of the distance; 0 flies straight." },
      { name: "shape", type: '"rounded" | "circle"', default: '"rounded"', description: "Corners of the flying copy." },
    ]),
    { name: "useFlyToCart()", type: "(source, { target?, image?, maxSize? }) => Promise<void>", description: "Flies a copy of source (or image) to the named target; resolves on landing." },
    ...propDocs<FlyTargetProps>()([
      { name: "name", type: "string", default: '"cart"', description: "Name flights aim for." },
      { name: "count", type: "number", description: "Badge value; announced when it changes." },
      { name: "label", type: "string", default: '"Cart"', description: 'Used in the announcement, "Cart: 3 items".' },
      { name: "announce", type: "(count) => string", description: "Custom announcement." },
      { name: "badge", type: "boolean", default: "true", description: "Show the count badge." },
    ]).map((doc) => ({ ...doc, name: `FlyTarget ${doc.name}` })),
  ],
  a11y: [
    "The flying copy is aria-hidden with its ids removed; nothing moves focus.",
    'Each FlyTarget owns a polite status that announces the new count ("Cart: 3 items") when it changes.',
    "The app updates its count when the promise resolves, so the badge, the label and the announcement change together on landing.",
  ],
  reducedMotion: "Nothing flies: the promise resolves at once, the target shows a soft ring without the bump and the badge fades in.",
  examples: [
    { title: "Order to a bottom bar", description: "Round dish icons fly down to the bag in a phone layout.", Demo: OrderDemo },
    { title: "Several targets", description: "One photo, two boards; each board counts its own saves.", Demo: BoardsDemo },
  ],
};
export default item;
