/**
 * Bento UI. A designer's personal page laid out as a bento box: one grid of rounded tiles in
 * different sizes, each holding a single idea (intro, local time, now playing, a stats chart,
 * selected work, stack and contact). Tiles share one radius, one gap and one quiet surface, so the
 * mix of sizes does the talking. Tiles lift a little on hover, the play tile toggles and the email
 * tile copies the address.
 *
 * Copy-only template. It is responsive to its container (container queries): one column when
 * narrow, a 4-column bento when wide. Replace PROFILE, WORK and VISITS with your own. Wrap your app
 * in <MotionConfig reducedMotion="user">; under reduced motion tiles don't lift and the chart and
 * equaliser are static.
 */
import { durations, easings, springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";

const PROFILE = { name: "Mira Okafor", role: "Product designer", city: "Lisbon", email: "hello@mira.design" };
const WORK = [
  { title: "Tidewater banking app", tag: "Mobile · 2026", hue: "#7c9cff" },
  { title: "Fernhill museum guide", tag: "Web · 2025", hue: "#5fd3a8" },
  { title: "Orbit design system", tag: "Systems · 2025", hue: "#ffb86b" },
];
const VISITS = [12, 18, 15, 24, 21, 30, 27, 36, 33, 41, 38, 46];
const STACK = ["Figma", "Framer", "React", "Rive", "Notion", "Linear"];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring";

function Tile({ className = "", children, label }: { className?: string; children: ReactNode; label?: string }) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.section
      aria-label={label}
      whileHover={reduced ? undefined : { y: -4 }}
      transition={springs.gentle}
      className={`relative overflow-hidden rounded-3xl border border-black/5 bg-white p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-white/10 dark:bg-[#17181c] ${className}`}
    >
      {children}
    </motion.section>
  );
}

