/**
 * Skeuomorphism. A music player dressed as a 1970s hi-fi deck: a walnut case, a brushed-aluminium
 * faceplate, a backlit LCD, glossy domed buttons, swinging VU needles and a knurled volume knob.
 * Every material is drawn with CSS gradients and inset shadows, with no images.
 *
 * Copy-only template. It is responsive to its container (container queries). The knob is a slider:
 * use the arrow keys, Page Up / Down, Home and End, or click it to step up. Wrap your app
 * in <MotionConfig reducedMotion="user">; under reduced motion the needles rest at their level and
 * the reels stop turning.
 */
import { springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { motion } from "motion/react";
import { useId, useState, type KeyboardEvent } from "react";

const TRACKS = [
  { title: "Harbour Lights", artist: "The Low Tides", time: "4:12" },
  { title: "Velvet Static", artist: "Mona Arcade", time: "3:47" },
  { title: "Slow Freight", artist: "Ola Brandt Trio", time: "5:03" },
  { title: "Paper Moonrise", artist: "June Halloway", time: "3:29" },
];

const wood =
  "bg-[linear-gradient(90deg,rgb(0_0_0/0.18),transparent_8%,transparent_92%,rgb(0_0_0/0.25)),repeating-linear-gradient(100deg,#6b3e1f_0px,#7a4826_6px,#5e341a_11px,#82502b_17px)]";
const metal =
  "bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.06)_0px,rgb(0_0_0/0.04)_1px,rgb(255_255_255/0.05)_2px),linear-gradient(180deg,#e8e9eb,#b9bcc1_55%,#d4d6d9)] shadow-[inset_0_1px_0_#fff,inset_0_-1px_0_rgb(0_0_0/0.3),0_2px_4px_rgb(0_0_0/0.4)]";
const dome =
  "bg-[radial-gradient(circle_at_35%_30%,#ffffff,#d6d8dc_40%,#8b8f96_100%)] shadow-[0_3px_0_#55585e,0_5px_8px_rgb(0_0_0/0.45),inset_0_-2px_3px_rgb(0_0_0/0.2)] active:translate-y-[2px] active:shadow-[0_1px_0_#55585e,0_2px_4px_rgb(0_0_0/0.45),inset_0_2px_4px_rgb(0_0_0/0.25)]";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb347]";

