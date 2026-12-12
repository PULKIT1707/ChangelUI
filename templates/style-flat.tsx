/**
 * Flat design. A personal budget app drawn with flat shapes only: solid fills from one bright
 * palette, no gradients, no shadows, no textures and simple geometric icons. Hierarchy comes from
 * colour, size and spacing alone. Picking a category in the donut legend filters the spending list.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace CATEGORIES and
 * SPEND with your data. Wrap your app in <MotionConfig reducedMotion="user">; under reduced motion
 * the donut draws instantly and the list doesn't slide.
 */
import { durations, easings } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

const CATEGORIES = [
  { id: "home", label: "Home", color: "#3498db", d: "M3 11 12 4l9 7v9H3z" },
  { id: "food", label: "Food", color: "#1abc9c", d: "M6 3v18M4 3v6h4V3M16 3c-2 0-3 3-3 6s1 4 3 4v8" },
  { id: "travel", label: "Travel", color: "#e67e22", d: "M3 15 21 9l-4 6H3zM8 15l2 5" },
  { id: "fun", label: "Fun", color: "#9b59b6", d: "M12 3l2.6 5.6 6 .7-4.5 4 1.3 6L12 16.3 6.6 19.3l1.3-6-4.5-4 6-.7z" },
  { id: "health", label: "Health", color: "#e74c3c", d: "M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z" },
] as const;
type Cat = (typeof CATEGORIES)[number]["id"];

const SPEND: { name: string; cat: Cat; amount: number; date: string }[] = [
  { name: "Rent", cat: "home", amount: 1250, date: "Nov 1" },
  { name: "Green Grocer", cat: "food", amount: 84.2, date: "Nov 24" },
  { name: "Train to Porto", cat: "travel", amount: 46, date: "Nov 22" },
  { name: "Cinema", cat: "fun", amount: 24, date: "Nov 21" },
  { name: "Pharmacy", cat: "health", amount: 18.5, date: "Nov 20" },
  { name: "Electricity", cat: "home", amount: 72.4, date: "Nov 18" },
  { name: "Noodle Bar", cat: "food", amount: 31, date: "Nov 17" },
  { name: "Gym", cat: "health", amount: 39, date: "Nov 15" },
  { name: "Flight deposit", cat: "travel", amount: 180, date: "Nov 12" },
  { name: "Board game", cat: "fun", amount: 42, date: "Nov 9" },
  { name: "Weekly shop", cat: "food", amount: 112.6, date: "Nov 8" },
];

