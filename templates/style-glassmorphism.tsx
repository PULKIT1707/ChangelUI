/**
 * Glassmorphism. A smart-home dashboard of frosted panels floating over slow colour blobs: weather,
 * room scenes, light switches with a brightness slider and today's energy use. Each panel is a
 * translucent fill with a backdrop blur, a thin bright edge and a soft shadow, and text sits on a
 * fill strong enough to keep its contrast in light and dark.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace ROOMS and
 * ENERGY with your data. Wrap your app in <MotionConfig reducedMotion="user">; under reduced
 * motion the blobs hold still.
 */
import { springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { motion } from "motion/react";
import { useId, useState } from "react";
const glass =
  "rounded-3xl border border-white/50 bg-white/45 shadow-[0_8px_32px_-8px_rgb(30_20_80/0.25)] backdrop-blur-xl dark:border-white/15 dark:bg-white/[0.08]";
const SCENES = ["Morning", "Focus", "Movie", "Away"] as const;
const ROOMS = [
  { id: "living", name: "Living room", temp: 21.5, on: true, level: 70 },
  { id: "kitchen", name: "Kitchen", temp: 22, on: false, level: 100 },
  { id: "bedroom", name: "Bedroom", temp: 19, on: true, level: 30 },
];
const ENERGY = [0.2, 0.15, 0.1, 0.1, 0.3, 0.8, 1.2, 0.9, 0.6, 0.5, 0.7, 0.9, 1.1, 0.8, 0.6, 0.7, 1, 1.6, 1.9, 1.5, 1.1, 0.8, 0.5, 0.3];
const BLOBS = [
  { className: "left-[-10%] top-[-10%] size-[30rem] bg-[#8b5cf6]", x: [0, 60, 0], y: [0, 40, 0] },
  { className: "right-[-8%] top-[20%] size-[26rem] bg-[#06b6d4]", x: [0, -50, 0], y: [0, 60, 0] },
  { className: "bottom-[-15%] left-[30%] size-[28rem] bg-[#f472b6]", x: [0, 40, 0], y: [0, -50, 0] },
];
function Bulb({ on }: { on: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3Z" />
    </svg>
  );
}
export default function StyleGlassmorphism() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [scene, setScene] = useState<(typeof SCENES)[number]>("Focus");
  const [rooms, setRooms] = useState(ROOMS);
  const update = (roomId: string, patch: Partial<(typeof ROOMS)[number]>) =>
    setRooms((list) => list.map((r) => (r.id === roomId ? { ...r, ...patch } : r)));
  const total = ENERGY.reduce((a, b) => a + b, 0);
  const max = Math.max(...ENERGY);
  const lit = rooms.filter((r) => r.on).length;
  return (
    <div className="@container relative isolate min-h-[760px] overflow-hidden bg-[#eef0ff] p-6 text-[#1e1b3a] dark:bg-[#0c0a1f] dark:text-white @3xl:p-10">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {BLOBS.map((b, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full opacity-70 blur-3xl dark:opacity-50 ${b.className}`}
            animate={reduced ? undefined : { x: b.x, y: b.y }}
            transition={{ duration: 14 + i * 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm opacity-80">Saturday, 14 November</p>
          <h2 className="text-3xl font-semibold tracking-tight">Good evening, Sam</h2>
        </div>
        <p className={`${glass} px-4 py-2 text-sm`}>
          {lit} of {rooms.length} rooms lit
        </p>
      </header>
      <div className="mt-8 grid gap-5 @3xl:grid-cols-3">
        <section aria-labelledby={`${id}-weather`} className={`${glass} p-6`}>
          <h3 id={`${id}-weather`} className="text-sm font-medium opacity-80">
            Outside
          </h3>
          <div className="mt-3 flex items-center gap-4">
            <svg aria-hidden="true" viewBox="0 0 64 64" className="size-16">
              <circle cx="24" cy="24" r="12" fill="#fbbf24" />
              <path d="M20 50h28a10 10 0 0 0 0-20 14 14 0 0 0-26.5 4A8 8 0 0 0 20 50Z" fill="white" fillOpacity={0.9} />
            </svg>
            <p className="text-5xl font-light tabular-nums">12°</p>
          </div>
          <p className="mt-2 text-sm opacity-80">Partly cloudy. Low of 6° tonight.</p>
        </section>
        <section aria-labelledby={`${id}-scenes`} className={`${glass} p-6 @3xl:col-span-2`}>
          <h3 id={`${id}-scenes`} className="text-sm font-medium opacity-80">
            Scene
          </h3>
          <div role="radiogroup" aria-labelledby={`${id}-scenes`} className="mt-4 grid grid-cols-2 gap-3 @xl:grid-cols-4">
            {SCENES.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={scene === s}
                onClick={() => setScene(s)}
                className="relative rounded-2xl border border-white/40 px-4 py-4 text-left text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring dark:border-white/10"
              >
                {scene === s && (
                  <motion.span
                    layoutId={reduced ? undefined : `${id}-scene`}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl bg-white/70 shadow-sm dark:bg-white/20"
                    transition={springs.snappy}
                  />
                )}
                <span className="relative">{s}</span>
              </button>
            ))}
          </div>
        </section>
        <section aria-labelledby={`${id}-rooms`} className={`${glass} p-6 @3xl:col-span-2`}>
          <h3 id={`${id}-rooms`} className="text-sm font-medium opacity-80">
            Lights
          </h3>
          <ul className="mt-4 grid gap-3">
            {rooms.map((room) => (
              <li key={room.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl bg-white/40 p-4 dark:bg-white/5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={room.on}
                  aria-label={`${room.name} lights`}
                  onClick={() => update(room.id, { on: !room.on })}
                  className={`grid size-10 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring motion-reduce:transition-none ${room.on ? "bg-[#fbbf24] text-[#3b2600]" : "bg-white/50 dark:bg-white/10"}`}
                >
                  <Bulb on={room.on} />
                </button>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{room.name}</p>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={room.level}
                    disabled={!room.on}
                    aria-label={`${room.name} brightness`}
                    aria-valuetext={`${room.level}%`}
                    onChange={(e) => update(room.id, { level: Number(e.target.value) })}
                    className="mt-2 w-full accent-[#8b5cf6] disabled:opacity-40"
                  />
                </div>
                <p className="text-right text-sm tabular-nums">
                  {room.on ? `${room.level}%` : "Off"}
                  <span className="block text-xs opacity-70">{room.temp}°</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby={`${id}-energy`} className={`${glass} p-6`}>
          <h3 id={`${id}-energy`} className="text-sm font-medium opacity-80">
            Energy today
          </h3>
          <p className="mt-2 text-3xl font-light tabular-nums">
            {total.toFixed(1)} <span className="text-base">kWh</span>
          </p>
          <svg role="img" aria-label={`Hourly use, peak ${max} kWh at 18:00`} viewBox="0 0 240 100" className="mt-4 h-28 w-full" preserveAspectRatio="none">
            {ENERGY.map((v, i) => (
              <motion.rect
                key={i}
                x={i * 10 + 1}
                width={7}
                rx={3}
                fill="currentColor"
                fillOpacity={v === max ? 0.95 : 0.45}
                initial={reduced ? false : { y: 100, height: 0 }}
                animate={{ y: 100 - (v / max) * 96, height: (v / max) * 96 }}
                transition={{ ...springs.gentle, delay: i * 0.02 }}
              />
            ))}
          </svg>
          <p className="mt-2 flex justify-between text-xs opacity-70">
            <span>00:00</span>
            <span>12:00</span>
            <span>23:00</span>
          </p>
        </section>
      </div>
    </div>
  );
}
