/**
 * Maximalism. A summer music festival page that uses everything at once: clashing colour blocks,
 * stripes and dots layered behind giant mixed-typeface headlines, rotated stickers, a lineup
 * marquee and a day picker whose stage cards each wear their own pattern. Loud, but the content
 * still reads in order and every control works with the keyboard.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace DAYS with
 * your own lineup. The palette is fixed on purpose (the style is the brand), with a deeper set in
 * dark mode. Wrap your app in <MotionConfig reducedMotion="user">; under reduced motion the
 * marquee and the spinning sticker hold still.
 */
import { springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion } from "motion/react";
import { useState, type KeyboardEvent } from "react";
const DAYS = [
  {
    day: "Fri",
    date: "Jul 17",
    acts: [
      { name: "Velvet Hammer", stage: "Big Top", time: "21:30" },
      { name: "Moth & Moon", stage: "Greenhouse", time: "19:00" },
      { name: "DJ Pomelo", stage: "Pool Deck", time: "23:45" },
    ],
  },
  {
    day: "Sat",
    date: "Jul 18",
    acts: [
      { name: "The Paper Kites Club", stage: "Big Top", time: "22:00" },
      { name: "Sunburn Choir", stage: "Greenhouse", time: "17:30" },
      { name: "Bass Orchard", stage: "Pool Deck", time: "01:00" },
    ],
  },
  {
    day: "Sun",
    date: "Jul 19",
    acts: [
      { name: "Grandma Disco", stage: "Big Top", time: "20:15" },
      { name: "Lemon Riot", stage: "Greenhouse", time: "16:00" },
      { name: "Late Bloom", stage: "Pool Deck", time: "22:30" },
    ],
  },
];
const LINEUP = ["Velvet Hammer", "Moth & Moon", "DJ Pomelo", "Sunburn Choir", "Bass Orchard", "Grandma Disco", "Lemon Riot", "Late Bloom"];
const CARD_STYLES = [
  "bg-[#ffd23f] text-[#2b0a3d] [background-image:radial-gradient(#2b0a3d33_2px,transparent_2.5px)] [background-size:14px_14px] dark:bg-[#e0a800]",
  "bg-[#3bceac] text-[#2b0a3d] [background-image:repeating-linear-gradient(45deg,#ffffff40_0_10px,transparent_10px_20px)] dark:bg-[#1f9e82]",
  "bg-[#ee4266] text-white [background-image:repeating-radial-gradient(circle_at_0_0,#ffffff22_0_8px,transparent_8px_16px)] dark:bg-[#c2183e]",
];
function Star({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
      <path
        fill="currentColor"
        d="M50 0 61 30 94 21 72 46 100 64 66 68 69 100 50 76 31 100 34 68 0 64 28 46 6 21 39 30Z"
      />
    </svg>
  );
}
export default function StyleMaximalism() {
  const reduced = usePrefersReducedMotion();
  const [dayIndex, setDayIndex] = useState(1);
  const [saved, setSaved] = useState<string[]>([]);
  const day = DAYS[dayIndex] ?? DAYS[0]!;
  const toggle = (name: string) => setSaved((s) => (s.includes(name) ? s.filter((n) => n !== name) : [...s, name]));
  const onTabKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (dayIndex + (e.key === "ArrowRight" ? 1 : -1) + DAYS.length) % DAYS.length;
    setDayIndex(next);
    document.getElementById(`max-tab-${next}`)?.focus();
  };
  return (
    <div className="@container relative isolate min-h-[820px] overflow-hidden bg-[#fff4e0] text-[#2b0a3d] dark:bg-[#1b0626] dark:text-[#fff4e0]">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-60 [background-image:repeating-linear-gradient(-12deg,#ee426622_0_24px,transparent_24px_48px),radial-gradient(#7b2cbf33_1.5px,transparent_2px)] [background-size:auto,18px_18px]"
      />
      <div aria-hidden="true" className="absolute -right-24 -top-24 -z-10 size-96 rounded-full bg-[#7b2cbf] mix-blend-multiply dark:mix-blend-screen" />
      <div aria-hidden="true" className="absolute -bottom-32 -left-20 -z-10 size-[28rem] rounded-full bg-[#3bceac] opacity-70 mix-blend-multiply dark:opacity-40 dark:mix-blend-screen" />
      <header className="flex items-center justify-between border-b-4 border-current px-6 py-4">
        <span className="font-serif text-2xl font-black italic">Fruitfest ’26</span>
        <a
          href="#tickets"
          className="rounded-full border-4 border-current bg-[#ee4266] px-5 py-2 text-sm font-black uppercase text-white shadow-[4px_4px_0_currentColor] transition-transform hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#7b2cbf] motion-reduce:transition-none"
        >
          Tickets
        </a>
      </header>
      <section className="relative px-6 pb-10 pt-12 @3xl:px-12">
        <p className="inline-block -rotate-2 bg-[#2b0a3d] px-3 py-1 font-mono text-xs uppercase tracking-widest text-[#ffd23f] dark:bg-[#ffd23f] dark:text-[#2b0a3d]">
          3 days · 3 stages · 41 acts · 1 lake
        </p>
        <h2 className="mt-6 text-[clamp(3rem,11cqi,8.5rem)] font-black uppercase leading-[0.85] tracking-tighter">
          <span className="block">Too much</span>
          <span className="block font-serif italic normal-case text-[#ee4266]">is just</span>
          <span className="block [-webkit-text-stroke:3px_currentColor] text-transparent">enough</span>
        </h2>
        <motion.div
          className="absolute right-6 top-10 grid size-32 place-items-center text-[#ffd23f] @3xl:right-16 @3xl:size-44"
          animate={reduced ? undefined : { rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        >
          <Star className="absolute inset-0 size-full drop-shadow-[4px_4px_0_#2b0a3d]" />
          <span className="relative text-center font-serif text-lg font-black italic leading-tight text-[#2b0a3d] @3xl:text-2xl">
            Jul
            <br />
            17–19
          </span>
        </motion.div>
      </section>
      <div className="relative -rotate-2 overflow-hidden border-y-4 border-current bg-[#2b0a3d] py-3 text-[#fff4e0] dark:bg-[#ffd23f] dark:text-[#2b0a3d]">
        <p className="sr-only">Lineup: {LINEUP.join(", ")}</p>
        <motion.div
          aria-hidden="true"
          className="flex w-max gap-8 whitespace-nowrap text-2xl font-black uppercase"
          animate={reduced ? undefined : { x: ["0%", "-50%"] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
        >
          {[...LINEUP, ...LINEUP].map((name, i) => (
            <span key={i} className="flex items-center gap-8">
              <span className={i % 2 ? "font-serif italic normal-case" : ""}>{name}</span>
              <Star className="size-6 text-[#ee4266]" />
            </span>
          ))}
        </motion.div>
      </div>
      <section aria-labelledby="max-schedule" className="px-6 py-12 @3xl:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h3 id="max-schedule" className="font-serif text-4xl font-black italic">
            Who plays when
          </h3>
          <div role="tablist" aria-label="Festival day" className="flex gap-2">
            {DAYS.map((d, i) => (
              <button
                key={d.day}
                id={`max-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === dayIndex}
                aria-controls="max-panel"
                tabIndex={i === dayIndex ? 0 : -1}
                onClick={() => setDayIndex(i)}
                onKeyDown={onTabKey}
                className="rounded-xl border-4 border-current px-4 py-2 font-black uppercase transition-transform focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#7b2cbf] aria-selected:-rotate-3 aria-selected:bg-[#7b2cbf] aria-selected:text-white motion-reduce:transition-none"
              >
                {d.day} <span className="font-mono text-xs font-normal">{d.date}</span>
              </button>
            ))}
          </div>
        </div>
        <div id="max-panel" role="tabpanel" aria-labelledby={`max-tab-${dayIndex}`} className="mt-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={day.day}
              className="grid gap-5 @3xl:grid-cols-3"
              initial={reduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -16 }}
              transition={springs.bouncy}
            >
              {day.acts.map((act, i) => {
                const isSaved = saved.includes(act.name);
                return (
                  <li
                    key={act.name}
                    className={`relative rounded-[2rem] border-4 border-[#2b0a3d] p-6 shadow-[8px_8px_0_#2b0a3d] dark:border-[#fff4e0] dark:shadow-[8px_8px_0_#fff4e0] ${CARD_STYLES[i % 3]} ${i === 1 ? "@3xl:rotate-2" : i === 2 ? "@3xl:-rotate-1" : ""}`}
                  >
                    <p className="font-mono text-xs uppercase tracking-widest">
                      {act.stage} · {act.time}
                    </p>
                    <p className={`mt-3 text-3xl font-black leading-none ${i === 1 ? "font-serif italic" : "uppercase"}`}>{act.name}</p>
                    <button
                      type="button"
                      aria-pressed={isSaved}
                      onClick={() => toggle(act.name)}
                      className="mt-6 inline-flex items-center gap-2 rounded-full border-4 border-current bg-white/70 px-4 py-1.5 text-sm font-black uppercase text-[#2b0a3d] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#7b2cbf]"
                    >
                      <motion.span animate={{ scale: isSaved && !reduced ? [1, 1.5, 1] : 1 }} transition={springs.wobbly}>
                        <Star className={`size-4 ${isSaved ? "text-[#ee4266]" : "text-transparent [stroke:#2b0a3d] [stroke-width:8]"}`} />
                      </motion.span>
                      {isSaved ? "In my plan" : "Add to plan"}
                    </button>
                  </li>
                );
              })}
            </motion.ul>
          </AnimatePresence>
        </div>
        <p role="status" className="mt-8 font-mono text-sm">
          {saved.length === 0 ? "Your plan is empty. Star some acts." : `${saved.length} act${saved.length === 1 ? "" : "s"} in your plan.`}
        </p>
      </section>
      <section id="tickets" className="mx-6 mb-12 grid gap-6 rounded-[2.5rem] border-4 border-current bg-[#7b2cbf] p-8 text-white @3xl:mx-12 @3xl:grid-cols-[1fr_auto] @3xl:items-center">
        <p className="font-serif text-4xl font-black italic leading-none">
          Weekend pass <span className="font-sans not-italic text-[#ffd23f]">€149</span>
        </p>
        <a
          href="#tickets"
          className="rounded-full border-4 border-[#2b0a3d] bg-[#ffd23f] px-8 py-3 text-center font-black uppercase text-[#2b0a3d] shadow-[6px_6px_0_#2b0a3d] transition-transform hover:-translate-y-1 hover:rotate-1 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
        >
          Grab a pass
        </a>
      </section>
    </div>
  );
}
