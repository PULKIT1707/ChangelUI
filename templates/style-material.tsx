/**
 * Material design. A notes app laid out the Material 3 way: a navigation rail with a pill
 * indicator, a full-rounded search bar, filter chips, tonal cards on surface containers, an
 * extended floating action button, ink ripples on press and a snackbar with Undo.
 *
 * Copy-only template. It is responsive to its container (container queries). The colours are a
 * Material 3 tonal palette held in local CSS variables with light and dark values; swap them for
 * your own scheme. Wrap your app in <MotionConfig reducedMotion="user">; under reduced motion
 * ripples are skipped and cards and the snackbar appear without sliding.
 */
import { durations, easings, springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState, type ButtonHTMLAttributes, type ReactNode } from "react";

const LABELS = ["All", "Work", "Personal", "Ideas", "Recipes"] as const;
type Label = (typeof LABELS)[number];

const NOTES: { id: number; title: string; body: string; label: Exclude<Label, "All">; tone: string }[] = [
  { id: 1, title: "Sprint retro", body: "Keep: pairing on reviews. Change: fewer standups, more async notes.", label: "Work", tone: "bg-(--m-primary-container) text-(--m-on-primary-container)" },
  { id: 2, title: "Sourdough", body: "500 g flour, 350 g water, 100 g starter, 10 g salt. Fold every 30 min.", label: "Recipes", tone: "bg-(--m-tertiary-container) text-(--m-on-tertiary-container)" },
  { id: 3, title: "Gift ideas", body: "Mum: pottery class. Leo: climbing shoes, size 42.", label: "Personal", tone: "bg-(--m-surface-high)" },
  { id: 4, title: "App idea: plant swap", body: "Neighbours list cuttings, map shows what's nearby, swap by chat.", label: "Ideas", tone: "bg-(--m-secondary-container) text-(--m-on-secondary-container)" },
  { id: 5, title: "Launch checklist", body: "Docs, changelog, status page, support macros, social post.", label: "Work", tone: "bg-(--m-surface-high)" },
  { id: 6, title: "Weekend in Ghent", body: "Train 08:12. Book the canal tour. Try the Friday market.", label: "Personal", tone: "bg-(--m-surface-high)" },
];

const RAIL = [
  { id: "notes", label: "Notes", d: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" },
  { id: "reminders", label: "Reminders", d: "M12 4a6 6 0 0 1 6 6v4l2 3H4l2-3v-4a6 6 0 0 1 6-6Zm-2 15h4" },
  { id: "archive", label: "Archive", d: "M4 5h16v4H4zM5 9v10h14V9M10 13h4" },
  { id: "trash", label: "Trash", d: "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" },
];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--m-primary)";

