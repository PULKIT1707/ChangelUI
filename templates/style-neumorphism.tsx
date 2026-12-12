/**
 * Neumorphism. A thermostat app where every control is pressed out of, or into, one soft surface:
 * raised cards cast a light shadow up-left and a dark one down-right, and pressed controls flip
 * both shadows inward. Because the style has no borders, the active state also changes colour and
 * every control keeps a visible focus ring, so it still reads for low-vision and keyboard users.
 *
 * Copy-only template. It is responsive to its container (container queries). The surface is one
 * token (--neu) with a light and a dark value. The dial is a slider: drag isn't required, use the
 * arrow keys or the − / + buttons. Wrap your app in <MotionConfig reducedMotion="user">.
 */
import { springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { motion } from "motion/react";
import { useId, useState, type KeyboardEvent } from "react";
const MIN = 10;
const MAX = 30;
const raised = "shadow-[8px_8px_16px_var(--neu-dark),-8px_-8px_16px_var(--neu-light)]";
const pressed = "shadow-[inset_5px_5px_10px_var(--neu-dark),inset_-5px_-5px_10px_var(--neu-light)]";
const MODES = [
  { id: "heat", label: "Heat" },
  { id: "cool", label: "Cool" },
  { id: "auto", label: "Auto" },
  { id: "off", label: "Off" },
] as const;
const SCHEDULE = [
  { time: "06:30", label: "Wake", temp: 21 },
  { time: "09:00", label: "Away", temp: 17 },
  { time: "18:00", label: "Home", temp: 21.5 },
  { time: "22:30", label: "Sleep", temp: 18 },
];
/** Arc on a 200-unit box, from 135° sweeping `fraction` of 270°. */
function arc(fraction: number) {
  const r = 80;
  const start = (135 * Math.PI) / 180;
  const end = start + Math.max(0.001, fraction) * ((270 * Math.PI) / 180);
  const p = (a: number) => `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
  return `M ${p(start)} A ${r} ${r} 0 ${end - start > Math.PI ? 1 : 0} 1 ${p(end)}`;
}
export default function StyleNeumorphism() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [target, setTarget] = useState(21.5);
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("heat");
  const [eco, setEco] = useState(true);
  const set = (v: number) => setTarget(Math.min(MAX, Math.max(MIN, Math.round(v * 2) / 2)));
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowUp: 0.5, ArrowRight: 0.5, ArrowDown: -0.5, ArrowLeft: -0.5, PageUp: 2, PageDown: -2 }[e.key];
    if (e.key === "Home") set(MIN);
    else if (e.key === "End") set(MAX);
    else if (step === undefined) return;
    else set(target + step);
    e.preventDefault();
  };
  const off = mode === "off";
  const fraction = (target - MIN) / (MAX - MIN);
  return (
    <div className="@container min-h-[760px] bg-(--neu) p-6 text-[#4a5568] [--neu-dark:#b8bec7] [--neu-light:#ffffff] [--neu:#e4e9f0] dark:text-[#c8d0dc] dark:[--neu-dark:#16181d] dark:[--neu-light:#363b45] dark:[--neu:#262a31] @3xl:p-12">
      <header className="mx-auto flex max-w-4xl items-center justify-between">
        <div>
          <p className="text-sm">Living room</p>
          <h2 className="text-2xl font-semibold tracking-tight text-[#2d3748] dark:text-white">Climate</h2>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={eco}
          onClick={() => setEco((v) => !v)}
          className={`flex items-center gap-3 rounded-full px-5 py-3 text-sm font-medium transition-shadow duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pui-ring motion-reduce:transition-none ${eco ? `${pressed} text-[#2f855a] dark:text-[#68d391]` : raised}`}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round">
            <path d="M4 16c0-7 4-11 12-12-1 8-5 12-12 12Zm0 0 6-6" />
          </svg>
          Eco
        </button>
      </header>
      <div className="mx-auto mt-10 grid max-w-4xl gap-8 @3xl:grid-cols-[1fr_18rem]">
        <section aria-labelledby={`${id}-dial`} className={`grid place-items-center rounded-[2.5rem] p-8 ${raised}`}>
          <h3 id={`${id}-dial`} className="sr-only">
            Target temperature
          </h3>
          <div
            role="slider"
            tabIndex={off ? -1 : 0}
            aria-labelledby={`${id}-dial`}
            aria-valuemin={MIN}
            aria-valuemax={MAX}
            aria-valuenow={target}
            aria-valuetext={off ? "Off" : `${target.toFixed(1)} degrees`}
            aria-disabled={off}
            onKeyDown={off ? undefined : onKey}
            className={`relative grid size-64 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-pui-ring ${raised}`}
          >
            <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute inset-0 size-full">
              <path d={arc(1)} fill="none" stroke="var(--neu-dark)" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
              <motion.path
                d={arc(fraction)}
                fill="none"
                stroke={off ? "var(--neu-dark)" : mode === "cool" ? "#4299e1" : "#ed8936"}
                strokeWidth={10}
                strokeLinecap="round"
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={springs.gentle}
              />
            </svg>
            <div className={`grid size-40 place-items-center rounded-full text-center ${pressed}`}>
              <div>
                <motion.p
                  key={off ? "off" : target}
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-4xl font-light tabular-nums text-[#2d3748] dark:text-white"
                >
                  {off ? "Off" : `${target.toFixed(1)}°`}
                </motion.p>
                <p className="text-xs">Now 19.8°</p>
              </div>
            </div>
          </div>
          <div className="mt-8 flex gap-6">
            {[
              { label: "Lower temperature", delta: -0.5, d: "M5 10h10" },
              { label: "Raise temperature", delta: 0.5, d: "M5 10h10M10 5v10" },
            ].map((b) => (
              <motion.button
                key={b.label}
                type="button"
                aria-label={b.label}
                disabled={off}
                onClick={() => set(target + b.delta)}
                whileTap={reduced ? undefined : { scale: 0.94 }}
                className={`grid size-14 place-items-center rounded-full transition-shadow duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pui-ring active:shadow-[inset_5px_5px_10px_var(--neu-dark),inset_-5px_-5px_10px_var(--neu-light)] disabled:opacity-40 motion-reduce:transition-none ${raised}`}
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                  <path d={b.d} />
                </svg>
              </motion.button>
            ))}
          </div>
        </section>
        <div className="grid content-start gap-8">
          <section aria-labelledby={`${id}-mode`} className={`rounded-[2rem] p-6 ${raised}`}>
            <h3 id={`${id}-mode`} className="text-sm font-medium">
              Mode
            </h3>
            <div role="radiogroup" aria-labelledby={`${id}-mode`} className="mt-4 grid grid-cols-2 gap-4">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={mode === m.id}
                  onClick={() => setMode(m.id)}
                  className={`rounded-2xl py-3 text-sm font-medium transition-shadow duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pui-ring motion-reduce:transition-none ${mode === m.id ? `${pressed} text-[#2d3748] dark:text-white` : raised}`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </section>
          <section aria-labelledby={`${id}-sched`} className={`rounded-[2rem] p-6 ${raised}`}>
            <h3 id={`${id}-sched`} className="text-sm font-medium">
              Today
            </h3>
            <ol className="mt-4 grid gap-3">
              {SCHEDULE.map((s) => (
                <li key={s.time} className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm ${pressed}`}>
                  <span className="tabular-nums">{s.time}</span>
                  <span>{s.label}</span>
                  <span className="font-medium tabular-nums text-[#2d3748] dark:text-white">{s.temp}°</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
