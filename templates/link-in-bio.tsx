/**
 * Link in bio. A one-page profile for creators and small shops: avatar, short bio, social row, a
 * featured card, pinned and grouped links with click counts, a share button that copies the page
 * URL, an accent switcher and a newsletter signup that confirms with a drawn check.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace LINKS and
 * PROFILE with your data and `subscribe()` with your API. Wrap your app in
 * <MotionConfig reducedMotion="user">; under reduced motion nothing slides or drifts.
 */
import { CopyButton } from "changelui/copy-button";
import { FlutedGlass } from "changelui/fluted-glass";
import { GradientAvatar } from "changelui/gradient-avatar";
import { SuccessCheck } from "changelui/success-check";
import { springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
const PROFILE = {
  name: "Mira Okafor",
  handle: "@mira.makes",
  bio: "Ceramicist and weekend baker. Small-batch mugs, glaze experiments and the occasional sourdough disaster.",
  url: "https://example.com/mira",
};
interface BioLink {
  id: string;
  label: string;
  hint: string;
  href: string;
  clicks: number;
  pinned?: boolean;
  group: "Shop" | "Learn" | "Elsewhere";
}
const LINKS: BioLink[] = [
  { id: "drop", label: "Spring mug drop", hint: "12 left · ships in 3 days", href: "#spring-drop", clicks: 1240, pinned: true, group: "Shop" },
  { id: "seconds", label: "Seconds sale", hint: "Tiny flaws, big discounts", href: "#seconds", clicks: 512, group: "Shop" },
  { id: "class", label: "Wheel-throwing class", hint: "Saturdays · 4 seats", href: "#class", clicks: 386, group: "Learn" },
  { id: "glaze", label: "Free glaze recipe sheet", hint: "PDF · 2 pages", href: "#glaze", clicks: 904, group: "Learn" },
  { id: "studio", label: "Studio vlog", hint: "New episode every Friday", href: "#vlog", clicks: 271, group: "Elsewhere" },
  { id: "notes", label: "Process notes", hint: "Long reads on making", href: "#notes", clicks: 148, group: "Elsewhere" },
];
const ACCENTS = [
  { name: "Clay", value: "var(--pui-chart-4)" },
  { name: "Sage", value: "var(--pui-chart-2)" },
  { name: "Ink", value: "var(--pui-primary)" },
  { name: "Berry", value: "var(--pui-chart-5)" },
] as const;
const subscribe = () => new Promise<void>((resolve) => setTimeout(resolve, 900));
const compact = new Intl.NumberFormat("en-US", { notation: "compact" });
function Social({ label, href, children }: { label: string; href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="grid size-10 place-items-center rounded-pui-full border border-pui-border bg-pui-surface/80 text-pui-foreground no-underline backdrop-blur transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </a>
  );
}
function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}
export default function LinkInBio() {
  const reduced = usePrefersReducedMotion();
  const emailId = useId();
  const [accent, setAccent] = useState<string>(ACCENTS[0].value);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const pinned = LINKS.filter((l) => l.pinned);
  const groups = (["Shop", "Learn", "Elsewhere"] as const).map((g) => ({ g, links: LINKS.filter((l) => l.group === g && !l.pinned) }));
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter an email like name@example.com");
      return;
    }
    setError(null);
    setState("loading");
    await subscribe();
    setState("done");
  };
  return (
    <section
      className="@container relative isolate overflow-hidden bg-pui-background px-4 py-12 text-pui-foreground"
      style={{ ["--bio-accent" as string]: accent }}
    >
      <FlutedGlass className="-z-10" colors={[accent, "var(--pui-chart-1)", "var(--pui-chart-3)"]} ribWidth={34} blur={18} />
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6">
        <div className="flex w-full items-center justify-between">
          <div role="radiogroup" aria-label="Accent color" className="flex gap-1.5 rounded-pui-full border border-pui-border bg-pui-surface/80 p-1 backdrop-blur">
            {ACCENTS.map((a) => (
              <button
                key={a.name}
                type="button"
                role="radio"
                aria-checked={accent === a.value}
                aria-label={a.name}
                onClick={() => setAccent(a.value)}
                className="size-6 cursor-pointer rounded-pui-full border-2 border-transparent p-0 aria-checked:border-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
                style={{ background: a.value }}
              />
            ))}
          </div>
          <CopyButton value={PROFILE.url} label="Copy page link" copiedLabel="Link copied" showLabel variant="outline" size="sm" className="bg-pui-surface/80 backdrop-blur" />
        </div>
        <motion.header
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduced ? { duration: 0 } : springs.smooth}
          className="flex flex-col items-center gap-3 text-center"
        >
          <span className="rounded-pui-full p-1" style={{ background: "conic-gradient(from 140deg, var(--bio-accent), var(--pui-chart-1), var(--bio-accent))" }}>
            <span className="block rounded-pui-full bg-pui-background p-1">
              <GradientAvatar name={PROFILE.name} size={88} />
            </span>
          </span>
          <div>
            <h2 className="m-0 text-2xl font-bold tracking-tight">{PROFILE.name}</h2>
            <p className="m-0 text-sm text-pui-muted-foreground">{PROFILE.handle}</p>
          </div>
          <p className="m-0 max-w-sm text-pretty text-sm leading-relaxed text-pui-foreground/85">{PROFILE.bio}</p>
          <nav aria-label="Social profiles" className="flex gap-2">
            <Social label="Photos" href="#photos">
              <rect x="3" y="3" width="14" height="14" rx="4" />
              <circle cx="10" cy="10" r="3.2" />
              <circle cx="14.2" cy="5.8" r="0.6" fill="currentColor" />
            </Social>
            <Social label="Videos" href="#videos">
              <rect x="2.5" y="4.5" width="15" height="11" rx="3" />
              <path d="m8.5 7.5 4 2.5-4 2.5z" />
            </Social>
            <Social label="Newsletter" href="#newsletter">
              <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
              <path d="m3 6 7 5 7-5" />
            </Social>
            <Social label="Studio map" href="#map">
              <path d="M10 17s-5-4.5-5-8.5a5 5 0 0 1 10 0C15 12.5 10 17 10 17z" />
              <circle cx="10" cy="8.5" r="1.8" />
            </Social>
          </nav>
        </motion.header>
        {pinned.map((l) => (
          <a
            key={l.id}
            href={l.href}
            className="group relative flex w-full items-center gap-4 overflow-hidden rounded-pui-xl p-4 text-white no-underline shadow-pui-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
            style={{ background: "linear-gradient(135deg, var(--bio-accent), color-mix(in oklab, var(--bio-accent) 55%, black))" }}
          >
            <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-pui-lg bg-white/15 text-2xl">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 7h11v7a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" />
                <path d="M16 9h1.5a2.5 2.5 0 0 1 0 5H16" />
              </svg>
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-80">Pinned</span>
              <span className="truncate text-base font-semibold">{l.label}</span>
              <span className="truncate text-xs opacity-85">{l.hint}</span>
            </span>
            <Arrow />
          </a>
        ))}
        {groups.map(({ g, links }) => (
          <section key={g} aria-labelledby={`${emailId}-${g}`} className="flex w-full flex-col gap-2">
            <h3 id={`${emailId}-${g}`} className="m-0 px-1 text-xs font-semibold uppercase tracking-[0.14em] text-pui-muted-foreground">
              {g}
            </h3>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {links.map((l, i) => (
                <motion.li
                  key={l.id}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduced ? { duration: 0 } : { ...springs.smooth, delay: 0.1 + i * 0.05 }}
                >
                  <a
                    href={l.href}
                    className="group flex items-center gap-3 rounded-pui-lg border border-pui-border bg-pui-surface/85 px-4 py-3 text-pui-foreground no-underline backdrop-blur transition-[transform,border-color] hover:-translate-y-0.5 hover:border-(--bio-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-semibold">{l.label}</span>
                      <span className="truncate text-xs text-pui-muted-foreground">{l.hint}</span>
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-pui-muted-foreground" aria-label={`${l.clicks} visits`}>
                      {compact.format(l.clicks)}
                    </span>
                    <Arrow />
                  </a>
                </motion.li>
              ))}
            </ul>
          </section>
        ))}
        <div id="newsletter" className="w-full rounded-pui-xl border border-pui-border bg-pui-surface/85 p-4 backdrop-blur">
          <AnimatePresence mode="wait" initial={false}>
            {state === "done" ? (
              <motion.div key="done" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <SuccessCheck size={48} title="You're on the list" description="The next studio letter lands on the first Sunday of the month." label="Subscribed" />
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate exit={reduced ? undefined : { opacity: 0, y: -4 }} className="flex flex-col gap-2">
                <label htmlFor={emailId} className="text-sm font-semibold">
                  Studio letter
                  <span className="block text-xs font-normal text-pui-muted-foreground">Monthly. New drops a day early. No spam.</span>
                </label>
                <div className="flex gap-2">
                  <input
                    id={emailId}
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${emailId}-err` : undefined}
                    className="h-10 min-w-0 flex-1 rounded-pui-md border border-pui-border bg-pui-background px-3 text-sm text-pui-foreground outline-none focus-visible:border-pui-ring focus-visible:ring-2 focus-visible:ring-pui-ring/30"
                  />
                  <button
                    type="submit"
                    disabled={state === "loading"}
                    className="h-10 shrink-0 cursor-pointer rounded-pui-md border-0 px-4 text-sm font-semibold text-white disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
                    style={{ background: "color-mix(in oklab, var(--bio-accent) 80%, black)" }}
                  >
                    {state === "loading" ? "Joining…" : "Join"}
                  </button>
                </div>
                {error ? (
                  <p id={`${emailId}-err`} role="alert" className="m-0 text-xs text-pui-danger-text">
                    {error}
                  </p>
                ) : null}
              </motion.form>
            )}
          </AnimatePresence>
        </div>
        <p className="m-0 text-xs text-pui-muted-foreground">Made by hand in a small studio.</p>
      </div>
    </section>
  );
}