/** A button with a Material state layer and an ink ripple that grows from where the pointer went down. */
function InkButton({ reduced, className, children, ...rest }: { reduced: boolean; className: string; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const [waves, setWaves] = useState<{ key: number; x: number; y: number; size: number }[]>([]);
  return (
    <button
      {...rest}
      onPointerDown={(e) => {
        rest.onPointerDown?.(e);
        if (reduced) return;
        const r = e.currentTarget.getBoundingClientRect();
        const size = Math.max(r.width, r.height) * 2.2;
        setWaves((w) => [...w, { key: e.timeStamp, x: e.clientX - r.left - size / 2, y: e.clientY - r.top - size / 2, size }]);
      }}
      className={`group relative overflow-hidden ${className} ${focus}`}
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-current opacity-0 transition-opacity duration-150 group-hover:opacity-[0.08] group-active:opacity-[0.12]" />
      {waves.map((w) => (
        <motion.span
          key={w.key}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full bg-current"
          style={{ left: w.x, top: w.y, width: w.size, height: w.size }}
          initial={{ scale: 0, opacity: 0.18 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.55, ease: easings.emphasized }}
          onAnimationComplete={() => setWaves((all) => all.filter((x) => x.key !== w.key))}
        />
      ))}
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

function Icon({ d, className = "size-6" }: { d: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export default function StyleMaterial() {
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const [rail, setRail] = useState("notes");
  const [label, setLabel] = useState<Label>("All");
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState(NOTES);
  const [archived, setArchived] = useState<(typeof NOTES)[number] | null>(null);

  useEffect(() => {
    if (!archived) return;
    const t = window.setTimeout(() => setArchived(null), 5000);
    return () => window.clearTimeout(t);
  }, [archived]);

  const q = query.trim().toLowerCase();
  const shown = notes.filter((n) => (label === "All" || n.label === label) && (!q || `${n.title} ${n.body}`.toLowerCase().includes(q)));
  const archive = (n: (typeof NOTES)[number]) => {
    setNotes((all) => all.filter((x) => x.id !== n.id));
    setArchived(n);
  };
  const undo = () => {
    if (!archived) return;
    const back = archived;
    setNotes((all) => [...all, back].sort((a, b) => a.id - b.id));
    setArchived(null);
  };

  return (
    <div className="@container relative min-h-[760px] overflow-hidden bg-(--m-surface) font-sans text-(--m-on-surface) [--m-on-primary-container:#21005d] [--m-on-secondary-container:#1d192b] [--m-on-surface-variant:#49454f] [--m-on-surface:#1d1b20] [--m-on-tertiary-container:#31111d] [--m-primary-container:#eaddff] [--m-primary:#6750a4] [--m-secondary-container:#e8def8] [--m-surface-container:#f3edf7] [--m-surface-high:#ece6f0] [--m-surface:#fef7ff] [--m-tertiary-container:#ffd8e4] dark:[--m-on-primary-container:#eaddff] dark:[--m-on-secondary-container:#e8def8] dark:[--m-on-surface-variant:#cac4d0] dark:[--m-on-surface:#e6e0e9] dark:[--m-on-tertiary-container:#ffd8e4] dark:[--m-primary-container:#4f378b] dark:[--m-primary:#d0bcff] dark:[--m-secondary-container:#4a4458] dark:[--m-surface-container:#211f26] dark:[--m-surface-high:#2b2930] dark:[--m-surface:#141218] dark:[--m-tertiary-container:#633b48]">
      <div className="flex min-h-[760px]">
        <nav aria-label="Sections" className="hidden w-20 shrink-0 flex-col items-center gap-3 bg-(--m-surface-container) pt-5 @2xl:flex">
          {RAIL.map((r) => (
            <button key={r.id} type="button" aria-current={rail === r.id ? "page" : undefined} onClick={() => setRail(r.id)} className={`group flex flex-col items-center gap-1 text-xs font-medium ${focus}`}>
              <span className="relative grid h-8 w-14 place-items-center">
                {rail === r.id && <motion.span layoutId={`${id}-pill`} transition={reduced ? { duration: 0 } : springs.snappy} className="absolute inset-0 rounded-full bg-(--m-secondary-container)" />}
                <span className="absolute inset-0 rounded-full bg-current opacity-0 transition-opacity group-hover:opacity-[0.08]" />
                <span className="relative">
                  <Icon d={r.d} />
                </span>
              </span>
              {r.label}
            </button>
          ))}
        </nav>

        <div className="min-w-0 flex-1 p-5 @3xl:p-8">
          <div className="flex items-center gap-3">
            <h2 className="sr-only">Notes</h2>
            <label className="flex h-14 flex-1 items-center gap-3 rounded-full bg-(--m-surface-high) px-5 text-(--m-on-surface-variant) focus-within:outline-2 focus-within:outline-(--m-primary)">
              <Icon d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 20 20" />
              <span className="sr-only">Search notes</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your notes" className="h-full min-w-0 flex-1 bg-transparent text-base text-(--m-on-surface) outline-none placeholder:text-(--m-on-surface-variant)" />
            </label>
            <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-(--m-primary) font-medium text-(--m-surface)">
              A
            </span>
          </div>

          <div role="group" aria-label="Filter by label" className="mt-5 flex flex-wrap gap-2">
            {LABELS.map((l) => {
              const on = label === l;
              return (
                <InkButton key={l} reduced={reduced} aria-pressed={on} onClick={() => setLabel(l)} className={`h-8 rounded-lg border px-4 text-sm font-medium ${on ? "border-transparent bg-(--m-secondary-container) text-(--m-on-secondary-container)" : "border-(--m-on-surface-variant)/40 text-(--m-on-surface-variant)"}`}>
                  {on && <Icon d="M5 12l4 4 10-10" className="size-4" />}
                  {l}
                </InkButton>
              );
            })}
          </div>

          <p className="mt-6 text-sm font-medium text-(--m-on-surface-variant)" aria-live="polite">
            {shown.length} {shown.length === 1 ? "note" : "notes"}
          </p>
          <ul className="mt-3 grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((n) => (
                <motion.li
                  key={n.id}
                  layout={!reduced}
                  initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.9 }}
                  transition={{ duration: durations.base, ease: easings.emphasized }}
                  className={`flex flex-col rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.3),0_1px_3px_1px_rgb(0_0_0/0.15)] ${n.tone}`}
                >
                  <h3 className="text-base font-medium">{n.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed opacity-85">{n.body}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="rounded-md border border-current/30 px-2 py-0.5 text-xs font-medium">{n.label}</span>
                    <InkButton reduced={reduced} aria-label={`Archive ${n.title}`} onClick={() => archive(n)} className="grid size-10 place-items-center rounded-full">
                      <Icon d={RAIL[2]?.d ?? ""} className="size-5" />
                    </InkButton>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {shown.length === 0 && <p className="mt-10 text-center text-(--m-on-surface-variant)">No notes match. Try another label or search.</p>}
        </div>
      </div>

      <InkButton reduced={reduced} className="absolute right-6 bottom-6 h-14 rounded-2xl bg-(--m-primary-container) px-5 font-medium text-(--m-on-primary-container) shadow-[0_4px_8px_3px_rgb(0_0_0/0.15),0_1px_3px_rgb(0_0_0/0.3)]">
        <Icon d="M12 5v14M5 12h14" />
        New note
      </InkButton>

      <AnimatePresence>
        {archived && (
          <motion.div
            role="status"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: durations.base, ease: easings.emphasized }}
            className="absolute bottom-6 left-1/2 flex w-[min(30rem,calc(100%-3rem))] -translate-x-1/2 items-center justify-between gap-4 rounded-md bg-(--m-on-surface) py-2 pr-2 pl-4 text-sm text-(--m-surface) shadow-lg @2xl:left-[calc(50%+2.5rem)]"
          >
            <span className="truncate">Archived “{archived.title}”</span>
            <button type="button" onClick={undo} className={`rounded-full px-3 py-2 font-medium text-(--m-primary-container) hover:bg-white/10 ${focus}`}>
              Undo
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
