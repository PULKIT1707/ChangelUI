/**
 * Brand kit. A one-page brand guidelines site: a hero over turning gradient blinds with a
 * handwritten sign-off, a colour palette whose swatches copy their token, a type specimen, clay
 * buttons in every tone, woven patterns, a pictogram of who uses the brand, and a download button
 * that prints a receipt of the files in the kit.
 *
 * Copy-only template. It is responsive to its container. Replace BRAND, COLORS, FILES and AUDIENCE
 * with your data and `download()` with your real file. Wrap your app in
 * <MotionConfig reducedMotion="user">; under reduced motion nothing turns, draws or prints.
 */
import { ClayButton } from "changelui/clay-button";
import { GinghamPattern } from "changelui/gingham-pattern";
import { GradientBlinds } from "changelui/gradient-blinds";
import { InkWriteText } from "changelui/ink-write-text";
import { PictogramChart } from "changelui/pictogram-chart";
import { ReceiptPrinter } from "changelui/receipt-printer";
import { TypeSpecimen } from "changelui/type-specimen";
import { useState } from "react";
const BRAND = { name: "Fernwood", line: "Outdoor gear that lasts", owner: "The Fernwood design team", version: "Brand kit v3.2" };
const COLORS = [
  { name: "Primary", token: "--pui-primary", text: "--pui-primary-foreground", use: "Buttons, links, key moments" },
  { name: "Success", token: "--pui-success", text: "--pui-success-foreground", use: "Confirmations" },
  { name: "Warning", token: "--pui-warning", text: "--pui-warning-foreground", use: "Sale and attention" },
  { name: "Danger", token: "--pui-danger", text: "--pui-danger-foreground", use: "Errors only" },
  { name: "Ink", token: "--pui-foreground", text: "--pui-background", use: "Body text" },
  { name: "Paper", token: "--pui-muted", text: "--pui-foreground", use: "Panels and cards" },
] as const;
const FILES = [
  ["Logo, SVG + PNG", "2.1 MB"],
  ["Colour tokens, CSS", "4 KB"],
  ["Type, licence notes", "12 KB"],
  ["Patterns, SVG", "380 KB"],
] as const;
const AUDIENCE = [
  { label: "Hikers", value: 6, color: "var(--pui-primary)" },
  { label: "Climbers", value: 2, color: "var(--pui-success)" },
  { label: "Families", value: 2, color: "var(--pui-warning)" },
];
const TONES = ["primary", "success", "warning", "danger", "neutral"] as const;
const download = () => new Promise<void>((resolve) => setTimeout(resolve, 700));
const section = "mx-auto w-full max-w-5xl px-6 py-14";
const eyebrow = "m-0 text-xs font-semibold uppercase tracking-[0.2em] text-pui-muted-foreground";
const heading = "m-0 mt-1 text-3xl font-black tracking-tight text-pui-foreground";
function Swatch({ c }: { c: (typeof COLORS)[number] }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`var(${c.token})`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <li className="m-0 list-none">
      <button
        type="button"
        onClick={copy}
        aria-label={`${c.name}: copy var(${c.token})`}
        className="flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface p-0 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
      >
        <span className="flex h-24 items-end p-3 text-sm font-semibold" style={{ background: `var(${c.token})`, color: `var(${c.text})` }}>
          {copied ? "Copied" : "Aa"}
        </span>
        <span className="block p-3">
          <span className="block text-sm font-semibold text-pui-foreground">{c.name}</span>
          <span className="block font-mono text-[11px] text-pui-muted-foreground">{c.token}</span>
          <span className="mt-1 block text-xs text-pui-muted-foreground">{c.use}</span>
        </span>
      </button>
    </li>
  );
}
export default function BrandKit() {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [printed, setPrinted] = useState(false);
  const get = async () => {
    setState("loading");
    await download();
    setState("done");
  };
  return (
    <div className="min-h-full bg-pui-background text-pui-foreground">
      <header className="relative isolate overflow-hidden bg-pui-foreground">
        <GradientBlinds className="-z-10" count={14} closeTo={0.55} speed={7} />
        <div className="mx-auto flex max-w-5xl flex-col items-start gap-4 px-6 py-20">
          <p className="m-0 rounded-pui-full bg-pui-background/90 px-3 py-1 text-xs font-semibold text-pui-foreground">{BRAND.version}</p>
          <h1 className="m-0 rounded-pui-xl bg-pui-background/90 px-5 py-3 text-5xl font-black tracking-tight text-pui-foreground">{BRAND.name} brand guidelines</h1>
          <div className="rounded-pui-xl bg-pui-background/90 px-5 py-3">
            <p className="m-0 text-base text-pui-muted-foreground">{BRAND.line}. Everything you need to make something that looks like us.</p>
            <InkWriteText as="p" color="var(--pui-primary)" delay={0.4} className="mt-1 text-3xl">
              {BRAND.owner}
            </InkWriteText>
          </div>
        </div>
      </header>
      <main>
        <section className={section} aria-labelledby="bk-colour">
          <p className={eyebrow}>01</p>
          <h2 id="bk-colour" className={heading}>
            Colour
          </h2>
          <p className="m-0 mt-2 max-w-prose text-sm text-pui-muted-foreground">Click a swatch to copy its token. Every pair here keeps readable contrast in light and dark themes.</p>
          <ul className="m-0 mt-6 grid grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-6">
            {COLORS.map((c) => (
              <Swatch key={c.token} c={c} />
            ))}
          </ul>
        </section>
        <section className={section} aria-labelledby="bk-type">
          <p className={eyebrow}>02</p>
          <h2 id="bk-type" className={heading}>
            Type
          </h2>
          <TypeSpecimen
            className="mt-6"
            family="ui-sans-serif, system-ui, sans-serif"
            name="Fernwood Sans"
            note="Headlines at 800, body at 400. Never below 14 px."
            sample="Built for the long way round."
            weights={[400, 600, 800]}
            variable
            columns={12}
          />
        </section>
        <section className={section} aria-labelledby="bk-buttons">
          <p className={eyebrow}>03</p>
          <h2 id="bk-buttons" className={heading}>
            Buttons
          </h2>
          <p className="m-0 mt-2 max-w-prose text-sm text-pui-muted-foreground">One primary action per screen. Use tones for meaning, not decoration.</p>
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-pui-2xl bg-pui-muted p-8">
            {TONES.map((t) => (
              <ClayButton key={t} tone={t}>
                {t[0]!.toUpperCase() + t.slice(1)}
              </ClayButton>
            ))}
          </div>
        </section>
        <section className={section} aria-labelledby="bk-pattern">
          <p className={eyebrow}>04</p>
          <h2 id="bk-pattern" className={heading}>
            Patterns
          </h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {(
              [
                ["Camp check", "gingham", "var(--pui-primary)"],
                ["Fireside tartan", "tartan", "var(--pui-danger)"],
                ["Trail map", "windowpane", "var(--pui-success)"],
              ] as const
            ).map(([label, variant, color]) => (
              <figure key={label} className="relative isolate m-0 flex h-40 items-end overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background p-3">
                <GinghamPattern className="-z-10" variant={variant} color={color} accent={variant === "tartan" ? "var(--pui-warning)" : color} size={variant === "windowpane" ? 20 : 32} opacity={0.45} />
                <figcaption className="rounded-pui-md bg-pui-background px-2 py-1 text-sm font-semibold text-pui-foreground">{label}</figcaption>
              </figure>
            ))}
          </div>
        </section>
        <section className={section} aria-labelledby="bk-audience">
          <p className={eyebrow}>05</p>
          <h2 id="bk-audience" className={heading}>
            Who we talk to
          </h2>
          <PictogramChart className="mt-6 max-w-xl" data={AUDIENCE} outOf={10} title="Out of every 10 customers" />
        </section>
        <section className={section} aria-labelledby="bk-download">
          <p className={eyebrow}>06</p>
          <h2 id="bk-download" className={heading}>
            Download the kit
          </h2>
          <div className="mt-6 flex flex-col items-start gap-6 sm:flex-row">
            <div className="flex flex-col gap-2">
              <ClayButton size="lg" loading={state === "loading"} loadingLabel="Preparing the kit" onClick={get} disabled={state === "done"}>
                {state === "done" ? "Kit downloaded" : "Download brand kit"}
              </ClayButton>
              <p className="m-0 text-xs text-pui-muted-foreground" aria-live="polite">
                {state === "done" ? (printed ? "Here is what was in it." : "Printing your receipt...") : "Zip, 2.5 MB. Free to use for partners."}
              </p>
            </div>
            {state === "done" ? (
              <ReceiptPrinter trigger="mount" label={BRAND.name} onPrinted={() => setPrinted(true)}>
                <p className="m-0 text-center text-sm font-bold tracking-[0.2em]">BRAND KIT</p>
                <p className="m-0 text-center text-[11px] text-pui-muted-foreground">{BRAND.version}</p>
                <hr className="my-3 border-0 border-t border-dashed border-pui-border" />
                {FILES.map(([f, s]) => (
                  <p key={f} className="m-0 flex justify-between gap-3">
                    <span>{f}</span>
                    <span className="tabular-nums">{s}</span>
                  </p>
                ))}
                <hr className="my-3 border-0 border-t border-dashed border-pui-border" />
                <p className="m-0 text-center text-[11px] text-pui-muted-foreground">Questions? Ask the design team.</p>
              </ReceiptPrinter>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  );
}
