/**
 * Cyberpunk. A neon job board for freelance netrunners: near-black panels with clipped corners,
 * acid yellow, cyan and magenta glows, scanlines, a glitching headline, a skyline with lit windows
 * and monospace HUD readouts. Picking a contract updates the briefing panel, and accepting it moves
 * the contract to "in progress".
 *
 * Copy-only template. It is responsive to its container (container queries). Replace CONTRACTS with
 * your data. Wrap your app in <MotionConfig reducedMotion="user">; under reduced motion the headline
 * doesn't glitch, the scan line stops and the risk bars draw instantly.
 */
import { durations, easings } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { motion } from "motion/react";
import { useId, useState } from "react";

const CONTRACTS = [
  { id: "c-117", title: "Ghost the toll grid", client: "Kessler Freight", pay: 12400, risk: 0.42, district: "Dockside", eta: "03:00" },
  { id: "c-204", title: "Recover a wiped memory core", client: "Anonymous", pay: 31800, risk: 0.81, district: "Old Arcology", eta: "01:30" },
  { id: "c-309", title: "Audit a clinic's firewall", client: "Mercy Ward 9", pay: 6900, risk: 0.18, district: "Midtown", eta: "08:00" },
  { id: "c-412", title: "Escort a data courier", client: "Lotus Syndicate", pay: 18250, risk: 0.63, district: "Neon Row", eta: "23:45" },
];
const clip = "[clip-path:polygon(0_0,calc(100%-18px)_0,100%_18px,100%_100%,18px_100%,0_calc(100%-18px))]";
// clip-path cuts off outlines, so clipped controls show focus as an inset ring instead.
const focus = "focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_3px_#00f0ff]";
const riskColor = (r: number) => (r > 0.7 ? "#ff2a6d" : r > 0.4 ? "#fcee0a" : "#05ffa1");
const BUILDINGS = [
  [0, 70, 40],
  [44, 40, 30],
  [78, 85, 46],
  [128, 55, 28],
  [160, 25, 38],
  [202, 65, 52],
  [258, 45, 30],
  [292, 80, 44],
  [340, 35, 60],
] as const;

