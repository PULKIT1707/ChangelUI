/**
 * How-it-works section. Numbered steps hang off a beam that fills as you scroll through the section;
 * a step lights up when the beam reaches it and plays its own small live demo once (connect a bank,
 * import clients, send an invoice, get paid), so the section reads as one story instead of four
 * static icons. Each step says how long it takes, and the header adds them up.
 *
 * Copy-only template. It follows the window scroll and is responsive to its container (container
 * queries): a rail with text and demo side by side on wide layouts, stacked on narrow ones. Under
 * reduced motion every step is lit, the beam is full and the demos show their finished state. Wrap
 * your app in <MotionConfig reducedMotion="user"> so Motion honors the OS setting.
 */
import { Avatar, AvatarGroup } from "changelui/avatar";
import { Badge } from "changelui/badge";
import { Button } from "changelui/button";
import { NumberTicker } from "changelui/number-ticker";
import { Sparkline } from "changelui/sparkline";
import { Spinner } from "changelui/spinner";
import { durations, easings, springs } from "changelui/motion-presets";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const useIsoLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

function Check({ className = "size-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

/** Runs `count` beats, `gap` ms apart, once `start` turns true; returns how many have played. */
function useBeats(start: boolean, count: number, gap: number, reduced: boolean): number {
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (!start || reduced) return;
    const timers = Array.from({ length: count }, (_, i) => setTimeout(() => setBeat(i + 1), 250 + i * gap));
    return () => timers.forEach(clearTimeout);
  }, [start, count, gap, reduced]);
  return reduced ? count : beat;
}

function Card({ children, title, aside }: { children: ReactNode; title: string; aside?: ReactNode }) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground shadow-pui-sm">
      <div className="flex min-h-6 items-center justify-between gap-3">
        <p className="truncate text-xs font-medium text-pui-muted-foreground">{title}</p>
        {aside}
      </div>
      {children}
    </div>
  );
}

