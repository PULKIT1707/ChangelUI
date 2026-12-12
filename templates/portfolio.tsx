/**
 * Portfolio. A one-page site for an independent designer: a cloudy hero with a cut-out name and a
 * scribbled correction, case studies with tag filters and an exploded layer view of the featured
 * project, an "off hours" strip of developing photos and a record player, two packages with a
 * launch price, and a contact form over terrazzo with inline validation and a copy-email button.
 *
 * Copy-only template. It is responsive to its container (container queries). Replace PERSON,
 * WORK, PHOTOS and PACKAGES with your data and `send()` with your API. Wrap your app in
 * <MotionConfig reducedMotion="user">; under reduced motion nothing drifts, spins or develops.
 */
import { CloudDrift } from "changelui/cloud-drift";
import { ExplodedLayers } from "changelui/exploded-layers";
import { InstantPhoto } from "changelui/instant-photo";
import { RansomText } from "changelui/ransom-text";
import { StrikeSwap } from "changelui/strike-swap";
import { TerrazzoPattern } from "changelui/terrazzo-pattern";
import { VinylPlayer } from "changelui/vinyl-player";
import { useId, useState, type FormEvent } from "react";

const PERSON = {
  name: "Noa Lindqvist",
  role: "Independent product designer",
  email: "hello@example.com",
  booking: "Booking projects from March",
};

type Tag = "Product" | "Brand" | "Research";
const TAGS: readonly Tag[] = ["Product", "Brand", "Research"];

const WORK = [
  { id: "w1", title: "Ledger, a calmer budgeting app", year: 2026, tags: ["Product", "Research"] as Tag[], result: "Setup time down from 14 to 4 minutes" },
  { id: "w2", title: "Harbor Coffee identity", year: 2025, tags: ["Brand"] as Tag[], result: "Rolled out to 9 shops in 6 weeks" },
  { id: "w3", title: "Clinic booking for a small practice", year: 2025, tags: ["Product"] as Tag[], result: "No-shows halved with reminders" },
  { id: "w4", title: "Field study: how teams share files", year: 2024, tags: ["Research"] as Tag[], result: "22 interviews, 3 product bets" },
];

const PACKAGES = [
  { id: "sprint", name: "Design sprint", was: "€4,800", now: "€3,900", note: "One week: problem, prototype, five user tests." },
  { id: "retainer", name: "Monthly partner", was: "€9,000", now: "€7,500", note: "Two days a week, embedded with your team." },
] as const;

const field =
  "box-border h-10 w-full rounded-pui-md border border-pui-input bg-pui-background px-3 text-sm text-pui-foreground placeholder:text-pui-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pui-ring aria-invalid:border-pui-danger";
const chip =
  "inline-flex h-8 cursor-pointer items-center rounded-pui-full border border-pui-border bg-pui-surface px-3 text-sm font-medium text-pui-foreground transition-colors hover:bg-pui-muted aria-pressed:border-pui-primary aria-pressed:bg-pui-primary aria-pressed:text-pui-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring";

const send = () => new Promise<void>((resolve) => setTimeout(resolve, 900));

/** Photo art drawn with gradients, so the template needs no image files. */
function Scene({ from, to, sun }: { from: string; to: string; sun: string }) {
  return (
    <span className="relative block size-full" style={{ background: `linear-gradient(to bottom, ${from}, ${to})` }}>
      <span className="absolute left-[60%] top-[22%] block size-[22%] rounded-pui-full" style={{ background: sun }} />
      <span className="absolute inset-x-0 bottom-0 block h-[38%] rounded-t-[50%]" style={{ background: `color-mix(in oklab, ${to} 40%, var(--pui-foreground))` }} />
    </span>
  );
}

