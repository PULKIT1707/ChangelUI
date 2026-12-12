/**
 * Event landing. A one-page site for a meetup or conference: a sunburst hero with a countdown and
 * add-to-calendar, a two-day agenda with track filters and a "My schedule" view of saved sessions,
 * a speaker grid over a Memphis pattern, and ticket tiers with seats left, a quantity stepper and
 * a live total.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace EVENT,
 * SESSIONS, SPEAKERS and TIERS with your data and `reserve()` with your API. Wrap your app in
 * <MotionConfig reducedMotion="user">; under reduced motion nothing turns, bobs or draws.
 */
import { AddToCalendar } from "changelui/add-to-calendar";
import { Countdown } from "changelui/countdown";
import { GradientAvatar } from "changelui/gradient-avatar";
import { HandAnnotation } from "changelui/hand-annotation";
import { MemphisPattern } from "changelui/memphis-pattern";
import { RetroSunburst } from "changelui/retro-sunburst";
import { StretchText } from "changelui/stretch-text";
import { SuccessCheck } from "changelui/success-check";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type KeyboardEvent } from "react";
const EVENT = {
  name: "Field Notes Conf",
  tagline: "Two days of talks and workshops on building calm, useful software.",
  start: "2027-04-15T16:00:00Z",
  end: "2027-04-16T23:00:00Z",
  where: "Harbor Hall, Lisbon",
  url: "https://example.com/field-notes",
};
type Track = "Design" | "Engineering" | "Research";
interface Session {
  id: string;
  day: 1 | 2;
  time: string;
  title: string;
  speaker: string;
  track: Track;
  room: string;
}
const SESSIONS: Session[] = [
  { id: "s1", day: 1, time: "09:30", title: "Opening: small tools, long lives", speaker: "Ines Duarte", track: "Design", room: "Main stage" },
  { id: "s2", day: 1, time: "10:30", title: "Empty states that teach", speaker: "Tomas Brandt", track: "Design", room: "Room A" },
  { id: "s3", day: 1, time: "10:30", title: "Offline-first forms in practice", speaker: "Priya Nair", track: "Engineering", room: "Room B" },
  { id: "s4", day: 1, time: "13:00", title: "Interviewing users who are busy", speaker: "Lea Moreau", track: "Research", room: "Room A" },
  { id: "s5", day: 1, time: "14:30", title: "Keyboard support without tears", speaker: "Kofi Mensah", track: "Engineering", room: "Main stage" },
  { id: "s6", day: 2, time: "09:30", title: "Motion with a purpose", speaker: "Aiko Tanaka", track: "Design", room: "Main stage" },
  { id: "s7", day: 2, time: "11:00", title: "Measuring calm: metrics that matter", speaker: "Lea Moreau", track: "Research", room: "Room B" },
  { id: "s8", day: 2, time: "13:30", title: "Shipping a design system to five teams", speaker: "Priya Nair", track: "Engineering", room: "Room A" },
  { id: "s9", day: 2, time: "15:00", title: "Closing panel: what we would undo", speaker: "Everyone", track: "Design", room: "Main stage" },
];
const TRACKS: readonly Track[] = ["Design", "Engineering", "Research"];
const SPEAKERS = [
  { name: "Ines Duarte", role: "Product designer" },
  { name: "Tomas Brandt", role: "Design lead" },
  { name: "Priya Nair", role: "Staff engineer" },
  { name: "Lea Moreau", role: "UX researcher" },
  { name: "Kofi Mensah", role: "Accessibility engineer" },
  { name: "Aiko Tanaka", role: "Motion designer" },
];
const TIERS = [
  { id: "day", name: "Day pass", price: 129, left: 42, of: 200, note: "One day of talks" },
  { id: "full", name: "Full pass", price: 219, left: 18, of: 300, note: "Both days, workshops and the party" },
  { id: "student", name: "Student", price: 49, left: 6, of: 60, note: "Valid student ID at the door" },
] as const;
const reserve = () => new Promise<void>((resolve) => setTimeout(resolve, 900));
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const chip =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-full border border-pui-border bg-pui-surface px-3 text-sm font-medium text-pui-foreground transition-colors hover:bg-pui-muted aria-pressed:border-pui-primary aria-pressed:bg-pui-primary aria-pressed:text-pui-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring";
function Star({ on }: { on: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round">
      <path d="m10 2.8 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.1l5-.7z" />
    </svg>
  );
}
export default function EventLanding() {
  const tabsId = useId();
  const [day, setDay] = useState<1 | 2>(1);
  const [tracks, setTracks] = useState<ReadonlySet<Track>>(new Set());
  const [saved, setSaved] = useState<ReadonlySet<string>>(new Set(["s5"]));
  const [mine, setMine] = useState(false);
  const [tier, setTier] = useState<(typeof TIERS)[number]["id"]>("full");
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const picked = TIERS.find((t) => t.id === tier)!;
  const maxQty = Math.min(6, picked.left);
  const shown = SESSIONS.filter((s) => s.day === day && (!tracks.size || tracks.has(s.track)) && (!mine || saved.has(s.id)));
  const toggleTrack = (t: Track) =>
    setTracks((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  const toggleSave = (id: string) =>
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = day === 1 ? 2 : 1;
    setDay(next);
    document.getElementById(`${tabsId}-tab-${next}`)?.focus();
  };
  const submit = async () => {
    setState("loading");
    await reserve();
    setState("done");
  };
  return (
    <div className="@container bg-pui-background text-pui-foreground">
      <section className="relative isolate overflow-hidden px-6 pb-10 pt-16 text-center">
        <RetroSunburst className="-z-10" rays={28} intensity={0.16} origin="bottom" speed={160} />
        <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-pui-muted-foreground">
          April 15–16, 2027 · {EVENT.where}
        </p>
        <h2 className="mx-auto mt-4 max-w-3xl text-balance text-4xl font-bold leading-tight tracking-tight @3xl:text-6xl">
          Build software that feels <HandAnnotation type="circle" padding={8} strokeWidth={2.5}>calm</HandAnnotation>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-base text-pui-muted-foreground">{EVENT.tagline}</p>
        <div className="mt-8 flex justify-center">
          <Countdown to={EVENT.start} size="sm" label="Time until doors open" />
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#tickets"
            className="inline-flex h-10 items-center rounded-pui-md bg-pui-primary px-5 text-sm font-semibold text-pui-primary-foreground no-underline shadow-sm hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
          >
            Get tickets
          </a>
          <AddToCalendar event={{ title: EVENT.name, start: EVENT.start, end: EVENT.end, location: EVENT.where, url: EVENT.url }} />
        </div>
        <StretchText as="p" className="mt-12 text-pui-foreground/10" maxSize={200} stretchOnHover={false}>
          FIELD NOTES 27
        </StretchText>
      </section>
      <section aria-labelledby={`${tabsId}-agenda`} className="mx-auto max-w-4xl px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 id={`${tabsId}-agenda`} className="m-0 text-2xl font-bold tracking-tight">
              Agenda
            </h3>
            <p className="m-0 mt-1 text-sm text-pui-muted-foreground">Star sessions to build your own schedule.</p>
          </div>
          <div role="tablist" aria-label="Day" className="inline-flex rounded-pui-lg border border-pui-border bg-pui-surface p-1">
            {([1, 2] as const).map((d) => (
              <button
                key={d}
                id={`${tabsId}-tab-${d}`}
                type="button"
                role="tab"
                aria-selected={day === d}
                aria-controls={`${tabsId}-panel`}
                tabIndex={day === d ? 0 : -1}
                onClick={() => setDay(d)}
                onKeyDown={onTabKey}
                className="h-8 cursor-pointer rounded-pui-md px-3 text-sm font-medium text-pui-muted-foreground aria-selected:bg-pui-background aria-selected:text-pui-foreground aria-selected:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
              >
                Day {d} · Apr {14 + d}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-label="Filter sessions" className="mt-6 flex flex-wrap gap-2">
          {TRACKS.map((t) => (
            <button key={t} type="button" aria-pressed={tracks.has(t)} onClick={() => toggleTrack(t)} className={chip}>
              {t}
            </button>
          ))}
          <span aria-hidden="true" className="mx-1 w-px self-stretch bg-pui-border" />
          <button type="button" aria-pressed={mine} onClick={() => setMine((v) => !v)} className={chip}>
            <Star on={mine} /> My schedule ({saved.size})
          </button>
        </div>
        <div id={`${tabsId}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-tab-${day}`} className="mt-4">
          {shown.length ? (
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              <AnimatePresence initial={false}>
                {shown.map((s) => (
                  <motion.li
                    key={s.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-[4rem_1fr_auto] items-center gap-4 rounded-pui-lg border border-pui-border bg-pui-surface px-4 py-3"
                  >
                    <span className="font-mono text-sm tabular-nums text-pui-muted-foreground">{s.time}</span>
                    <div className="min-w-0">
                      <p className="m-0 font-semibold">{s.title}</p>
                      <p className="m-0 mt-0.5 text-sm text-pui-muted-foreground">
                        {s.speaker} · {s.room} · <span className="font-medium text-pui-foreground/80">{s.track}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-pressed={saved.has(s.id)}
                      aria-label={`Save ${s.title}`}
                      onClick={() => toggleSave(s.id)}
                      className="grid size-9 cursor-pointer place-items-center rounded-pui-full border border-pui-border text-pui-muted-foreground hover:bg-pui-muted aria-pressed:border-pui-warning aria-pressed:text-pui-warning focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
                    >
                      <Star on={saved.has(s.id)} />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          ) : (
            <div className="rounded-pui-lg border border-dashed border-pui-border px-6 py-10 text-center">
              <p className="m-0 font-semibold">{mine ? "No saved sessions on this day" : "No sessions match these filters"}</p>
              <p className="m-0 mt-1 text-sm text-pui-muted-foreground">{mine ? "Star a session to add it to your schedule." : "Clear a track filter to see more."}</p>
              <button
                type="button"
                onClick={() => {
                  setTracks(new Set());
                  setMine(false);
                }}
                className="mt-4 h-8 cursor-pointer rounded-pui-md border border-pui-border bg-pui-background px-3 text-sm font-medium hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
              >
                Show all sessions
              </button>
            </div>
          )}
        </div>
      </section>
      <section aria-labelledby={`${tabsId}-speakers`} className="relative isolate overflow-hidden px-6 py-14">
        <MemphisPattern className="-z-10" opacity={0.28} density={12} mask="fade-y" />
        <div className="mx-auto max-w-4xl">
          <h3 id={`${tabsId}-speakers`} className="m-0 text-2xl font-bold tracking-tight">
            Speakers
          </h3>
          <ul className="m-0 mt-6 grid list-none grid-cols-2 gap-3 p-0 @2xl:grid-cols-3">
            {SPEAKERS.map((p) => (
              <li key={p.name} className="flex items-center gap-3 rounded-pui-xl border border-pui-border bg-pui-surface/90 p-3 backdrop-blur">
                <GradientAvatar name={p.name} size={44} />
                <div className="min-w-0">
                  <p className="m-0 truncate font-semibold">{p.name}</p>
                  <p className="m-0 truncate text-sm text-pui-muted-foreground">{p.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section id="tickets" aria-labelledby={`${tabsId}-tickets`} className="mx-auto max-w-4xl px-6 py-12">
        <h3 id={`${tabsId}-tickets`} className="m-0 text-2xl font-bold tracking-tight">
          Tickets
        </h3>
        {state === "done" ? (
          <div className="mt-6 rounded-pui-xl border border-pui-border bg-pui-surface p-8">
            <SuccessCheck title="You're in" description={`${qty} × ${picked.name} reserved. We sent the tickets to your email.`}>
              <button
                type="button"
                onClick={() => setState("idle")}
                className="h-8 cursor-pointer rounded-pui-md border border-pui-border bg-pui-background px-3 text-sm font-medium hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
              >
                Reserve more
              </button>
            </SuccessCheck>
          </div>
        ) : (
          <>
            <div role="radiogroup" aria-label="Ticket type" className="mt-6 grid gap-3 @2xl:grid-cols-3">
              {TIERS.map((t) => {
                const on = tier === t.id;
                const low = t.left / t.of < 0.15;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      setTier(t.id);
                      setQty((q) => Math.min(q, Math.min(6, t.left)));
                    }}
                    className="flex cursor-pointer flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-left text-pui-foreground transition-colors hover:border-pui-primary/60 aria-checked:border-pui-primary aria-checked:ring-2 aria-checked:ring-pui-primary/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold">{t.name}</span>
                      <span className="text-lg font-bold tabular-nums">{money.format(t.price)}</span>
                    </span>
                    <span className="text-sm text-pui-muted-foreground">{t.note}</span>
                    <span aria-hidden="true" className="mt-1 h-1.5 overflow-hidden rounded-pui-full bg-pui-muted">
                      <span className={`block h-full rounded-pui-full ${low ? "bg-pui-danger" : "bg-pui-primary"}`} style={{ width: `${100 - (t.left / t.of) * 100}%` }} />
                    </span>
                    <span className={`text-xs font-medium ${low ? "text-pui-danger" : "text-pui-muted-foreground"}`}>{t.left} seats left</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
              <div className="flex items-center gap-3">
                <span id={`${tabsId}-qty`} className="text-sm font-medium">
                  Quantity
                </span>
                <div role="group" aria-labelledby={`${tabsId}-qty`} className="inline-flex items-center rounded-pui-md border border-pui-border">
                  <button
                    type="button"
                    aria-label="One fewer ticket"
                    disabled={qty <= 1}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="grid size-9 cursor-pointer place-items-center text-lg disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-pui-ring"
                  >
                    −
                  </button>
                  <output aria-live="polite" className="w-8 text-center font-semibold tabular-nums">
                    {qty}
                  </output>
                  <button
                    type="button"
                    aria-label="One more ticket"
                    disabled={qty >= maxQty}
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    className="grid size-9 cursor-pointer place-items-center text-lg disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-pui-ring"
                  >
                    +
                  </button>
                </div>
                {qty >= maxQty ? <span className="text-xs text-pui-muted-foreground">Max {maxQty} per order</span> : null}
              </div>
              <div className="flex items-center gap-4">
                <p className="m-0 text-sm text-pui-muted-foreground">
                  Total <span className="ml-1 text-xl font-bold tabular-nums text-pui-foreground">{money.format(picked.price * qty)}</span>
                </p>
                <button
                  type="button"
                  onClick={submit}
                  disabled={state === "loading"}
                  className="h-10 cursor-pointer rounded-pui-md bg-pui-primary px-5 text-sm font-semibold text-pui-primary-foreground hover:opacity-90 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
                >
                  {state === "loading" ? "Reserving…" : "Reserve"}
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
