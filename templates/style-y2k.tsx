/**
 * Y2K design. A fan site for a made-up pop group, styled like the turn of the millennium: chrome
 * and iridescent gradients, glossy aqua pill buttons, bubbly rounded type, twinkling sparkles, a
 * scrolling marquee, a buddy list with away messages, a hit counter and a guestbook you can sign.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace BUDDIES and
 * the starter guestbook ENTRIES. Wrap your app in <MotionConfig reducedMotion="user">; under reduced
 * motion the sparkles and marquee hold still and new entries appear without popping in.
 */
import { springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type FormEvent } from "react";

const BUDDIES = [
  { name: "xXstarGirlXx", status: "online", away: "listening 2 the new single on repeat!!" },
  { name: "c00lbeanz", status: "away", away: "brb mom needs the phone line" },
  { name: "glitterpop99", status: "online", away: "tour dates r up ✨" },
  { name: "dj_neon_k", status: "offline", away: "" },
];
const ENTRIES = [
  { who: "luvbug", msg: "omg the new video is SO good 💖", when: "12/31/99" },
  { who: "skaterboi", msg: "sign my guestbook back!!", when: "12/30/99" },
];
const SPARKLES = [
  { x: "8%", y: "18%", s: 22, d: 0 },
  { x: "88%", y: "12%", s: 16, d: 0.6 },
  { x: "72%", y: "38%", s: 12, d: 1.1 },
  { x: "18%", y: "62%", s: 14, d: 1.6 },
  { x: "93%", y: "70%", s: 20, d: 0.3 },
];
const STAR = "M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z";
const chrome = "bg-[linear-gradient(180deg,#ffffff_0%,#c9d3e6_45%,#7f8cab_50%,#e8eefb_100%)] bg-clip-text text-transparent";
const pill =
  "rounded-full bg-[linear-gradient(180deg,#bff4ff_0%,#36c4f2_50%,#0b8fd6_51%,#5fe0ff_100%)] font-bold text-[#032b48] shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_3px_8px_rgb(11_143_214/0.45)] hover:brightness-110 active:translate-y-px";
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#ff4fd8]";