function Meter({ label, level, playing, reduced }: { label: string; level: number; playing: boolean; reduced: boolean }) {
  const rest = -50 + level * 70;
  return (
    <div className="rounded-md bg-[linear-gradient(180deg,#f6e7b8,#e8cf86)] p-2 shadow-[inset_0_2px_6px_rgb(0_0_0/0.5)]">
      <svg viewBox="0 0 120 70" className="block w-full" role="img" aria-label={`${label} level`}>
        <path d="M15 58 A55 55 0 0 1 105 58" fill="none" stroke="#3b2a12" strokeWidth={1.5} />
        <path d="M82 22 A55 55 0 0 1 105 58" fill="none" stroke="#c0392b" strokeWidth={4} />
        {[-50, -30, -10, 10, 30, 50].map((a) => (
          <path key={a} d="M60 10 v6" stroke="#3b2a12" strokeWidth={1.5} transform={`rotate(${a} 60 64)`} />
        ))}
        <text x="60" y="44" textAnchor="middle" fontSize="9" fill="#3b2a12" fontFamily="serif">VU {label}</text>
        <g transform="translate(60 64)">
          <motion.g
            initial={false}
            animate={{ rotate: playing && !reduced ? [rest - 6, rest + 10, rest - 2, rest + 6] : playing ? rest : -50 }}
            transition={playing && !reduced ? { duration: 1.1, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" } : springs.gentle}
          >
            <path d="M0 0 L0 -50" stroke="#1b1b1b" strokeWidth={1.6} strokeLinecap="round" />
            {/* Invisible twin keeps the group's box centred on the pivot, so it rotates around (0, 0). */}
            <path d="M0 0 L0 50" stroke="none" />
          </motion.g>
        </g>
        <circle cx="60" cy="64" r="5" fill="#2b2b2b" />
      </svg>
    </div>
  );
}

export default function StyleSkeuomorphism() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [playing, setPlaying] = useState(false);
  const [track, setTrack] = useState(0);
  const [volume, setVolume] = useState(6);
  const current = TRACKS[track] ?? { title: "", artist: "", time: "" };
  const level = volume / 10;

  const step = (dir: number) => setTrack((t) => (t + dir + TRACKS.length) % TRACKS.length);
  const setVol = (v: number) => setVolume(Math.min(10, Math.max(0, v)));
  const onKnobKey = (e: KeyboardEvent) => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 3, PageDown: -3 }[e.key];
    if (e.key === "Home") setVol(0);
    else if (e.key === "End") setVol(10);
    else if (d === undefined) return;
    else setVol(volume + d);
    e.preventDefault();
  };

  return (
    <div className="@container min-h-[760px] bg-[radial-gradient(ellipse_at_top,#f3ead8,#d9c9a8)] p-6 font-serif text-[#2b2116] dark:bg-[radial-gradient(ellipse_at_top,#3a2f24,#16110c)] dark:text-[#f1e6d0] @3xl:p-12">
      <h2 className="text-center text-3xl tracking-wide italic">The Listening Room</h2>
      <p className="mt-1 text-center text-sm opacity-75">Side A · Late-night selections</p>

      <section aria-label="Player" className={`mx-auto mt-8 max-w-3xl rounded-2xl p-4 shadow-[0_20px_40px_rgb(0_0_0/0.45)] ${wood}`}>
        <div className={`rounded-lg p-5 text-[#2b2b2b] ${metal}`}>
          <div className="flex items-center justify-between font-sans text-[11px] font-bold tracking-[0.3em] text-[#4a4d52]">
            <span>STEREO CASSETTE DECK</span>
            <span className="flex items-center gap-2">
              POWER
              <span aria-hidden="true" className={`size-2.5 rounded-full ${playing ? "bg-[#ff5b3a] shadow-[0_0_8px_#ff5b3a]" : "bg-[#6b2a1e]"}`} />
            </span>
          </div>

          <div className="mt-4 grid gap-4 @2xl:grid-cols-[1fr_auto]">
            <div className="rounded-md bg-[linear-gradient(180deg,#1e2a1c,#2d3f29)] p-4 font-mono text-[#9dff8a] shadow-[inset_0_3px_8px_rgb(0_0_0/0.8)] [text-shadow:0_0_6px_rgb(157_255_138/0.6)]" aria-live="polite">
              <p className="text-xs opacity-75">TRACK {String(track + 1).padStart(2, "0")} / {String(TRACKS.length).padStart(2, "0")}</p>
              <p className="mt-1 truncate text-xl">{current.title.toUpperCase()}</p>
              <p className="truncate text-sm opacity-80">{current.artist} · {current.time}</p>
              <div className="mt-3 flex items-center gap-6" aria-hidden="true">
                {[0, 1].map((r) => (
                  <motion.svg
                    key={r}
                    viewBox="0 0 40 40"
                    className="size-10"
                    animate={playing && !reduced ? { rotate: 360 } : undefined}
                    transition={{ duration: 2.4, ease: "linear", repeat: Infinity }}
                  >
                    <circle cx="20" cy="20" r="18" fill="none" stroke="#9dff8a" strokeWidth={2} />
                    <path d="M20 4v8M20 28v8M4 20h8M28 20h8" stroke="#9dff8a" strokeWidth={3} />
                  </motion.svg>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 @2xl:w-64">
              <Meter label="L" level={level} playing={playing} reduced={reduced} />
              <Meter label="R" level={Math.max(0, level - 0.08)} playing={playing} reduced={reduced} />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-6">
            <div className="flex gap-3">
              {[
                { label: "Previous track", d: "M4 4v12M16 4 7 10l9 6z", on: () => step(-1) },
                { label: playing ? "Pause" : "Play", d: playing ? "M6 4v12M14 4v12" : "M6 4v12l10-6z", on: () => setPlaying((p) => !p), pressed: playing },
                { label: "Next track", d: "M16 4v12M4 4l9 6-9 6z", on: () => step(1) },
              ].map((b) => (
                <button key={b.label} type="button" aria-label={b.label} aria-pressed={b.pressed} onClick={b.on} className={`grid h-12 w-16 place-items-center rounded-md ${dome} ${focus}`}>
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="#2b2b2b" stroke="#2b2b2b" strokeWidth={2} strokeLinejoin="round">
                    <path d={b.d} />
                  </svg>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span id={`${id}-vol`} className="font-sans text-[11px] font-bold tracking-[0.3em] text-[#4a4d52]">
                VOLUME
              </span>
              <div
                role="slider"
                tabIndex={0}
                aria-labelledby={`${id}-vol`}
                aria-valuemin={0}
                aria-valuemax={10}
                aria-valuenow={volume}
                onKeyDown={onKnobKey}
                onClick={() => setVol(volume >= 10 ? 0 : volume + 1)}
                className={`relative size-16 cursor-pointer rounded-full bg-[repeating-conic-gradient(#8c9096_0deg_6deg,#c9ccd0_6deg_12deg)] shadow-[0_4px_8px_rgb(0_0_0/0.5)] ${focus}`}
              >
                <motion.div
                  className="absolute inset-1.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f4f5f6,#a4a8ae)]"
                  animate={{ rotate: -135 + volume * 27 }}
                  transition={reduced ? { duration: 0 } : springs.snappy}
                >
                  <span className="absolute top-1 left-1/2 h-3 w-1 -translate-x-1/2 rounded-full bg-[#c0392b]" />
                </motion.div>
              </div>
              <span className="w-6 font-sans text-sm font-bold tabular-nums text-[#4a4d52]">{volume}</span>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby={`${id}-list`} className="mx-auto mt-8 max-w-3xl -rotate-1 rounded-sm p-6 text-[#2b2116] shadow-[0_6px_14px_rgb(0_0_0/0.3)] [background-image:repeating-linear-gradient(180deg,transparent_0_27px,#c9d7ee_27px_28px),linear-gradient(180deg,#fffdf6,#f3ecd9)]">
        <h3 id={`${id}-list`} className="text-xl italic">
          Tracklist, in pencil
        </h3>
        <ol className="mt-3 grid">
          {TRACKS.map((t, i) => (
            <li key={t.title}>
              <button
                type="button"
                aria-current={i === track ? "true" : undefined}
                onClick={() => setTrack(i)}
                className={`flex w-full justify-between py-[3px] text-left ${i === track ? "font-bold text-[#8b2c1a]" : ""} ${focus}`}
              >
                <span>{i + 1}. {t.title} <span className="opacity-70">— {t.artist}</span></span>
                <span className="tabular-nums">{t.time}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