export default function StyleCyberpunk() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [sel, setSel] = useState("c-204");
  const [taken, setTaken] = useState<string[]>([]);
  const c = CONTRACTS.find((x) => x.id === sel) ?? CONTRACTS[0];
  if (!c) return null;
  const isTaken = taken.includes(c.id);

  return (
    <div className="@container relative min-h-[760px] overflow-hidden bg-[#f1f0ea] p-5 font-mono text-[#0b0c10] dark:bg-[#07080d] dark:text-[#e6f7ff] @3xl:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgb(0_0_0/0.05)_0_1px,transparent_1px_3px)] dark:bg-[repeating-linear-gradient(0deg,rgb(0_240_255/0.05)_0_1px,transparent_1px_3px)]" />
      {!reduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-[#00f0ff]/10 to-transparent"
          animate={{ top: ["-10%", "110%"] }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
      )}

      <div className="relative mx-auto max-w-5xl">
        <header className={`relative overflow-hidden bg-[#0b0c10] p-6 text-[#e6f7ff] ${clip}`}>
          <svg viewBox="0 0 400 100" className="absolute inset-x-0 bottom-0 h-24 w-full opacity-80" preserveAspectRatio="none" aria-hidden="true">
            {BUILDINGS.map(([x, h, w]) => (
              <g key={x}>
                <rect x={x} y={100 - h} width={w} height={h} fill="#151826" stroke="#ff2a6d" strokeOpacity="0.5" />
                {Array.from({ length: Math.floor(h / 14) }, (_, r) => (
                  <rect key={r} x={x + 6} y={100 - h + 6 + r * 14} width={w - 12} height="3" fill={r % 3 ? "#00f0ff" : "#fcee0a"} opacity={0.35 + ((x + r) % 5) * 0.1} />
                ))}
              </g>
            ))}
          </svg>
          <p className="relative text-xs tracking-[0.35em] text-[#00f0ff]">// NIGHT CITY · GIG NETWORK v2.077</p>
          <motion.h2
            className="relative mt-2 text-4xl font-black tracking-tight text-[#fcee0a] uppercase @3xl:text-6xl"
            style={{ textShadow: "2px 0 #ff2a6d, -2px 0 #00f0ff" }}
            animate={reduced ? undefined : { x: [0, -2, 3, 0, 0], skewX: [0, 6, -4, 0, 0] }}
            transition={{ duration: 0.4, repeat: Infinity, repeatDelay: 3.2 }}
          >
            Fixer_Board
          </motion.h2>
          <p className="relative mt-2 mb-12 max-w-md text-sm text-[#e6f7ff]/80">Verified gigs, escrowed pay. Pick a contract, read the brief, jack in.</p>
        </header>

        <div className="mt-6 grid gap-5 @3xl:grid-cols-[1fr_22rem]">
          <section aria-labelledby={`${id}-list`}>
            <h3 id={`${id}-list`} className="text-xs tracking-[0.3em] text-[#ff2a6d] uppercase">
              &gt; Open contracts [{CONTRACTS.length - taken.length}]
            </h3>
            <div role="radiogroup" aria-labelledby={`${id}-list`} className="mt-3 grid gap-3">
              {CONTRACTS.map((k) => {
                const on = k.id === sel;
                return (
                  <button
                    key={k.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setSel(k.id)}
                    className={`relative grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-l-4 p-4 text-left ${clip} ${on ? "border-[#fcee0a] bg-[#0b0c10] text-[#e6f7ff] shadow-[0_0_24px_rgb(252_238_10/0.25)]" : "border-[#00f0ff] bg-white hover:bg-[#e6f7ff] dark:bg-[#11131c] dark:hover:bg-[#161a28]"} ${focus}`}
                  >
                    <span className="min-w-0">
                      <span className="block text-xs opacity-70">
                        {k.id.toUpperCase()} · {k.district}
                        {taken.includes(k.id) && <span className="ml-2 text-[#05ffa1]">[IN PROGRESS]</span>}
                      </span>
                      <span className="block truncate font-bold">{k.title}</span>
                    </span>
                    <span className={`font-bold tabular-nums ${on ? "text-[#fcee0a]" : "text-[#d4005a] dark:text-[#fcee0a]"}`}>€$ {k.pay.toLocaleString("en-US")}</span>
                    <svg viewBox="0 0 100 6" className="col-span-2 h-1.5 w-full" preserveAspectRatio="none" aria-hidden="true">
                      <rect width="100" height="6" fill="currentColor" opacity="0.12" />
                      <motion.rect
                        height="6"
                        fill={riskColor(k.risk)}
                        initial={reduced ? false : { width: 0 }}
                        animate={{ width: k.risk * 100 }}
                        transition={{ duration: durations.slow, ease: easings.out }}
                      />
                    </svg>
                  </button>
                );
              })}
            </div>
          </section>

          <section aria-labelledby={`${id}-brief`} className={`self-start bg-[#0b0c10] p-5 text-[#e6f7ff] ${clip}`}>
            <h3 id={`${id}-brief`} className="text-xs tracking-[0.3em] text-[#00f0ff] uppercase">
              &gt; Briefing
            </h3>
            <motion.div key={c.id} initial={reduced ? false : { opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: durations.base, ease: easings.out }}>
              <p className="mt-3 text-xl font-bold text-[#fcee0a]">{c.title}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                {[
                  ["Client", c.client],
                  ["District", c.district],
                  ["Window", `${c.eta} local`],
                  ["Payout", `€$ ${c.pay.toLocaleString("en-US")}`],
                ].map(([k, v]) => (
                  <div key={k} className="border border-[#00f0ff]/30 p-2">
                    <dt className="text-[10px] tracking-widest text-[#00f0ff]/80 uppercase">{k}</dt>
                    <dd className="truncate">{v}</dd>
                  </div>
                ))}
              </dl>
              <svg viewBox="0 0 120 70" className="mx-auto mt-5 block w-48" role="img" aria-label={`Threat level ${Math.round(c.risk * 100)} percent`}>
                <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke="#1d2233" strokeWidth="10" />
                <motion.path
                  d="M10 62 A50 50 0 0 1 110 62"
                  fill="none"
                  stroke={riskColor(c.risk)}
                  strokeWidth="10"
                  initial={reduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: c.risk }}
                  transition={{ duration: durations.slow, ease: easings.out }}
                  style={{ filter: `drop-shadow(0 0 4px ${riskColor(c.risk)})` }}
                />
                <text x="60" y="56" textAnchor="middle" className="fill-[#e6f7ff] text-[18px] font-bold">
                  {Math.round(c.risk * 100)}%
                </text>
              </svg>
              <p className="text-center text-[10px] tracking-[0.3em] text-[#e6f7ff]/70 uppercase">Threat level</p>
              <button
                type="button"
                disabled={isTaken}
                onClick={() => setTaken((t) => [...t, c.id])}
                className={`mt-5 w-full bg-[#fcee0a] py-3 font-black tracking-[0.2em] text-[#0b0c10] uppercase hover:bg-[#00f0ff] disabled:bg-[#05ffa1] ${clip} ${focus}`}
              >
                {isTaken ? "Contract accepted ✓" : "Accept contract"}
              </button>
              <p role="status" className="sr-only">
                {isTaken ? `${c.title} accepted` : ""}
              </p>
            </motion.div>
          </section>
        </div>
      </div>
    </div>
  );
}
