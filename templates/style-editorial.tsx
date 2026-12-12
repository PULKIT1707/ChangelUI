/**
 * Editorial design. A magazine long-read about urban beekeeping: a masthead, a large serif
 * headline with a deck, byline and reading time, a drop cap, multi-column body text, a pull quote,
 * a captioned figure, a fact box and hairline rules on a strict grid. Readers can change the text
 * size, and the progress bar follows the article as it scrolls.
 *
 * Copy-only template. It is responsive to its container (container queries): one column when
 * narrow, two text columns and a sidebar when wide. Replace ARTICLE with your story. Wrap your app
 * in <MotionConfig reducedMotion="user">; under reduced motion the headline and figure don't fade
 * in and the progress bar jumps instead of easing.
 */
import { durations, easings } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { motion, useScroll, useSpring } from "motion/react";
import { useId, useRef, useState } from "react";

const ARTICLE = {
  section: "Cities",
  issue: "Issue 48 · Winter 2026",
  title: "The rooftop keepers",
  deck: "On the flat roofs of a crowded city, a quiet network of beekeepers is turning tar and gravel into meadows, one hive at a time.",
  author: "Lena Marchetti",
  photo: "Illustration by Joon Park",
  minutes: 9,
  body: [
    "At six in the morning the roof of the old print works is the quietest place in the district. Below, delivery vans idle and shutters rattle up, but up here there is only the low hum of forty thousand bees warming their wings in the first light.",
    "Ines Duarte has kept hives on this roof for eleven years. She started with one box and a borrowed veil, after a neighbour told her the city was too dirty for bees. The neighbour was wrong: urban honey often tests cleaner than honey from farmland, where crops are sprayed.",
    "What the city does have is variety. Street trees, window boxes, railway verges and forgotten courtyards flower one after another from March to October. A rural hive might feast on one crop and then go hungry. A city hive grazes a menu that changes every week.",
    "The keepers now share a map of every hive in the district, so that no single street is overloaded. They plant where the map shows gaps, and they swap queens, tools and advice in a group chat that has grown to three hundred members.",
    "Not everyone is convinced. Some ecologists worry that honeybees crowd out wild bees, which are better pollinators of many native plants. The keepers have listened: the newest rule is two wildflower planters for every new hive.",
  ],
  quote: "A rural hive might feast on one crop and then go hungry. A city hive grazes a menu that changes every week.",
  facts: [
    ["412", "registered rooftop hives"],
    ["38 kg", "honey from the print works in 2026"],
    ["2 : 1", "planters to hives, the new rule"],
  ],
};
const SIZES = [
  { label: "Small text", cls: "text-[15px]" },
  { label: "Medium text", cls: "text-[17px]" },
  { label: "Large text", cls: "text-[20px]" },
];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring";