const money = (n: number) => `€${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pui-ring";

export default function StyleFlat() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [active, setActive] = useState<Cat | null>(null);
  const R = 70;
  const C = 2 * Math.PI * R;
  const sums = CATEGORIES.map((c) => SPEND.filter((s) => s.cat === c.id).reduce((a, s) => a + s.amount, 0));
  const total = sums.reduce((a, b) => a + b, 0);
  // Each slice starts where the previous ones end (cumulative arc length).
  const totals = CATEGORIES.map((c, i) => {
    const sum = sums[i] ?? 0;
    const start = sums.slice(0, i).reduce((a, b) => a + b, 0);
    return { ...c, total: sum, len: (sum / total) * C, start: (start / total) * C };
  });
  const budget = 2200;
  const rows = SPEND.filter((s) => !active || s.cat === active);


  return (
    <div className="@container min-h-[760px] bg-[#ecf0f1] p-6 font-sans text-[#2c3e50] dark:bg-[#22303d] dark:text-[#ecf0f1] @3xl:p-10">
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-11 place-items-center rounded-lg bg-[#1abc9c] text-xl font-bold text-white">
            P
          </span>
          <h2 className="text-2xl font-bold">Pocket · November</h2>
        </div>
        <a href="#add" className={`rounded-lg bg-[#3498db] px-5 py-2.5 font-semibold text-white hover:bg-[#2980b9] ${focus}`}>
          + Add expense
        </a>
      </header>

      <div className="mx-auto mt-8 grid max-w-5xl gap-4 @2xl:grid-cols-3">
        {[
          { label: "Spent", value: money(total), fill: "bg-[#3498db]" },
          { label: "Left this month", value: money(budget - total), fill: "bg-[#1abc9c]" },
          { label: "Daily average", value: money(Math.round(total / 29)), fill: "bg-[#e67e22]" },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl p-5 text-white ${s.fill}`}>
            <p className="text-sm font-semibold opacity-90">{s.label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-6 grid max-w-5xl gap-6 @3xl:grid-cols-[20rem_1fr]">
        <section aria-labelledby={`${id}-cats`} className="rounded-xl bg-white p-6 dark:bg-[#2c3e50]">
          <h3 id={`${id}-cats`} className="font-bold">
            By category
          </h3>
          <svg viewBox="0 0 180 180" className="mx-auto mt-4 block w-44" role="img" aria-label={`Spending split: ${totals.map((t) => `${t.label} ${Math.round((t.total / total) * 100)}%`).join(", ")}`}>
            {totals.map((t, i) => {
              const dash = `${t.len} ${C - t.len}`;
              const dashOffset = -t.start;
              const dim = active && active !== t.id;
              return (
                <motion.circle
                  key={t.id}
                  cx={90}
                  cy={90}
                  r={R}
                  fill="none"
                  stroke={t.color}
                  strokeWidth={active === t.id ? 28 : 22}
                  strokeDasharray={dash}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 90 90)"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: dim ? 0.25 : 1 }}
                  transition={{ duration: durations.slow, delay: reduced ? 0 : i * 0.08, ease: easings.out }}
                />
              );
            })}
            <text x="90" y="86" textAnchor="middle" className="fill-current text-[11px] font-semibold opacity-70">
              {active ? CATEGORIES.find((c) => c.id === active)?.label : "Total"}
            </text>
            <text x="90" y="106" textAnchor="middle" className="fill-current text-lg font-bold">
              {money(active ? (totals.find((t) => t.id === active)?.total ?? 0) : total)}
            </text>
          </svg>
          <div role="group" aria-label="Filter by category" className="mt-5 grid gap-2">
            {totals.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={active === t.id}
                onClick={() => setActive((a) => (a === t.id ? null : t.id))}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold ${active === t.id ? "text-white" : "hover:bg-[#ecf0f1] dark:hover:bg-[#34495e]"} ${focus}`}
                style={active === t.id ? { backgroundColor: t.color } : undefined}
              >
                <span aria-hidden="true" className="size-3 rounded-sm" style={{ backgroundColor: active === t.id ? "#fff" : t.color }} />
                {t.label}
                <span className="ml-auto tabular-nums">{money(t.total)}</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby={`${id}-list`} className="rounded-xl bg-white p-6 dark:bg-[#2c3e50]">
          <div className="flex items-center justify-between">
            <h3 id={`${id}-list`} className="font-bold">
              Spending
            </h3>
            <p className="text-sm opacity-70" aria-live="polite">
              {rows.length} items
            </p>
          </div>
          <ul className="mt-4 grid gap-2">
            <AnimatePresence initial={false}>
              {rows.map((s) => {
                const c = CATEGORIES.find((x) => x.id === s.cat) ?? CATEGORIES[0];
                return (
                  <motion.li
                    key={s.name}
                    layout={!reduced}
                    initial={reduced ? false : { opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: 12 }}
                    transition={{ duration: durations.base, ease: easings.out }}
                    className="flex items-center gap-4 rounded-lg bg-[#ecf0f1] px-4 py-3 dark:bg-[#34495e]"
                  >
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg" style={{ backgroundColor: c.color }}>
                      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
                        <path d={c.d} />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{s.name}</p>
                      <p className="text-xs opacity-70">{c.label} · {s.date}</p>
                    </div>
                    <p className="ml-auto font-bold tabular-nums">−{money(s.amount)}</p>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </section>
      </div>
    </div>
  );
}