export default function StyleY2K() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [entries, setEntries] = useState(ENTRIES);
  const [who, setWho] = useState("");
  const [msg, setMsg] = useState("");
  const hits = 4207 + entries.length;
  const sign = (e: FormEvent) => {
    e.preventDefault();
    if (!msg.trim()) return;
    setEntries((list) => [{ who: who.trim() || "anonymous", msg: msg.trim(), when: "just now" }, ...list]);
    setMsg("");
  };

  return (
    <div className="@container relative min-h-[760px] overflow-hidden bg-[linear-gradient(135deg,#ffd6f5_0%,#d6e4ff_45%,#c8fff1_100%)] p-5 text-[#2a1b5c] dark:bg-[linear-gradient(135deg,#2a0f3d_0%,#101a45_50%,#062d33_100%)] dark:text-[#f0e9ff] @3xl:p-10" style={{ fontFamily: "'Trebuchet MS', Verdana, sans-serif" }}>
      {SPARKLES.map((s, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="pointer-events-none absolute fill-white drop-shadow-[0_0_6px_#ff9ff3]"
          style={{ left: s.x, top: s.y, width: s.s, height: s.s }}
          animate={reduced ? undefined : { scale: [0.6, 1.15, 0.6], rotate: [0, 45, 90], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.4, delay: s.d, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d={STAR} />
        </motion.svg>
      ))}

      <div className="relative mx-auto max-w-5xl">
        <header className="rounded-[2rem] border-2 border-white/80 bg-[linear-gradient(180deg,#9b8cff_0%,#5b3fd6_100%)] p-6 text-center shadow-[0_10px_30px_rgb(91_63_214/0.35),inset_0_2px_0_rgb(255_255_255/0.6)]">
          <h2 className={`text-5xl font-black tracking-tight italic drop-shadow-[0_2px_0_#3b1d9a] @3xl:text-7xl ${chrome}`}>STARLITE*</h2>
          <p className="mt-1 font-bold text-white">~*~ the #1 unofficial fan page ~*~</p>
          <nav aria-label="Fan site" className="mt-4 flex flex-wrap justify-center gap-2">
            {["News", "Lyrics", "Pics", "Tour", "Links"].map((n) => (
              <a key={n} href={`#${n.toLowerCase()}`} className={`${pill} px-4 py-1.5 text-sm ${focus}`}>
                {n}
              </a>
            ))}
          </nav>
        </header>

        <div className="mt-4 overflow-hidden rounded-full border-2 border-white/80 bg-[#ff4fd8] py-1.5 text-sm font-bold text-white">
          <motion.p
            className="whitespace-nowrap"
            animate={reduced ? undefined : { x: ["100%", "-100%"] }}
            transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
          >
            ★ NEW SINGLE "Pixel Heart" OUT FRIDAY ★ Y2K world tour tickets on sale now ★ Webmaster says: don't steal my graphics!! ★
          </motion.p>
        </div>

        <div className="mt-6 grid gap-5 @3xl:grid-cols-[16rem_1fr]">
          <aside className="grid content-start gap-5">
            <section aria-labelledby={`${id}-buddies`} className="rounded-2xl border-2 border-[#8fa3c9] bg-[linear-gradient(180deg,#f7f9ff,#dfe6f5)] p-1 text-[#1e2a4a] shadow-lg">
              <h3 id={`${id}-buddies`} className="rounded-t-xl bg-[linear-gradient(180deg,#5c8de8,#2a5bc4)] px-3 py-1.5 text-sm font-bold text-white">
                Buddy List (2/4)
              </h3>
              <ul className="grid gap-1 p-2 text-sm">
                {BUDDIES.map((b) => (
                  <li key={b.name} className="flex items-start gap-2 rounded-md px-1 py-1 hover:bg-white">
                    <svg viewBox="0 0 12 12" className="mt-1 size-3 shrink-0" aria-hidden="true">
                      <circle cx="6" cy="6" r="5" fill={b.status === "online" ? "#22c55e" : b.status === "away" ? "#facc15" : "#9ca3af"} stroke="#fff" strokeWidth="1.5" />
                    </svg>
                    <span className="min-w-0">
                      <span className={`block font-bold ${b.status === "offline" ? "text-[#6b7280]" : ""}`}>
                        {b.name}
                        <span className="sr-only"> ({b.status})</span>
                      </span>
                      {b.away && <span className="block truncate text-xs italic text-[#4b5578]">{b.away}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            <div className="rounded-2xl border-2 border-white/80 bg-black p-3 text-center">
              <p className="text-xs font-bold text-[#7fffd4]">you are visitor #</p>
              <p className="mt-1 font-mono text-2xl tracking-[0.3em] text-[#39ff14] tabular-nums" aria-live="polite">
                {String(hits).padStart(7, "0")}
              </p>
            </div>
          </aside>

          <section aria-labelledby={`${id}-gb`} className="rounded-[1.75rem] border-2 border-white/80 bg-white/60 p-5 shadow-[0_8px_24px_rgb(91_63_214/0.2)] backdrop-blur dark:bg-white/10">
            <h3 id={`${id}-gb`} className="text-2xl font-black text-[#ff2fbf] italic dark:text-[#ff8be6]">
              ♡ Sign my Guestbook ♡
            </h3>
            <form onSubmit={sign} className="mt-4 grid gap-3 @xl:grid-cols-[10rem_1fr_auto] @xl:items-end">
              <label className="grid gap-1 text-sm font-bold">
                Screen name
                <input value={who} onChange={(e) => setWho(e.target.value)} placeholder="sk8rgrl" className={`rounded-full border-2 border-[#9b8cff] bg-white px-3 py-1.5 font-normal text-[#2a1b5c] ${focus}`} />
              </label>
              <label className="grid gap-1 text-sm font-bold">
                Message
                <input value={msg} onChange={(e) => setMsg(e.target.value)} required placeholder="ur site is da bomb!!" className={`rounded-full border-2 border-[#9b8cff] bg-white px-3 py-1.5 font-normal text-[#2a1b5c] ${focus}`} />
              </label>
              <button type="submit" className={`${pill} px-5 py-2 ${focus}`}>
                Sign it!
              </button>
            </form>
            <ul className="mt-5 grid gap-3" aria-live="polite">
              <AnimatePresence initial={false}>
                {entries.map((en, i) => (
                  <motion.li
                    key={`${en.who}-${entries.length - i}`}
                    initial={reduced ? false : { scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={springs.bouncy}
                    className="rounded-2xl border-2 border-dashed border-[#ff9ff3] bg-white/80 p-3 text-[#2a1b5c] dark:bg-[#1d1440]/80 dark:text-[#f0e9ff]"
                  >
                    <p className="text-sm">
                      <b className="text-[#5b3fd6] dark:text-[#b9adff]">{en.who}</b> <span className="text-xs opacity-70">wrote on {en.when}</span>
                    </p>
                    <p className="mt-1">{en.msg}</p>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <p className="mt-5 text-center text-xs font-bold opacity-70">best viewed in 800×600 · 🚧 under construction 🚧</p>
          </section>
        </div>
      </div>
    </div>
  );
}