export default function StyleEditorial() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [size, setSize] = useState(1);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, reduced ? { duration: 0, bounce: 0 } : { stiffness: 140, damping: 30 });
  const [first, ...rest] = ARTICLE.body;

  return (
    <div className="@container min-h-[760px] bg-[#faf8f3] text-[#161412] dark:bg-[#121110] dark:text-[#ece7de]">
      <motion.div aria-hidden="true" className="sticky top-0 z-10 h-1 origin-left bg-[#b3261e] dark:bg-[#ff6b5e]" style={{ scaleX: progress }} />
      <article ref={ref} aria-labelledby={`${id}-title`} className="mx-auto max-w-5xl px-6 pb-16 @3xl:px-12">
        <div className="flex items-center justify-between border-b border-current py-4">
          <p className="font-serif text-2xl font-black tracking-tight italic">The Ledger</p>
          <p className="text-xs tracking-[0.2em] uppercase">{ARTICLE.issue}</p>
        </div>

        <motion.header initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: durations.page, ease: easings.emphasized }} className="border-b border-current/20 py-10 @3xl:py-14">
          <p className="text-xs font-bold tracking-[0.25em] text-[#b3261e] uppercase dark:text-[#ff6b5e]">{ARTICLE.section}</p>
          <h2 id={`${id}-title`} className="mt-3 max-w-4xl font-serif text-5xl leading-[0.95] font-black tracking-tight @3xl:text-8xl">
            {ARTICLE.title}
          </h2>
          <p className="mt-6 max-w-2xl font-serif text-xl leading-snug text-[#161412]/75 italic @3xl:text-2xl dark:text-[#ece7de]/75">{ARTICLE.deck}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <p>
              By <span className="font-bold">{ARTICLE.author}</span>
            </p>
            <p className="opacity-70">{ARTICLE.minutes} min read</p>
            <div role="group" aria-label="Text size" className="ml-auto flex items-center gap-1 border border-current/25 p-0.5">
              {SIZES.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  aria-label={s.label}
                  aria-pressed={size === i}
                  onClick={() => setSize(i)}
                  className={`px-2 py-0.5 font-serif ${size === i ? "bg-[#161412] text-[#faf8f3] dark:bg-[#ece7de] dark:text-[#121110]" : "hover:bg-current/10"} ${focus}`}
                  style={{ fontSize: 12 + i * 3 }}
                >
                  Aa
                </button>
              ))}
            </div>
          </div>
        </motion.header>

        <motion.figure initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: durations.page, delay: reduced ? 0 : 0.15 }} className="mt-10">
          <svg viewBox="0 0 800 300" className="w-full" role="img" aria-label="Line drawing of beehives on a city rooftop at sunrise">
            <rect width="800" height="300" className="fill-[#efe6d4] dark:fill-[#1f1c18]" />
            <circle cx="620" cy="120" r="60" fill="#e9a23b" opacity="0.85" />
            <path d="M0 210 L90 210 L90 120 L150 120 L150 160 L230 160 L230 90 L300 90 L300 210 L800 210 L800 300 L0 300 Z" className="fill-[#161412] dark:fill-[#ece7de]" opacity="0.1" />
            <path d="M0 230 H800" className="stroke-[#161412] dark:stroke-[#ece7de]" strokeWidth="2" />
            {[380, 470, 560].map((x) => (
              <g key={x} className="stroke-[#161412] dark:stroke-[#ece7de]" strokeWidth="2" fill="none">
                <path d={`M${x} 230 V170 H${x + 60} V230`} />
                <path d={`M${x} 190 H${x + 60} M${x} 210 H${x + 60}`} />
                <path d={`M${x - 6} 170 H${x + 66} L${x + 56} 158 H${x + 4} Z`} className="fill-[#b3261e]" />
              </g>
            ))}
            {[
              [420, 130],
              [500, 110],
              [540, 145],
              [450, 100],
            ].map(([x, y]) => (
              <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="5" ry="3.5" fill="#e9a23b" className="stroke-[#161412] dark:stroke-[#ece7de]" strokeWidth="1.5" />
            ))}
          </svg>
          <figcaption className="mt-2 flex justify-between border-b border-current/20 pb-2 text-xs opacity-70">
            <span>Hives above the old print works, just after dawn.</span>
            <span>{ARTICLE.photo}</span>
          </figcaption>
        </motion.figure>

        <div className="mt-10 grid gap-10 @3xl:grid-cols-[1fr_15rem]">
          <div className={`font-serif leading-relaxed ${SIZES[size]?.cls ?? ""} @2xl:columns-2 @2xl:gap-10`}>
            <p className="mb-5 first-letter:float-left first-letter:mt-1 first-letter:mr-2 first-letter:font-serif first-letter:text-[4.2em] first-letter:leading-[0.8] first-letter:font-black first-letter:text-[#b3261e] dark:first-letter:text-[#ff6b5e]">{first}</p>
            {rest.slice(0, 2).map((p) => (
              <p key={p.slice(0, 16)} className="mb-5">
                {p}
              </p>
            ))}
            <blockquote className="mb-5 break-inside-avoid border-y-2 border-current py-4 text-[1.45em] leading-tight font-bold italic">
              <p>“{ARTICLE.quote}”</p>
            </blockquote>
            {rest.slice(2).map((p) => (
              <p key={p.slice(0, 16)} className="mb-5">
                {p}
              </p>
            ))}
          </div>

          <aside aria-labelledby={`${id}-facts`} className="self-start border-t-4 border-[#b3261e] pt-4 dark:border-[#ff6b5e]">
            <h3 id={`${id}-facts`} className="text-xs font-bold tracking-[0.25em] uppercase">
              By the numbers
            </h3>
            <dl className="mt-4 grid gap-5">
              {ARTICLE.facts.map(([n, l]) => (
                <div key={l} className="flex flex-col-reverse border-b border-current/20 pb-4">
                  <dt className="mt-1 text-sm opacity-75">{l}</dt>
                  <dd className="font-serif text-4xl font-black tabular-nums">{n}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm">
              <a href="#related" className={`font-bold underline decoration-[#b3261e] decoration-2 underline-offset-4 ${focus}`}>
                Related: How to plant a bee-friendly balcony →
              </a>
            </p>
          </aside>
        </div>
      </article>
    </div>
  );
}
