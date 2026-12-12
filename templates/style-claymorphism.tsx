/**
 * Claymorphism. A friendly habit tracker made of soft, puffy clay: pastel blobs with big radii, a
 * bright inner highlight up-left, a darker inner shade down-right and a floating drop shadow.
 * Checking a habit squishes the button, fills its ring and grows the streak; the weekly row and the
 * reward jar update with it.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace HABITS with
 * your own. Wrap your app in <MotionConfig reducedMotion="user">; under reduced motion buttons
 * don't squish and the jar fills without bouncing.
 */
import { springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { motion } from "motion/react";
import { useId, useState } from "react";
const clay =
  "shadow-[0_18px_32px_-12px_var(--clay-drop),inset_-8px_-10px_16px_rgb(0_0_0/0.10),inset_8px_10px_16px_rgb(255_255_255/0.65)] dark:shadow-[0_18px_32px_-12px_rgb(0_0_0/0.6),inset_-8px_-10px_16px_rgb(0_0_0/0.35),inset_8px_10px_16px_rgb(255_255_255/0.12)]";
const HABITS = [
  { id: "water", name: "Drink water", goal: "8 glasses", streak: 12, color: "bg-[#bde0fe] dark:bg-[#2b4a6b]", ring: "#3a86ff", emoji: "💧" },
  { id: "walk", name: "Walk outside", goal: "30 minutes", streak: 5, color: "bg-[#caffbf] dark:bg-[#2d5a33]", ring: "#2a9d8f", emoji: "🌿" },
  { id: "read", name: "Read", goal: "20 pages", streak: 8, color: "bg-[#ffd6a5] dark:bg-[#6b4a23]", ring: "#f4a261", emoji: "📚" },
  { id: "sleep", name: "Lights out by 11", goal: "Before 23:00", streak: 3, color: "bg-[#ffc6ff] dark:bg-[#5e2d5e]", ring: "#d264d2", emoji: "🌙" },
];
const WEEK = ["M", "T", "W", "T", "F", "S", "S"];
const PAST = [4, 3, 4, 2, 4, 3];
export default function StyleClaymorphism() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [done, setDone] = useState<string[]>(["water"]);
  const toggle = (h: string) => setDone((d) => (d.includes(h) ? d.filter((x) => x !== h) : [...d, h]));
  const today = done.length;
  const coins = PAST.reduce((a, b) => a + b, 0) + today;
  const jar = Math.min(1, coins / 35);
  const squish = reduced ? undefined : { scale: 0.9, rotate: -2 };
  return (
    <div className="@container min-h-[760px] bg-[#fdf6ec] p-6 text-[#3d2c4e] [--clay-drop:rgb(120_80_160/0.35)] dark:bg-[#1e1828] dark:text-[#f3e9ff] @3xl:p-12">
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={`grid size-14 place-items-center rounded-[1.25rem] bg-[#cdb4db] text-2xl dark:bg-[#4b3a5e] ${clay}`} aria-hidden="true">
            🐻
          </div>
          <div>
            <p className="text-sm font-semibold opacity-75">Hi Mira!</p>
            <h2 className="text-3xl font-black tracking-tight">Your habit garden</h2>
          </div>
        </div>
        <p className={`rounded-full bg-[#fff1a8] px-5 py-2.5 text-sm font-black text-[#5a4300] dark:bg-[#6b5a14] dark:text-[#fff1a8] ${clay}`}>
          🪙 {coins} coins
        </p>
      </header>
      <div className="mx-auto mt-10 grid max-w-5xl gap-8 @3xl:grid-cols-[1fr_16rem]">
        <section aria-labelledby={`${id}-today`}>
          <h3 id={`${id}-today`} className="text-lg font-black">
            Today · {today} of {HABITS.length}
          </h3>
          <ul className="mt-5 grid gap-6 @xl:grid-cols-2">
            {HABITS.map((h) => {
              const isDone = done.includes(h.id);
              const streak = h.streak + (isDone ? 1 : 0);
              return (
                <li key={h.id} className={`rounded-[2.25rem] p-6 ${h.color} ${clay}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-3xl" aria-hidden="true">
                        {h.emoji}
                      </p>
                      <p className="mt-3 text-xl font-black">{h.name}</p>
                      <p className="text-sm font-semibold opacity-75">{h.goal}</p>
                    </div>
                    <motion.button
                      type="button"
                      aria-pressed={isDone}
                      aria-label={`${h.name}: ${isDone ? "done, undo" : "mark done"}`}
                      onClick={() => toggle(h.id)}
                      whileTap={squish}
                      whileHover={reduced ? undefined : { scale: 1.05 }}
                      transition={springs.wobbly}
                      className={`relative grid size-16 shrink-0 place-items-center rounded-full bg-white/80 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-pui-ring dark:bg-white/15 ${clay}`}
                    >
                      <svg aria-hidden="true" viewBox="0 0 64 64" className="absolute inset-0 size-full -rotate-90">
                        <circle cx="32" cy="32" r="27" fill="none" stroke={h.ring} strokeOpacity={0.2} strokeWidth={6} />
                        <motion.circle
                          cx="32"
                          cy="32"
                          r="27"
                          fill="none"
                          stroke={h.ring}
                          strokeWidth={6}
                          strokeLinecap="round"
                          initial={false}
                          animate={{ pathLength: isDone ? 1 : 0.001 }}
                          transition={reduced ? { duration: 0 } : springs.bouncy}
                        />
                      </svg>
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="relative size-7" fill="none" stroke={isDone ? h.ring : "currentColor"} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={isDone ? 1 : 0.35}>
                        <path d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                    </motion.button>
                  </div>
                  <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-sm font-black dark:bg-white/10">
                    🔥{" "}
                    <motion.span key={streak} initial={reduced ? false : { scale: 1.6 }} animate={{ scale: 1 }} transition={springs.bouncy} className="inline-block tabular-nums">
                      {streak}
                    </motion.span>{" "}
                    day streak
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
        <aside className="grid content-start gap-6">
          <section aria-labelledby={`${id}-week`} className={`rounded-[2rem] bg-[#e2d4f7] p-6 dark:bg-[#3a2d4f] ${clay}`}>
            <h3 id={`${id}-week`} className="font-black">
              This week
            </h3>
            <ol className="mt-4 flex items-end justify-between gap-1.5" aria-label="Habits done per day">
              {WEEK.map((d, i) => {
                const n = i < PAST.length ? (PAST[i] ?? 0) : i === PAST.length ? today : 0;
                return (
                  <li key={i} className="flex flex-col items-center gap-2" aria-label={`Day ${i + 1}: ${n} of 4`}>
                    <motion.span
                      className="w-6 rounded-full bg-[#9b5de5]"
                      initial={false}
                      animate={{ height: 8 + n * 14 }}
                      transition={reduced ? { duration: 0 } : springs.bouncy}
                      style={{ opacity: i > PAST.length ? 0.25 : 1 }}
                    />
                    <span className="text-xs font-black" aria-hidden="true">
                      {d}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
          <section aria-labelledby={`${id}-jar`} className={`rounded-[2rem] bg-[#fff1a8] p-6 text-center text-[#5a4300] dark:bg-[#5a4c12] dark:text-[#fff1a8] ${clay}`}>
            <h3 id={`${id}-jar`} className="font-black">
              Reward jar
            </h3>
            <svg role="img" aria-label={`${Math.round(jar * 100)}% full, ${35 - Math.min(35, coins)} coins to a movie night`} viewBox="0 0 100 120" className="mx-auto mt-3 h-36">
              <defs>
                <clipPath id={`${id}-clip`}>
                  <path d="M25 20h50v10c10 6 15 16 15 30v40a14 14 0 0 1-14 14H24a14 14 0 0 1-14-14V60c0-14 5-24 15-30Z" />
                </clipPath>
              </defs>
              <g clipPath={`url(#${id}-clip)`}>
                <rect x="0" y="0" width="100" height="120" fill="white" fillOpacity={0.6} />
                <motion.rect
                  x="0"
                  width="100"
                  height="120"
                  fill="#f4a261"
                  initial={false}
                  animate={{ y: 114 - jar * 84 }}
                  transition={reduced ? { duration: 0 } : springs.wobbly}
                />
              </g>
              <path d="M25 20h50v10c10 6 15 16 15 30v40a14 14 0 0 1-14 14H24a14 14 0 0 1-14-14V60c0-14 5-24 15-30Z" fill="none" stroke="currentColor" strokeWidth={4} />
              <rect x="20" y="8" width="60" height="12" rx="6" fill="currentColor" />
            </svg>
            <p className="mt-2 text-sm font-semibold">Movie night at 35 coins</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
