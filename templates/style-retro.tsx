/**
 * Retro design. A 1970s roadside diner menu: warm sunset stripes, mustard, burnt orange and
 * chocolate brown, chunky rounded serif headings, a starburst price badge, rounded "cardstock"
 * cards and a dotted halftone texture. Menu sections are real tabs and the order slip on the side
 * keeps a running total.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace MENU with
 * your own dishes. Wrap your app in <MotionConfig reducedMotion="user">; under reduced motion the
 * sun doesn't rise, the badge doesn't spin and dishes swap without sliding.
 */
import { durations, easings, springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";

const MENU = {
  breakfast: [
    { id: "stack", name: "Sunrise Stack", note: "Three buttermilk pancakes, maple butter", price: 7.5 },
    { id: "skillet", name: "Trucker's Skillet", note: "Hash browns, two eggs, peppers, cheddar", price: 9 },
    { id: "toast", name: "Cinnamon French Toast", note: "Thick-cut, powdered sugar, berries", price: 8 },
  ],
  lunch: [
    { id: "burger", name: "Route 66 Burger", note: "Double patty, pickles, secret sauce", price: 10.5 },
    { id: "melt", name: "Patty Melt", note: "Rye, onions, Swiss, griddled", price: 9.5 },
    { id: "chili", name: "Bowl of Red", note: "Slow-cooked chili, crackers, onion", price: 7 },
  ],
  shakes: [
    { id: "malt", name: "Chocolate Malt", note: "Hand-spun, whipped cream, cherry", price: 5.5 },
    { id: "float", name: "Root Beer Float", note: "Vanilla scoop, frosty mug", price: 4.5 },
    { id: "straw", name: "Strawberry Shake", note: "Real berries, thick as it gets", price: 5.5 },
  ],
} as const;
type Tab = keyof typeof MENU;
const TABS: Tab[] = ["breakfast", "lunch", "shakes"];
const ALL = TABS.flatMap((t) => [...MENU[t]]);
const STRIPES = ["#f2b134", "#ed8a2f", "#d9572b", "#8c3b2a"];
const money = (n: number) => `$${n.toFixed(2)}`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#d9572b]";
const halftone = "bg-[radial-gradient(rgb(140_59_42/0.12)_1.2px,transparent_1.4px)] bg-[length:10px_10px]";

export default function StyleRetro() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [tab, setTab] = useState<Tab>("breakfast");
  const [order, setOrder] = useState<Record<string, number>>({ malt: 1 });
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const add = (dish: string, by: number) => setOrder((o) => ({ ...o, [dish]: Math.max(0, (o[dish] ?? 0) + by) }));
  const lines = ALL.filter((d) => (order[d.id] ?? 0) > 0);
  const total = lines.reduce((a, d) => a + d.price * (order[d.id] ?? 0), 0);
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + TABS.length) % TABS.length;
    setTab(TABS[next] ?? "breakfast");
    tabRefs.current[next]?.focus();
  };

  return (
    <div className={`@container min-h-[760px] bg-[#fbecd0] p-5 text-[#4a2417] dark:bg-[#2a1a14] dark:text-[#f6dfb8] @3xl:p-10 ${halftone}`}>
      <div className="mx-auto max-w-5xl">
        <header className="relative overflow-hidden rounded-[2.5rem] bg-[#4a2417] px-6 pt-10 pb-8 text-center text-[#fbecd0] dark:bg-[#1a0f0b]">
          <svg viewBox="0 0 400 160" className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-3xl" aria-hidden="true">
            <motion.circle
              cx="200"
              cy="160"
              r="70"
              fill="#f2b134"
              initial={reduced ? false : { cy: 220 }}
              animate={{ cy: 160 }}
              transition={{ duration: durations.page * 2, ease: easings.out }}
            />
            {STRIPES.map((c, i) => (
              <rect key={c} x="0" y={112 + i * 12} width="400" height="7" fill={c} />
            ))}
          </svg>
          <p className="relative text-sm font-bold tracking-[0.4em] text-[#f2b134] uppercase">Est. 1974 · Open 6 till late</p>
          <h2 className="relative mt-2 font-serif text-5xl font-black tracking-tight @3xl:text-7xl" style={{ textShadow: "4px 4px 0 #d9572b" }}>
            Sunny Side Diner
          </h2>
          <p className="relative mx-auto mt-3 mb-14 max-w-md italic">Good coffee, hot griddle, and the best malt shake on the highway.</p>
        </header>

        <div className="mt-8 grid gap-6 @3xl:grid-cols-[1fr_18rem]">
          <section aria-label="Menu">
            <div role="tablist" aria-label="Menu sections" className="flex flex-wrap gap-2">
              {TABS.map((t, i) => (
                <button
                  key={t}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  role="tab"
                  id={`${id}-tab-${t}`}
                  aria-selected={tab === t}
                  aria-controls={`${id}-panel`}
                  tabIndex={tab === t ? 0 : -1}
                  onClick={() => setTab(t)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`rounded-full border-3 border-[#4a2417] px-5 py-2 font-serif text-lg font-bold capitalize dark:border-[#f6dfb8] ${tab === t ? "bg-[#d9572b] text-[#fbecd0]" : "bg-[#fbecd0] hover:bg-[#f2b134] dark:bg-[#2a1a14] dark:hover:bg-[#4a2417]"} ${focus}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${tab}`} className="mt-5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.ul
                  key={tab}
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -12 }}
                  transition={{ duration: durations.base, ease: easings.out }}
                  className="grid gap-4"
                >
                  {MENU[tab].map((d) => (
                    <li key={d.id} className="flex items-center gap-4 rounded-3xl border-3 border-[#4a2417] bg-[#fff6e4] p-4 shadow-[6px_6px_0_#ed8a2f] dark:border-[#f6dfb8] dark:bg-[#3a241b]">
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-xl font-bold">{d.name}</p>
                        <p className="text-sm opacity-80">{d.note}</p>
                      </div>
                      <p className="font-serif text-xl font-black text-[#d9572b] tabular-nums dark:text-[#f2b134]">{money(d.price)}</p>
                      <button
                        type="button"
                        onClick={() => add(d.id, 1)}
                        aria-label={`Add ${d.name}`}
                        className={`grid size-10 shrink-0 place-items-center rounded-full bg-[#4a2417] text-2xl font-bold text-[#fbecd0] hover:bg-[#d9572b] dark:bg-[#f6dfb8] dark:text-[#2a1a14] ${focus}`}
                      >
                        +
                      </button>
                    </li>
                  ))}
                </motion.ul>
              </AnimatePresence>
            </div>
          </section>

          <aside aria-labelledby={`${id}-slip`} className="relative self-start rounded-3xl border-3 border-dashed border-[#4a2417] bg-[#fff6e4] p-5 dark:border-[#f6dfb8] dark:bg-[#3a241b]">
            <motion.svg
              viewBox="0 0 100 100"
              className="absolute -top-8 -right-5 size-24"
              role="img"
              aria-label="Bottomless coffee, one dollar"
              animate={reduced ? undefined : { rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            >
              <path
                d={Array.from({ length: 24 }, (_, i) => {
                  const a = (i / 24) * Math.PI * 2;
                  const r = i % 2 ? 40 : 50;
                  return `${i ? "L" : "M"}${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`;
                }).join(" ") + "Z"}
                fill="#f2b134"
                stroke="#4a2417"
                strokeWidth="2.5"
              />
              <text x="50" y="47" textAnchor="middle" className="fill-[#4a2417] font-serif text-[13px] font-black">
                $1
              </text>
              <text x="50" y="62" textAnchor="middle" className="fill-[#4a2417] text-[9px] font-bold">
                COFFEE
              </text>
            </motion.svg>
            <h3 id={`${id}-slip`} className="font-serif text-2xl font-black">
              Your order
            </h3>
            {lines.length === 0 ? (
              <p className="mt-3 text-sm italic opacity-80">Nothing yet. Pick something tasty!</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {lines.map((d) => (
                  <li key={d.id} className="flex items-center gap-2 text-sm">
                    <motion.span key={order[d.id]} initial={reduced ? false : { scale: 1.5 }} animate={{ scale: 1 }} transition={springs.bouncy} className="font-bold tabular-nums">
                      {order[d.id]}×
                    </motion.span>
                    <span className="min-w-0 flex-1 truncate">{d.name}</span>
                    <button type="button" onClick={() => add(d.id, -1)} aria-label={`Remove one ${d.name}`} className={`rounded-full px-2 font-bold hover:bg-[#f2b134] ${focus}`}>
                      −
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex items-baseline justify-between border-t-3 border-dotted border-[#4a2417] pt-3 dark:border-[#f6dfb8]">
              <span className="font-bold">Total</span>
              <span className="font-serif text-2xl font-black tabular-nums" aria-live="polite">
                {money(total)}
              </span>
            </div>
            <button type="button" disabled={!lines.length} className={`mt-4 w-full rounded-full bg-[#d9572b] py-3 font-serif text-lg font-bold text-[#fbecd0] hover:bg-[#8c3b2a] disabled:opacity-50 ${focus}`}>
              Order up!
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
