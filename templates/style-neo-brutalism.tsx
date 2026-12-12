/**
 * Neo Brutalism. A landing page for an invoicing app in the friendly take on brutalism: thick black
 * outlines, hard offset shadows with no blur, flat saturated fills and chunky type. Buttons press
 * down into their own shadow, and the billing switch slides a hard-edged thumb.
 *
 * Copy-only template. It is responsive to its container (container queries). Fills keep black ink
 * in both themes; the page and the shadow colour swap in dark mode. Wrap your app in
 * <MotionConfig reducedMotion="user">; under reduced motion the stickers stop wobbling and the
 * switch and prices change without animating.
 */
import { springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { motion } from "motion/react";
import { useId, useState } from "react";

const box = "border-[3px] border-black shadow-[6px_6px_0_var(--nb-shadow)]";
const press =
  "transition-[transform,box-shadow] duration-100 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_var(--nb-shadow)] active:translate-x-1.5 active:translate-y-1.5 active:shadow-[0_0_0_var(--nb-shadow)] motion-reduce:transition-none";
const focus = "focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-pui-ring";

const FEATURES = [
  { title: "Send in 30 seconds", body: "Pick a client, add lines, hit send. We fill in tax and due dates.", fill: "bg-[#ffde59]", d: "M4 12 20 4l-6 16-3-7z" },
  { title: "Nudges that work", body: "Polite reminders go out on day 3, 7 and 14 until it's paid.", fill: "bg-[#ff90e8]", d: "M12 4a6 6 0 0 1 6 6v4l2 3H4l2-3v-4a6 6 0 0 1 6-6Zm-2 15h4" },
  { title: "Paid, any way", body: "Cards, bank transfer and wallets. Money lands in two days.", fill: "bg-[#90e0ef]", d: "M3 7h18v10H3zM3 11h18M7 15h3" },
];

const PLANS = [
  { name: "Solo", monthly: 0, note: "5 invoices a month", fill: "bg-white" },
  { name: "Studio", monthly: 12, note: "Unlimited invoices, 3 seats", fill: "bg-[#b8ff9f]", popular: true },
  { name: "Agency", monthly: 29, note: "Unlimited seats, client portal", fill: "bg-white" },
];

export default function StyleNeoBrutalism() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [yearly, setYearly] = useState(true);

  return (
    <div className="@container min-h-[760px] bg-[#fff4e0] p-6 font-sans text-black [--nb-shadow:#000] dark:bg-[#17151c] dark:text-white dark:[--nb-shadow:#f4f0ff] @3xl:p-10">
      <header className="mx-auto flex max-w-5xl items-center justify-between">
        <p className={`bg-[#ffde59] px-3 py-1 text-xl font-black text-black ${box}`}>billbop</p>
        <a href="#signup" className={`bg-white px-4 py-2 font-bold text-black ${box} ${press} ${focus}`}>
          Log in
        </a>
      </header>

      <section className="mx-auto mt-12 grid max-w-5xl items-center gap-10 @3xl:grid-cols-[1.2fr_1fr]">
        <div>
          <p className={`inline-block -rotate-2 bg-[#ff90e8] px-3 py-1 text-sm font-black text-black ${box}`}>NEW · RECURRING INVOICES</p>
          <h2 className="mt-6 text-[clamp(2.5rem,7cqw,4.5rem)] leading-[0.95] font-black tracking-tight">
            Get paid before you finish your coffee.
          </h2>
          <p className="mt-5 max-w-md text-lg font-medium">Invoices, reminders and payments for freelancers who would rather be doing the work.</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#signup" className={`bg-[#ffde59] px-6 py-3 text-lg font-black text-black ${box} ${press} ${focus}`}>
              Start free →
            </a>
            <a href="#demo" className={`bg-white px-6 py-3 text-lg font-bold text-black ${box} ${press} ${focus}`}>
              Watch demo
            </a>
          </div>
        </div>
        <div className="relative">
          <div className={`rotate-2 bg-white p-6 text-black ${box}`}>
            <div className="flex justify-between pr-16 font-black">
              <span>INVOICE #0142</span>
              <span className="bg-[#b8ff9f] px-2 border-2 border-black">PAID</span>
            </div>
            <ul className="mt-5 grid gap-2 font-medium">
              <li className="flex justify-between border-b-2 border-black pb-2"><span>Logo design</span><span>$900</span></li>
              <li className="flex justify-between border-b-2 border-black pb-2"><span>Brand guide</span><span>$450</span></li>
              <li className="flex justify-between text-xl font-black"><span>Total</span><span>$1,350</span></li>
            </ul>
          </div>
          <motion.div
            aria-hidden="true"
            className={`absolute -top-6 -right-3 grid size-20 place-items-center rounded-full bg-[#90e0ef] text-center text-xs font-black text-black ${box}`}
            animate={reduced ? undefined : { rotate: [-8, 8, -8] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            2 DAYS
            <br />
            TO BANK
          </motion.div>
        </div>
      </section>

      <section aria-label="Features" className="mx-auto mt-16 grid max-w-5xl gap-6 @2xl:grid-cols-3">
        {FEATURES.map((f) => (
          <article key={f.title} className={`p-5 text-black ${f.fill} ${box}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-9 border-[3px] border-black bg-white p-1" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
              <path d={f.d} />
            </svg>
            <h3 className="mt-4 text-xl font-black">{f.title}</h3>
            <p className="mt-2 font-medium">{f.body}</p>
          </article>
        ))}
      </section>

      <section aria-labelledby={`${id}-price`} className="mx-auto mt-16 max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 id={`${id}-price`} className="text-3xl font-black">
            Pricing
          </h3>
          <button
            type="button"
            role="switch"
            aria-checked={yearly}
            onClick={() => setYearly((v) => !v)}
            className={`flex items-center gap-3 bg-white px-3 py-2 font-bold text-black ${box} ${focus}`}
          >
            Bill yearly
            <span className={`relative flex h-7 w-12 border-[3px] border-black ${yearly ? "justify-end bg-[#b8ff9f]" : "justify-start bg-[#eee]"}`}>
              <motion.span layout transition={reduced ? { duration: 0 } : springs.snappy} className="block h-full w-5 border-x-[3px] border-black bg-[#ff90e8]" />
            </span>
            <span className="bg-[#ffde59] px-1.5 text-xs border-2 border-black">-20%</span>
          </button>
        </div>
        <ul className="mt-8 grid gap-6 @2xl:grid-cols-3">
          {PLANS.map((p) => {
            const price = yearly ? Math.round(p.monthly * 0.8) : p.monthly;
            return (
              <li key={p.name} className={`relative p-6 text-black ${p.fill} ${box}`}>
                {p.popular && <span className="absolute -top-4 left-4 border-2 border-black bg-[#ff90e8] px-2 text-sm font-black">MOST PICKED</span>}
                <p className="text-xl font-black">{p.name}</p>
                <motion.p key={price} initial={reduced ? false : { y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={springs.bouncy} className="mt-3 text-5xl font-black tabular-nums">
                  ${price}
                  <span className="text-base font-bold">/mo</span>
                </motion.p>
                <p className="mt-3 font-medium">{p.note}</p>
                <a href="#signup" className={`mt-6 block bg-black px-4 py-2.5 text-center font-black text-white ${box} ${press} ${focus}`}>
                  Choose {p.name}
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