export default function StyleBento() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [playing, setPlaying] = useState(true);
  const [copied, setCopied] = useState(false);
  const max = Math.max(...VISITS);
  const pts = VISITS.map((v, i) => [(i / (VISITS.length - 1)) * 280 + 10, 100 - (v / max) * 80]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x?.toFixed(1)} ${y?.toFixed(1)}`).join(" ");
  const area = `${line} L290 110 L10 110 Z`;
  const copy = () => {
    void navigator.clipboard?.writeText(PROFILE.email).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="@container min-h-[760px] bg-[#f3f3f1] p-5 font-sans text-[#111] dark:bg-[#0c0c0e] dark:text-[#f2f2f2] @3xl:p-10">
      <div className="mx-auto grid max-w-5xl auto-rows-[minmax(9rem,auto)] gap-4 @3xl:grid-cols-4">
        <Tile label="Intro" className="@3xl:col-span-2 @3xl:row-span-2">
          <svg viewBox="0 0 64 64" className="size-16" aria-hidden="true">
            <circle cx="32" cy="32" r="32" fill="#7c9cff" />
            <circle cx="32" cy="26" r="11" fill="#fff" opacity="0.9" />
            <path d="M12 54c4-10 12-15 20-15s16 5 20 15" fill="#fff" opacity="0.9" />
          </svg>
          <h2 className="mt-6 text-4xl font-semibold tracking-tight">{PROFILE.name}</h2>
          <p className="mt-2 max-w-sm text-lg text-black/60 dark:text-white/60">
            {PROFILE.role} turning messy flows into calm, friendly products. Currently open to freelance work.
          </p>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#e9f9f1] px-3 py-1.5 text-sm font-medium text-[#0f7a4f] dark:bg-[#0f2a1f] dark:text-[#5fd3a8]">
            <span aria-hidden="true" className="size-2 rounded-full bg-current" /> Available from January
          </span>
        </Tile>

        <Tile label="Location" className="@3xl:col-span-2">
          <svg viewBox="0 0 300 120" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="300" height="120" className="fill-[#e8edf5] dark:fill-[#1c2230]" />
            <path d="M0 80 C60 60 90 95 150 70 S240 40 300 60 V120 H0Z" className="fill-[#d6e0ef] dark:fill-[#222b3d]" />
            <path d="M-10 30 L310 95 M60 -10 L120 130 M200 -10 L230 130" className="stroke-white dark:stroke-white/10" strokeWidth="6" fill="none" />
            <circle cx="182" cy="62" r="18" fill="#7c9cff" opacity="0.25" />
            <circle cx="182" cy="62" r="7" fill="#7c9cff" stroke="#fff" strokeWidth="3" />
          </svg>
          <div className="relative">
            <p className="text-sm font-medium text-black/60 dark:text-white/60">Based in</p>
            <p className="text-2xl font-semibold">{PROFILE.city}, PT</p>
            <p className="mt-6 text-sm text-black/60 tabular-nums dark:text-white/60">GMT+0 · usually replies within a day</p>
          </div>
        </Tile>

        <Tile label="Now playing" className="bg-[#111]! text-white dark:bg-[#22232a]!">
          <p className="text-xs font-medium tracking-wide text-white/60 uppercase">{playing ? "Now playing" : "Paused"}</p>
          <p className="mt-2 font-semibold">Midnight Ferry</p>
          <p className="text-sm text-white/60">Halcyon Days</p>
          <div className="mt-4 flex items-end justify-between">
            <div aria-hidden="true" className="flex h-6 items-end gap-1">
              {[0, 1, 2, 3].map((b) => (
                <motion.span
                  key={b}
                  className="w-1.5 rounded-full bg-[#5fd3a8]"
                  style={{ height: 8 }}
                  animate={playing && !reduced ? { height: [8, 22, 12, 18, 8] } : { height: 8 + b * 3 }}
                  transition={playing && !reduced ? { duration: 1.1 + b * 0.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause" : "Play"}
              className={`grid size-10 place-items-center rounded-full bg-white text-[#111] ${focus}`}
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
                <path d={playing ? "M7 5h3v14H7zM14 5h3v14h-3z" : "M8 5l11 7-11 7z"} />
              </svg>
            </button>
          </div>
        </Tile>

        <Tile label="Years of practice">
          <p className="text-sm font-medium text-black/60 dark:text-white/60">Shipping since</p>
          <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums">2014</p>
          <p className="mt-3 text-sm text-black/60 dark:text-white/60">40+ launches · 9 teams</p>
        </Tile>

        <Tile label="Portfolio visits" className="@3xl:col-span-2">
          <div className="flex items-baseline justify-between">
            <h3 id={`${id}-visits`} className="text-sm font-medium text-black/60 dark:text-white/60">
              Portfolio visits, last 12 weeks
            </h3>
            <p className="text-sm font-semibold text-[#0f7a4f] dark:text-[#5fd3a8]">+283%</p>
          </div>
          <svg viewBox="0 0 300 110" className="mt-3 h-28 w-full" role="img" aria-labelledby={`${id}-visits`}>
            <defs>
              <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#7c9cff" stopOpacity="0.35" />
                <stop offset="1" stopColor="#7c9cff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${id}-fill)`} />
            <motion.path
              d={line}
              fill="none"
              stroke="#7c9cff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: durations.page, ease: easings.out }}
            />
          </svg>
        </Tile>

        <Tile label="Selected work" className="@3xl:col-span-2 @3xl:row-span-2">
          <h3 className="text-sm font-medium text-black/60 dark:text-white/60">Selected work</h3>
          <ul className="mt-4 grid gap-3">
            {WORK.map((w) => (
              <li key={w.title}>
                <a href={`#${w.title.toLowerCase().replace(/\s+/g, "-")}`} className={`group flex items-center gap-4 rounded-2xl bg-black/[0.03] p-3 hover:bg-black/[0.06] dark:bg-white/5 dark:hover:bg-white/10 ${focus}`}>
                  <svg viewBox="0 0 56 56" className="size-14 shrink-0 rounded-xl" aria-hidden="true">
                    <rect width="56" height="56" rx="12" fill={w.hue} />
                    <rect x="14" y="12" width="28" height="32" rx="6" fill="#fff" opacity="0.85" />
                    <rect x="19" y="18" width="18" height="4" rx="2" fill={w.hue} />
                  </svg>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{w.title}</span>
                    <span className="text-sm text-black/60 dark:text-white/60">{w.tag}</span>
                  </span>
                  <span aria-hidden="true" className="ml-auto text-xl transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Tile>

        <Tile label="Tools" className="@3xl:col-span-1">
          <h3 className="text-sm font-medium text-black/60 dark:text-white/60">Daily tools</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {STACK.map((s) => (
              <li key={s} className="rounded-full border border-black/10 px-3 py-1 text-sm dark:border-white/15">
                {s}
              </li>
            ))}
          </ul>
        </Tile>

        <Tile label="Contact" className="bg-[#7c9cff]! text-[#0b1230]">
          <h3 className="text-sm font-medium opacity-70">Say hello</h3>
          <p className="mt-1 truncate font-semibold">{PROFILE.email}</p>
          <button type="button" onClick={copy} className={`mt-4 rounded-full bg-[#0b1230] px-4 py-2 text-sm font-semibold text-white ${focus}`}>
            {copied ? "Copied ✓" : "Copy email"}
          </button>
          <span role="status" className="sr-only">
            {copied ? "Email address copied" : ""}
          </span>
        </Tile>
      </div>
    </div>
  );
}