const BANKS = [
  { name: "Northwind Checking", mask: "•• 4021", tint: "bg-pui-info" },
  { name: "Harbor Savings", mask: "•• 7310", tint: "bg-pui-success" },
  { name: "Crescent Card", mask: "•• 1188", tint: "bg-pui-warning" },
];
function ConnectDemo({ active, reduced }: { active: boolean; reduced: boolean }) {
  const beat = useBeats(active, BANKS.length * 2, 420, reduced);
  return (
    <Card title="Accounts">
      <ul className="flex flex-col gap-2">
        {BANKS.map((bank, i) => {
          const state = beat >= i * 2 + 2 ? "done" : beat >= i * 2 + 1 ? "busy" : "idle";
          return (
            <li key={bank.name} className="flex items-center gap-3 rounded-pui-lg border border-pui-border px-3 py-1.5">
              <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-pui-md text-[11px] font-bold text-pui-background ${bank.tint}`}>
                {bank.name[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{bank.name}</span>
                <span className="block text-xs text-pui-muted-foreground tabular-nums">{bank.mask}</span>
              </span>
              <span className="flex h-6 shrink-0 items-center justify-end @md:w-24">
                <AnimatePresence initial={false} mode="popLayout">
                  {state === "done" ? (
                    <motion.span
                      key="done"
                      initial={reduced ? false : { opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={springs.bouncy}
                      className="inline-flex items-center gap-1 text-xs font-medium text-pui-success-text"
                    >
                      <span className="grid size-4 place-items-center rounded-full bg-pui-success text-pui-success-foreground">
                        <Check className="size-2.5" />
                      </span>
                      <span className="sr-only @md:not-sr-only">Connected</span>
                    </motion.span>
                  ) : state === "busy" ? (
                    <motion.span key="busy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5 text-xs text-pui-muted-foreground">
                      <Spinner size="sm" decorative />
                      <span className="sr-only @md:not-sr-only">Linking</span>
                    </motion.span>
                  ) : (
                    <motion.span key="idle" exit={{ opacity: 0 }} className="inline-flex items-center text-xs text-pui-muted-foreground">
                      <span aria-hidden="true" className="size-2 rounded-full border border-pui-muted-foreground/50 @md:hidden" />
                      <span className="sr-only @md:not-sr-only">Not linked</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

const CLIENTS = ["Ada Park", "Lee Chen", "Mia Ruiz", "Omar Haddad", "Sara Novak", "Jun Ito"];
function ImportDemo({ active, reduced }: { active: boolean; reduced: boolean }) {
  const beat = useBeats(active, 2, 700, reduced);
  return (
    <Card title="Import">
      <div className="flex items-center gap-3 rounded-pui-lg border border-dashed border-pui-border bg-pui-muted/40 px-3 py-2.5">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-pui-md bg-pui-success/15 text-[10px] font-bold text-pui-success-text">
          CSV
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">clients-2026.csv</span>
          <span className="block truncate text-xs text-pui-muted-foreground">128 rows · 14 KB</span>
        </span>
        <Badge size="sm" variant="soft" tone={beat >= 2 ? "success" : "neutral"}>
          {beat >= 2 ? "Imported" : beat >= 1 ? "Reading" : "Ready"}
        </Badge>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3">
        <div className="flex min-h-8 items-center">
          <AnimatePresence initial={false}>
            {beat >= 1 ? (
              <motion.div
                key="avatars"
                initial={reduced ? false : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={springs.smooth}
              >
                <AvatarGroup size="md" max={4}>
                  {CLIENTS.map((name) => (
                    <Avatar key={name} name={name} />
                  ))}
                </AvatarGroup>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
        <p className="text-end text-sm">
          <span className="text-xl font-semibold tracking-tight tabular-nums">
            {beat >= 1 ? <NumberTicker value={128} trigger="mount" duration={reduced ? 0 : 1.4} /> : "0"}
          </span>
          <span className="ms-1 text-pui-muted-foreground">clients</span>
        </p>
      </div>
    </Card>
  );
}

const LINES = [
  { item: "Brand workshop", amount: "$1,200.00" },
  { item: "Landing page design", amount: "$980.00" },
  { item: "Copy edits", amount: "$300.00" },
];
function InvoiceDemo({ active, reduced }: { active: boolean; reduced: boolean }) {
  const beat = useBeats(active, 3, 650, reduced);
  const sent = beat >= 1;
  return (
    <Card
      title="Invoice #1042 · Lumen Studio"
      aside={
        <AnimatePresence>
          {sent ? (
            <motion.span
              key="stamp"
              aria-hidden="true"
              className="pointer-events-none rounded-pui-md border-2 border-pui-success/70 px-2 py-0.5 text-[11px] font-extrabold tracking-[0.25em] text-pui-success-text/85 uppercase"
              initial={reduced ? false : { opacity: 0, scale: 1.8, rotate: 0 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              transition={springs.bouncy}
            >
              Sent
            </motion.span>
          ) : null}
        </AnimatePresence>
      }
    >
      <div className="flex flex-col gap-1.5">
        {LINES.map((line) => (
          <div key={line.item} className="flex justify-between text-sm">
            <span className="text-pui-muted-foreground">{line.item}</span>
            <span className="tabular-nums">{line.amount}</span>
          </div>
        ))}
        <div className="mt-1 flex justify-between border-t border-pui-border pt-1.5 text-sm font-semibold">
          <span>Total due</span>
          <span className="tabular-nums">$2,480.00</span>
        </div>
      </div>
      <ol className="mt-auto flex items-center gap-2 text-xs">
        {["Sent", "Viewed", "Due Nov 30"].map((label, i) => {
          const lit = beat >= i + 1;
          return (
            <li key={label} className="flex flex-1 items-center gap-2">
              <span className={`inline-flex items-center gap-1 whitespace-nowrap ${lit ? "font-medium text-pui-foreground" : "text-pui-muted-foreground"}`}>
                <span className={`grid size-4 place-items-center rounded-full transition-colors duration-(--pui-duration-base) ${lit ? "bg-pui-primary text-pui-primary-foreground" : "border border-pui-border"}`}>
                  {lit ? <Check className="size-2.5" /> : null}
                </span>
                {label}
              </span>
              {i < 2 ? (
                <span aria-hidden="true" className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-pui-border">
                  <motion.span
                    className="absolute inset-0 origin-left rounded-full bg-pui-primary"
                    initial={false}
                    animate={{ scaleX: beat >= i + 2 ? 1 : 0 }}
                    transition={reduced ? { duration: 0 } : { duration: durations.page, ease: easings.out }}
                  />
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

const BALANCE = [3.1, 3.4, 3.2, 3.9, 4.4, 4.1, 4.8, 5.6, 5.3, 6.2, 7.1, 8.4];
function PaidDemo({ active, reduced }: { active: boolean; reduced: boolean }) {
  const beat = useBeats(active, 2, 600, reduced);
  return (
    <Card title="Balance">
      <div className="flex items-end justify-between gap-3">
        <p className="text-2xl font-semibold tracking-tight tabular-nums">
          {beat >= 2 ? (
            <NumberTicker value={8420} from={5940} trigger="mount" duration={reduced ? 0 : 1.2} formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
          ) : (
            "$5,940"
          )}
        </p>
        <span className="text-xs font-medium text-pui-success-text">{beat >= 2 ? "+$2,480 today" : "This month"}</span>
      </div>
      <div className="min-h-0">
        <Sparkline data={beat >= 2 ? BALANCE : BALANCE.slice(0, 10)} variant="area" fluid height={56} interactive={false} label="Balance rising over the month" />
      </div>
      <div className="relative mt-auto h-12">
        <AnimatePresence initial={false}>
          {beat >= 1 ? (
            <motion.div
              key="toast"
              initial={reduced ? false : { opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={springs.smooth}
              className="absolute inset-0 flex items-center gap-3 rounded-pui-lg border border-pui-success/35 bg-pui-success/10 px-3"
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-pui-success text-pui-success-foreground">
                <Check />
              </span>
              <span className="min-w-0 flex-1 text-sm">
                <span className="font-medium">Lumen Studio paid $2,480.00</span>
                <span className="block text-xs text-pui-muted-foreground">Invoice #1042 · card · 2 days early</span>
              </span>
            </motion.div>
          ) : (
            <div className="absolute inset-0 flex items-center rounded-pui-lg border border-dashed border-pui-border px-3 text-sm text-pui-muted-foreground">
              Waiting for payment…
            </div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}

interface Step {
  id: string;
  title: string;
  body: string;
  minutes: number;
  Demo: (props: { active: boolean; reduced: boolean }) => ReactNode;
}
const STEPS: Step[] = [
  { id: "connect", title: "Connect your bank", body: "Link checking, savings and cards in one go. Read-only access, revoke it any time.", minutes: 2, Demo: ConnectDemo },
  { id: "import", title: "Bring your clients", body: "Drop in a spreadsheet or your old tool's export. We match names and emails for you.", minutes: 3, Demo: ImportDemo },
  { id: "invoice", title: "Send the first invoice", body: "Start from your last project, add your logo, and see the moment it is opened.", minutes: 4, Demo: InvoiceDemo },
  { id: "paid", title: "Get paid, sooner", body: "Clients pay by card or bank transfer. Reminders go out on their own, politely.", minutes: 1, Demo: PaidDemo },
];
const TOTAL_MINUTES = STEPS.reduce((sum, s) => sum + s.minutes, 0);

export default function ProcessSteps() {
  const id = useId();
  const reduced = usePrefersReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const badges = useRef<Array<HTMLSpanElement | null>>([]);
  // Badge centers measured from the top of the list, plus the list height.
  const [marks, setMarks] = useState<{ ys: number[]; height: number }>({ ys: [], height: 0 });
  const [reached, setReached] = useState(0);
  const [played, setPlayed] = useState(0);
  // The reading line sits at 60% of the viewport: progress 0 when the list's top crosses it, 1 when its end does.
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 60%", "end 60%"] });

  useIsoLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const top = list.getBoundingClientRect().top;
      const ys = badges.current.map((b) => (b ? b.getBoundingClientRect().top + b.offsetHeight / 2 - top : 0));
      setMarks({ ys, height: list.offsetHeight });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  // A step is reached once the reading line passes its badge; demos play the first time and stay played.
  useEffect(() => {
    if (marks.height === 0) return;
    const update = (v: number) => {
      const line = v * marks.height;
      const n = marks.ys.filter((y) => y <= line + 1).length;
      setReached(n);
      setPlayed((p) => Math.max(p, n));
    };
    update(scrollYProgress.get());
    return scrollYProgress.on("change", update);
  }, [marks, scrollYProgress]);

  const first = marks.ys[0] ?? 0;
  const last = marks.ys[marks.ys.length - 1] ?? 0;
  const beamLength = Math.max(0, last - first);
  const fill = useTransform(scrollYProgress, (v) => (beamLength <= 0 ? 0 : Math.min(1, Math.max(0, (v * marks.height - first) / beamLength))));
  const headY = useTransform(fill, (f) => f * beamLength);
  const headOpacity = useTransform(fill, [0, 0.02, 0.98, 1], [0, 1, 1, 0]);
  const lit = reduced ? STEPS.length : reached;
  const playedCount = reduced ? STEPS.length : played;

  return (
    <section aria-labelledby={`${id}-title`} className="@container bg-pui-background px-5 py-14 text-pui-foreground @3xl:px-8 @3xl:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-4 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-pui-primary-text">How it works</p>
            <h2 id={`${id}-title`} className="mt-2 text-balance text-3xl font-bold tracking-tight @xl:text-4xl">
              From sign-up to your first payment, in four steps
            </h2>
          </div>
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-pui-border bg-pui-surface px-3 py-1.5 text-sm text-pui-surface-foreground shadow-pui-xs">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="size-4 text-pui-muted-foreground">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            About {TOTAL_MINUTES} minutes in total
          </p>
        </div>

        <ol ref={listRef} className="relative mt-12 flex flex-col gap-10 @3xl:gap-14">
          {/* The beam: a track between the first and last badge, filled up to the reading line. */}
          {beamLength > 0 ? (
            <span aria-hidden="true" className="pointer-events-none absolute start-[19px] w-0.5 rounded-full bg-pui-border" style={{ top: first, height: beamLength }}>
              {reduced ? (
                <span className="absolute inset-0 rounded-full bg-pui-primary" />
              ) : (
                <>
                  <motion.span className="absolute inset-0 origin-top rounded-full bg-linear-to-b from-pui-primary/60 to-pui-primary" style={{ scaleY: fill }} />
                  <motion.span
                    className="absolute -start-[5px] -top-1.5 size-3 rounded-full bg-pui-primary shadow-[0_0_0_4px_color-mix(in_oklab,var(--pui-primary)_22%,transparent),0_0_18px_var(--pui-primary)]"
                    style={{ y: headY, opacity: headOpacity }}
                  />
                </>
              )}
            </span>
          ) : null}
          {STEPS.map((step, i) => {
            const on = i < lit;
            const Demo = step.Demo;
            return (
              <li key={step.id} className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-x-5 gap-y-4 @3xl:grid-cols-[40px_minmax(0,5fr)_minmax(0,7fr)] @3xl:gap-x-8">
                <span
                  ref={(el) => {
                    badges.current[i] = el;
                  }}
                  className="relative z-1 row-span-2 grid size-10 place-items-center self-start @3xl:row-span-1"
                >
                  <motion.span
                    className={`grid size-10 place-items-center rounded-full border-2 text-sm font-bold tabular-nums transition-colors duration-(--pui-duration-slow) ${
                      on ? "border-pui-primary bg-pui-primary text-pui-primary-foreground" : "border-pui-border bg-pui-background text-pui-muted-foreground"
                    }`}
                    animate={on && !reduced ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                    transition={{ duration: durations.slow, ease: easings.out }}
                  >
                    {i + 1}
                  </motion.span>
                </span>
                <div className="pt-1.5">
                  <p className="text-xs font-medium text-pui-muted-foreground tabular-nums">
                    Step {i + 1} · about {step.minutes} min
                  </p>
                  <h3 className={`mt-1 text-xl font-semibold tracking-tight transition-colors duration-(--pui-duration-slow) ${on ? "text-pui-foreground" : "text-pui-muted-foreground"}`}>
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-pui-muted-foreground">{step.body}</p>
                </div>
                <motion.div
                  className="col-start-2 h-60 @3xl:col-start-3 @3xl:row-start-1"
                  initial={false}
                  animate={{ opacity: on ? 1 : 0.7, y: on || reduced ? 0 : 8 }}
                  transition={reduced ? { duration: 0 } : springs.smooth}
                >
                  <Demo active={i < playedCount} reduced={reduced} />
                </motion.div>
              </li>
            );
          })}
        </ol>

        <div className="mt-14 flex flex-col items-start gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-xs @xl:flex-row @xl:items-center @xl:justify-between @3xl:ms-[60px]">
          <div>
            <p className="font-semibold">Ready when you are</p>
            <p className="text-sm text-pui-muted-foreground">Free for your first 5 clients. No card needed.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" tone="neutral">
              Watch a 2-min demo
            </Button>
            <Button>Start free</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