const LAYERS = [
  { id: "canvas", label: "Canvas", content: <div className="size-full bg-[linear-gradient(135deg,var(--pui-chart-2),var(--pui-chart-1))]" /> },
  {
    id: "panel",
    label: "Budget panel",
    content: (
      <div className="flex size-full items-center justify-center">
        <div className="flex h-[72%] w-[80%] flex-col justify-end gap-1.5 rounded-pui-lg bg-pui-surface p-3 shadow-lg">
          {[70, 45, 85].map((w) => (
            <span key={w} className="block h-2 rounded-pui-full bg-pui-muted" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "chart",
    label: "Spending ring",
    content: (
      <div className="flex size-full items-start justify-end p-[12%]">
        <svg viewBox="0 0 36 36" className="size-14" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="none" stroke="var(--pui-muted)" strokeWidth="5" />
          <circle cx="18" cy="18" r="14" fill="none" stroke="var(--pui-success)" strokeWidth="5" strokeDasharray="62 88" transform="rotate(-90 18 18)" />
        </svg>
      </div>
    ),
  },
  {
    id: "cta",
    label: "Call to action",
    content: (
      <div className="flex size-full items-end p-[14%]">
        <span className="rounded-pui-full bg-pui-primary px-3 py-1 text-xs font-semibold text-pui-primary-foreground">Set a goal</span>
      </div>
    ),
  },
];

export default function Portfolio() {
  const ids = useId();
  const [tags, setTags] = useState<ReadonlySet<Tag>>(new Set());
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const shown = WORK.filter((w) => !tags.size || w.tags.some((t) => tags.has(t)));
  const toggle = (t: Tag) =>
    setTags((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PERSON.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: typeof errors = {};
    if (!String(data.get("name") ?? "").trim()) next.name = "Tell me your name.";
    if (!/^\S+@\S+\.\S+$/.test(String(data.get("email") ?? ""))) next.email = "Enter an email like you@company.com.";
    if (String(data.get("message") ?? "").trim().length < 20) next.message = "A sentence or two about the project, please (20+ characters).";
    setErrors(next);
    const first = (["name", "email", "message"] as const).find((k) => next[k]);
    if (first) {
      document.getElementById(`${ids}-${first}`)?.focus();
      return;
    }
    setState("sending");
    await send();
    setState("sent");
  };
  return (
    <div className="@container bg-pui-background text-pui-foreground">
      <section className="relative isolate overflow-hidden px-6 pb-16 pt-20 text-center">
        <CloudDrift className="-z-10" count={8} speed={80} sky="dawn" />
        <p className="m-0 inline-flex items-center gap-2 rounded-pui-full bg-pui-background px-3 py-1 text-xs font-semibold text-pui-foreground shadow-sm">
          <span aria-hidden="true" className="size-2 rounded-pui-full bg-pui-success" />
          {PERSON.booking}
        </p>
        <RansomText as="h2" seed={11} tilt={6} className="mt-6 justify-center text-4xl @3xl:text-6xl">
          {PERSON.name}
        </RansomText>
        <p className="mx-auto mt-8 max-w-xl text-balance text-xl font-medium @3xl:text-2xl">
          {PERSON.role} who <StrikeSwap placement="above" from="decorates" to="untangles" delay={1.2} /> complicated tools.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#work" className="inline-flex h-10 items-center rounded-pui-md bg-pui-primary px-5 text-sm font-semibold text-pui-primary-foreground no-underline shadow-sm hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
            See the work
          </a>
          <a href="#contact" className="inline-flex h-10 items-center rounded-pui-md border border-pui-border bg-pui-surface px-5 text-sm font-semibold text-pui-foreground no-underline hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
            Start a project
          </a>
        </div>
      </section>

      <section id="work" aria-labelledby={`${ids}-work`} className="mx-auto max-w-5xl px-6 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id={`${ids}-work`} className="m-0 text-2xl font-bold tracking-tight">
            Selected work
          </h2>
          <div role="group" aria-label="Filter by discipline" className="flex flex-wrap gap-2">
            {TAGS.map((t) => (
              <button key={t} type="button" aria-pressed={tags.has(t)} onClick={() => toggle(t)} className={chip}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-8 grid items-center gap-8 @3xl:grid-cols-[auto_1fr]">
          <ExplodedLayers layers={LAYERS} width={240} height={170} gap={44} label="Ledger home screen" />
          <div>
            <p className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-pui-muted-foreground">Featured · 2026</p>
            <h3 className="m-0 mt-2 text-xl font-semibold">Ledger home screen, layer by layer</h3>
            <p className="m-0 mt-2 max-w-md text-sm text-pui-muted-foreground">
              One goal, one ring, one action. Hover the stack or use the layer list to see how the screen is built.
            </p>
          </div>
        </div>
        <ul aria-live="polite" className="m-0 mt-10 grid list-none gap-3 p-0 @2xl:grid-cols-2">
          {shown.map((w) => (
            <li key={w.id} className="rounded-pui-xl border border-pui-border bg-pui-surface p-5">
              <p className="m-0 text-xs tabular-nums text-pui-muted-foreground">
                {w.year} · {w.tags.join(", ")}
              </p>
              <h3 className="m-0 mt-1 text-base font-semibold">{w.title}</h3>
              <p className="m-0 mt-2 text-sm text-pui-success-text">{w.result}</p>
            </li>
          ))}
          {shown.length === 0 ? <li className="text-sm text-pui-muted-foreground">No projects with those tags yet.</li> : null}
        </ul>
      </section>

      <section aria-labelledby={`${ids}-off`} className="border-y border-pui-border bg-pui-muted px-6 py-14">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-10">
          <div className="max-w-xs">
            <h2 id={`${ids}-off`} className="m-0 text-2xl font-bold tracking-tight">
              Off hours
            </h2>
            <p className="m-0 mt-2 text-sm text-pui-muted-foreground">Sea swims, long walks and one album on repeat. Tap a photo to hurry it along.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <InstantPhoto alt="Pink sky over a calm sea" caption="Swim club" tilt={-4} width={140} developTime={5}>
              <Scene from="var(--pui-chart-5)" to="var(--pui-chart-3)" sun="var(--pui-background)" />
            </InstantPhoto>
            <InstantPhoto alt="Orange sunset behind hills" caption="Long walk" tilt={3} width={140} developTime={7}>
              <Scene from="var(--pui-warning)" to="var(--pui-danger)" sun="var(--pui-background)" />
            </InstantPhoto>
          </div>
          <VinylPlayer title="Low Tide" artist="Saltwater" size={128} duration={248} labelColor="var(--pui-chart-4)" />
        </div>
      </section>

      <section aria-labelledby={`${ids}-rates`} className="mx-auto max-w-5xl px-6 py-14">
        <h2 id={`${ids}-rates`} className="m-0 text-2xl font-bold tracking-tight">
          Ways to work together
        </h2>
        <p className="m-0 mt-1 text-sm text-pui-muted-foreground">Launch prices for projects that start before April.</p>
        <div className="mt-6 grid gap-4 @2xl:grid-cols-2">
          {PACKAGES.map((p) => (
            <div key={p.id} className="rounded-pui-xl border border-pui-border bg-pui-surface p-6">
              <h3 className="m-0 text-base font-semibold">{p.name}</h3>
              <StrikeSwap as="p" from={p.was} to={p.now} className="mt-3 text-3xl font-bold tracking-tight" />
              <p className="m-0 mt-2 text-sm text-pui-muted-foreground">{p.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" aria-labelledby={`${ids}-contact`} className="relative isolate overflow-hidden bg-pui-muted px-6 py-16">
        <TerrazzoPattern className="-z-10" opacity={0.35} seed={9} />
        <div className="mx-auto max-w-lg rounded-pui-2xl border border-pui-border bg-pui-background p-6 shadow-lg">
          <h2 id={`${ids}-contact`} className="m-0 text-2xl font-bold tracking-tight">
            Tell me about your project
          </h2>
          <p className="m-0 mt-1 flex flex-wrap items-center gap-2 text-sm text-pui-muted-foreground">
            Or write to {PERSON.email}
            <button type="button" onClick={copy} className="h-7 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-2 text-xs font-medium text-pui-foreground hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring">
              {copied ? "Copied" : "Copy email"}
            </button>
            <span role="status" className="sr-only">
              {copied ? "Email copied" : ""}
            </span>
          </p>
          {state === "sent" ? (
            <p role="status" className="m-0 mt-6 rounded-pui-lg bg-pui-muted p-4 text-sm font-medium">
              Thanks, I read every message and reply within two working days.
            </p>
          ) : (
            <form noValidate onSubmit={submit} className="mt-6 flex flex-col gap-4">
              {(
                [
                  ["name", "Name", "text", "name"],
                  ["email", "Email", "email", "email"],
                ] as const
              ).map(([key, label, type, auto]) => (
                <div key={key} className="flex flex-col gap-1.5">
                  <label htmlFor={`${ids}-${key}`} className="text-sm font-medium">
                    {label}
                  </label>
                  <input
                    id={`${ids}-${key}`}
                    name={key}
                    type={type}
                    autoComplete={auto}
                    aria-invalid={errors[key] ? true : undefined}
                    aria-describedby={errors[key] ? `${ids}-${key}-err` : undefined}
                    className={field}
                  />
                  {errors[key] ? (
                    <p id={`${ids}-${key}-err`} className="m-0 text-xs text-pui-danger-text">
                      {errors[key]}
                    </p>
                  ) : null}
                </div>
              ))}
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`${ids}-message`} className="text-sm font-medium">
                  Project
                </label>
                <textarea
                  id={`${ids}-message`}
                  name="message"
                  rows={4}
                  placeholder="What are you building, and what is getting in the way?"
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={errors.message ? `${ids}-message-err` : undefined}
                  className={`${field} h-auto py-2`}
                />
                {errors.message ? (
                  <p id={`${ids}-message-err`} className="m-0 text-xs text-pui-danger-text">
                    {errors.message}
                  </p>
                ) : null}
              </div>
              <button
                type="submit"
                disabled={state === "sending"}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-pui-md bg-pui-primary px-5 text-sm font-semibold text-pui-primary-foreground shadow-sm hover:opacity-90 disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
              >
                {state === "sending" ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
