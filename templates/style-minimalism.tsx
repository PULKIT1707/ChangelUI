/**
 * Minimalism. An architecture studio's one-page site with nothing extra: one typeface, one accent,
 * hairline rules and a lot of white space. The project index is a plain list; hovering or focusing
 * a row slides its details in and dims the others, so the page stays quiet until you ask for more.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace PROJECTS with
 * your own work. Wrap your app in <MotionConfig reducedMotion="user">; under reduced motion the
 * entrance fades are off and rows switch without sliding.
 */
import { durations, easings } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { motion } from "motion/react";
import { useState } from "react";
const PROJECTS = [
  { name: "House on the Ridge", place: "Lisbon", year: "2026", kind: "Residential" },
  { name: "Quiet Library", place: "Kyoto", year: "2025", kind: "Civic" },
  { name: "Salt Pavilion", place: "Valparaíso", year: "2024", kind: "Cultural" },
  { name: "Courtyard Studios", place: "Oslo", year: "2023", kind: "Workplace" },
  { name: "Stone Bath", place: "Matera", year: "2022", kind: "Hospitality" },
];
const FILTERS = ["All", "Residential", "Civic", "Cultural", "Workplace", "Hospitality"] as const;
export default function StyleMinimalism() {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const shown = PROJECTS.filter((p) => filter === "All" || p.kind === filter);
  const enter = (i: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: durations.page * 2, ease: easings.out, delay: 0.08 * i },
        };
  return (
    <div className="@container min-h-[760px] bg-pui-background font-sans text-pui-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-8 @3xl:px-10">
        <a href="#top" className="text-sm font-medium tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pui-ring">
          Atelier Nord
        </a>
        <nav aria-label="Main">
          <ul className="flex gap-6 text-sm text-pui-muted-foreground">
            {["Work", "Studio", "Contact"].map((label) => (
              <li key={label}>
                <a
                  href={`#${label.toLowerCase()}`}
                  className="transition-colors duration-200 hover:text-pui-foreground focus-visible:text-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pui-ring motion-reduce:transition-none"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <div id="top" className="mx-auto max-w-5xl px-6 @3xl:px-10">
        <section className="py-20 @3xl:py-32">
          <motion.p {...enter(0)} className="text-xs uppercase tracking-[0.3em] text-pui-muted-foreground">
            Architecture, since 2009
          </motion.p>
          <motion.h2 {...enter(1)} className="mt-6 max-w-3xl text-4xl font-light leading-[1.1] tracking-tight text-balance @3xl:text-6xl">
            We design buildings that ask for <span className="text-pui-primary-text">less</span>.
          </motion.h2>
          <motion.p {...enter(2)} className="mt-8 max-w-md text-base leading-relaxed text-pui-muted-foreground">
            Fewer materials, more light, and rooms that stay useful for a hundred years.
          </motion.p>
        </section>
        <section id="work" aria-labelledby="work-title" className="border-t border-pui-border py-16">
          <div className="flex flex-col gap-6 @2xl:flex-row @2xl:items-baseline @2xl:justify-between">
            <h3 id="work-title" className="text-sm font-medium">
              Selected work <span className="text-pui-muted-foreground">({shown.length})</span>
            </h3>
            <div role="radiogroup" aria-label="Filter by type" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={filter === f}
                  onClick={() => setFilter(f)}
                  className="relative pb-1 text-pui-muted-foreground transition-colors duration-200 hover:text-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pui-ring aria-checked:text-pui-foreground motion-reduce:transition-none"
                >
                  {f}
                  {filter === f && (
                    <motion.span
                      layoutId={reduced ? undefined : "min-filter"}
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-px h-px bg-pui-foreground"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-10" onMouseLeave={() => setActive(null)}>
            {shown.map((p, i) => {
              const dim = active !== null && active !== i;
              return (
                <li key={p.name} className="border-b border-pui-border">
                  <a
                    href={`#project-${i}`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    className="group grid grid-cols-[1fr_auto] items-baseline gap-4 py-6 transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring motion-reduce:transition-none @2xl:grid-cols-[3rem_1fr_10rem_4rem]"
                    style={{ opacity: dim ? 0.35 : 1 }}
                  >
                    <span className="hidden text-xs tabular-nums text-pui-muted-foreground @2xl:block">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-xl font-light tracking-tight @3xl:text-2xl">
                      <motion.span
                        className="inline-block"
                        animate={{ x: active === i && !reduced ? 8 : 0 }}
                        transition={{ duration: durations.slow, ease: easings.out }}
                      >
                        {p.name}
                      </motion.span>
                    </span>
                    <span className="hidden text-sm text-pui-muted-foreground @2xl:block">
                      {p.place} · {p.kind}
                    </span>
                    <span className="text-right text-sm tabular-nums text-pui-muted-foreground">{p.year}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
        <section id="studio" aria-labelledby="studio-title" className="grid gap-10 border-t border-pui-border py-16 @3xl:grid-cols-3">
          <h3 id="studio-title" className="text-sm font-medium">
            Studio
          </h3>
          <dl className="grid grid-cols-3 gap-6 @3xl:col-span-2">
            {[
              ["17", "years"],
              ["42", "buildings"],
              ["9", "people"],
            ].map(([n, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="text-4xl font-light tabular-nums">{n}</dd>
                <dd className="mt-1 text-sm text-pui-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        </section>
        <footer id="contact" className="flex flex-col gap-4 border-t border-pui-border py-16 text-sm @2xl:flex-row @2xl:justify-between">
          <a
            href="mailto:hello@example.com"
            className="text-2xl font-light tracking-tight underline decoration-pui-border underline-offset-8 transition-colors duration-200 hover:decoration-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pui-ring motion-reduce:transition-none"
          >
            hello@example.com
            <svg aria-hidden="true" viewBox="0 0 16 16" className="ml-3 inline size-5 align-middle" fill="none" stroke="currentColor" strokeWidth={1.2}>
              <path d="M4 12 12 4M5.5 4H12v6.5" />
            </svg>
          </a>
          <p className="text-pui-muted-foreground">Storgata 12, Oslo</p>
        </footer>
      </div>
    </div>
  );
}
