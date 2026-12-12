/**
 * Brutalism. A community radio station's site built the way raw web pages are: system fonts,
 * black rules, no rounded corners, no shadows, underlined links and one loud red. The structure is
 * left visible on purpose: the schedule is a real table and the day picker is a row of plain boxes.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace SHOWS and
 * ARCHIVE with your own data. Wrap your app in <MotionConfig reducedMotion="user">; under reduced
 * motion the on-air light holds still and the ticker stops.
 */
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { motion } from "motion/react";
import { useId, useState } from "react";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI"] as const;
type Day = (typeof DAYS)[number];

const SHOWS: Record<Day, { time: string; title: string; host: string }[]> = {
  MON: [
    { time: "07:00", title: "WAKE UP ON CONCRETE", host: "R. Okafor" },
    { time: "12:00", title: "LUNCH TAPES", host: "J. Lind" },
    { time: "21:00", title: "NOISE FLOOR", host: "S. Haas" },
  ],
  TUE: [
    { time: "07:00", title: "WAKE UP ON CONCRETE", host: "R. Okafor" },
    { time: "15:00", title: "THE LIBRARY HOUR", host: "M. Duarte" },
    { time: "22:00", title: "DUB PLATES", host: "K. Mensah" },
  ],
  WED: [
    { time: "09:00", title: "CITY HALL, UNEDITED", host: "News desk" },
    { time: "18:00", title: "LOCAL BANDS ONLY", host: "T. Varga" },
  ],
  THU: [
    { time: "07:00", title: "WAKE UP ON CONCRETE", host: "R. Okafor" },
    { time: "13:00", title: "PHONE-IN: FIX IT", host: "A. Novak" },
    { time: "23:00", title: "SLOW RECORDS", host: "E. Price" },
  ],
  FRI: [
    { time: "16:00", title: "WEEKEND WARM-UP", host: "D. Silva" },
    { time: "20:00", title: "LIVE FROM THE BASEMENT", host: "Guests" },
  ],
};

const ARCHIVE = [
  { date: "2026-11-27", title: "LIVE FROM THE BASEMENT #212", length: "1:58:04" },
  { date: "2026-11-26", title: "SLOW RECORDS: ALL VINYL", length: "59:31" },
  { date: "2026-11-25", title: "CITY HALL, UNEDITED: BUDGET VOTE", length: "2:41:10" },
  { date: "2026-11-24", title: "NOISE FLOOR (NO TALKING)", length: "1:00:00" },
];

const focus = "focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#ff0000]";

export default function StyleBrutalism() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [day, setDay] = useState<Day>("WED");
  const ticker = "88.3 FM · LISTENER FUNDED · NO ADS · NO ALGORITHM · CALL 555-0188 · ";

  return (
    <div className="@container min-h-[760px] bg-white font-mono text-black dark:bg-black dark:text-white">
      <div className="overflow-hidden border-b-4 border-current bg-[#ff0000] py-1 text-sm font-bold text-white" aria-hidden="true">
        <motion.p
          className="whitespace-nowrap"
          animate={reduced ? undefined : { x: ["0%", "-50%"] }}
          transition={{ duration: 18, ease: "linear", repeat: Infinity }}
        >
          {ticker.repeat(8)}
        </motion.p>
      </div>

      <header className="grid border-b-4 border-current @3xl:grid-cols-[1fr_auto]">
        <h2 className="p-4 font-sans text-[clamp(3.5rem,14cqw,9rem)] leading-[0.85] font-black tracking-tighter uppercase">
          KRTN
          <br />
          RADIO
        </h2>
        <nav aria-label="Station" className="border-t-4 border-current @3xl:border-t-0 @3xl:border-l-4">
          <ul className="grid text-lg">
            {["LISTEN", "SCHEDULE", "ARCHIVE", "DONATE"].map((l) => (
              <li key={l} className="border-b-2 border-current last:border-b-0">
                <a href={`#${l.toLowerCase()}`} className={`block px-6 py-3 underline underline-offset-4 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black ${focus}`}>
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <section aria-labelledby={`${id}-air`} className="flex flex-wrap items-center gap-6 border-b-4 border-current p-4">
        <p id={`${id}-air`} className="flex items-center gap-3 text-xl font-bold">
          <motion.span
            aria-hidden="true"
            className="inline-block size-5 bg-[#ff0000]"
            animate={reduced ? undefined : { opacity: [1, 0.15, 1] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
          />
          ON AIR: CITY HALL, UNEDITED
        </p>
        <p className="text-sm">09:00–12:00 / NEWS DESK</p>
        <button type="button" className={`ml-auto border-4 border-current bg-[#ff0000] px-6 py-3 text-lg font-bold text-white hover:bg-black dark:hover:bg-white dark:hover:text-black ${focus}`}>
          <svg aria-hidden="true" viewBox="0 0 16 16" className="mr-2 inline size-4 align-[-2px]" fill="currentColor">
            <path d="M3 1v14l11-7z" />
          </svg>
          LISTEN LIVE
        </button>
      </section>

      <div className="grid @3xl:grid-cols-[2fr_1fr]">
        <section aria-labelledby={`${id}-sched`} className="border-b-4 border-current p-4 @3xl:border-r-4 @3xl:border-b-0">
          <h3 id={`${id}-sched`} className="text-3xl font-black">
            SCHEDULE
          </h3>
          <div role="radiogroup" aria-labelledby={`${id}-sched`} className="mt-4 flex flex-wrap">
            {DAYS.map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={day === d}
                onClick={() => setDay(d)}
                className={`-mr-1 border-4 border-current px-4 py-2 font-bold ${day === d ? "bg-black text-white dark:bg-white dark:text-black" : "hover:bg-[#ff0000] hover:text-white"} ${focus}`}
              >
                {d}
              </button>
            ))}
          </div>
          <table className="mt-6 w-full border-collapse border-4 border-current text-left">
            <caption className="sr-only">Shows on {day}</caption>
            <thead>
              <tr className="bg-black text-white dark:bg-white dark:text-black">
                <th scope="col" className="border-2 border-current p-2">TIME</th>
                <th scope="col" className="border-2 border-current p-2">SHOW</th>
                <th scope="col" className="border-2 border-current p-2">HOST</th>
              </tr>
            </thead>
            <tbody>
              {SHOWS[day].map((s) => (
                <tr key={s.time + s.title}>
                  <td className="border-2 border-current p-2 tabular-nums">{s.time}</td>
                  <td className="border-2 border-current p-2 font-bold">{s.title}</td>
                  <td className="border-2 border-current p-2">{s.host}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section aria-labelledby={`${id}-arch`} className="p-4">
          <h3 id={`${id}-arch`} className="text-3xl font-black">
            ARCHIVE
          </h3>
          <ol className="mt-4 grid gap-4">
            {ARCHIVE.map((a) => (
              <li key={a.title} className="border-l-8 border-[#ff0000] pl-3">
                <p className="text-xs">{a.date} / {a.length}</p>
                <a href="#archive" className={`font-bold underline underline-offset-4 hover:bg-[#ff0000] hover:text-white ${focus}`}>
                  {a.title}
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-8 border-4 border-current p-3 text-sm">
            THIS STATION RUNS ON 1,204 LISTENERS. <a href="#donate" className={`font-bold underline ${focus}`}>GIVE $5.</a>
          </p>
        </section>
      </div>
    </div>
  );
}
