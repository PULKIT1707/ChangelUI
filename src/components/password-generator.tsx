"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard";
import { cn } from "../lib/cn";
import { CheckIcon, CopyIcon, RotateCwIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type PasswordCharSet = "lower" | "upper" | "digits" | "symbols";
export interface PasswordGeneratorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Default 16. */
  defaultLength?: number;
  /** Default 8. */
  minLength?: number;
  /** Default 64. */
  maxLength?: number;
  /** Character sets switched on at start. Default: all four. */
  defaultSets?: Partial<Record<PasswordCharSet, boolean>>;
  /** Leave out look-alike characters (0 O o 1 l I |) at start. Default false. */
  defaultExcludeAmbiguous?: boolean;
  /** Fires with every new password (after mount, on regenerate and on option changes). */
  onGenerate?: (password: string) => void;
  /** Shows a primary button that hands the password to the form. */
  onUse?: (password: string) => void;
  /** Default "Use password". */
  useLabel?: string;
  /** Accessible name of the widget. Default "Password generator". */
  label?: string;
}
const SETS: Record<PasswordCharSet, { label: string; chars: string }> = {
  lower: { label: "a-z", chars: "abcdefghijklmnopqrstuvwxyz" },
  upper: { label: "A-Z", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" },
  digits: { label: "0-9", chars: "0123456789" },
  symbols: { label: "!@#", chars: "!@#$%^&*()-_=+[]{};:,.?/~|" },
};
const ORDER: PasswordCharSet[] = ["lower", "upper", "digits", "symbols"];
const AMBIGUOUS = /[0Oo1lI|]/g;
function randomInt(max: number): number {
  // Rejection sampling keeps every character equally likely.
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buf = new Uint32Array(1);
  for (;;) {
    globalThis.crypto.getRandomValues(buf);
    const n = buf[0] ?? 0;
    if (n < limit) return n % max;
  }
}
function pools(sets: Record<PasswordCharSet, boolean>, noAmbiguous: boolean): string[] {
  return ORDER.filter((s) => sets[s]).map((s) => (noAmbiguous ? SETS[s].chars.replace(AMBIGUOUS, "") : SETS[s].chars));
}
function generate(length: number, groups: string[]): string {
  if (!groups.length) return "";
  const all = groups.join("");
  // One character from every chosen set, the rest from the union, then a Fisher-Yates shuffle.
  const out = groups.map((g) => g[randomInt(g.length)] ?? "");
  while (out.length < length) out.push(all[randomInt(all.length)] ?? "");
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j] ?? "", out[i] ?? ""];
  }
  return out.slice(0, length).join("");
}
const WEAK = { name: "Weak", min: 0, tone: "bg-pui-danger", text: "text-pui-danger-text" };
const LEVELS = [
  WEAK,
  { name: "Fair", min: 45, tone: "bg-pui-warning", text: "text-pui-warning-text" },
  { name: "Strong", min: 65, tone: "bg-pui-success", text: "text-pui-success-text" },
  { name: "Excellent", min: 90, tone: "bg-pui-success", text: "text-pui-success-text" },
];
function charClass(c: string): string {
  if (/[0-9]/.test(c)) return "text-pui-primary-text";
  if (/[^a-zA-Z0-9]/.test(c)) return "text-pui-warning-text";
  return "text-pui-foreground";
}
/**
 * Strong-password generator for sign-up and credential forms: a colour-coded password that
 * re-types itself on regenerate, a length slider, character-set toggles that never let you switch
 * every set off, an optional look-alike filter, an entropy-based strength meter and copy / use actions.
 */
export const PasswordGenerator = React.forwardRef<HTMLDivElement, PasswordGeneratorProps>(function PasswordGenerator(
  {
    defaultLength = 16,
    minLength = 8,
    maxLength = 64,
    defaultSets,
    defaultExcludeAmbiguous = false,
    onGenerate,
    onUse,
    useLabel = "Use password",
    label = "Password generator",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [length, setLength] = React.useState(() => Math.min(maxLength, Math.max(minLength, defaultLength)));
  const [sets, setSets] = React.useState<Record<PasswordCharSet, boolean>>(() => {
    const next = { lower: true, upper: true, digits: true, symbols: true, ...defaultSets };
    return ORDER.some((s) => next[s]) ? next : { ...next, lower: true };
  });
  const [noAmbiguous, setNoAmbiguous] = React.useState(defaultExcludeAmbiguous);
  // Generated after mount only, so server and client markup agree.
  const [password, setPassword] = React.useState("");
  const [round, setRound] = React.useState(0);
  const { copy, copied } = useCopyToClipboard();
  const groups = React.useMemo(() => pools(sets, noAmbiguous), [sets, noAmbiguous]);
  const onGenerateRef = React.useRef(onGenerate);
  React.useEffect(() => {
    onGenerateRef.current = onGenerate;
  });
  React.useEffect(() => {
    const next = generate(length, groups);
    setPassword(next);
    onGenerateRef.current?.(next);
  }, [length, groups, round]);
  const poolSize = new Set(groups.join("")).size;
  const bits = poolSize > 1 ? Math.round(length * Math.log2(poolSize)) : 0;
  let level = 0;
  LEVELS.forEach((l, i) => {
    if (bits >= l.min) level = i;
  });
  const meta = LEVELS[level] ?? WEAK;
  const onlyOne = ORDER.filter((s) => sets[s]).length === 1;
  const chip = cn(
    controlReset,
    focusRing,
    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-md border px-2.5 font-mono text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
  );
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      {...props}
      className={cn(blockReset, "flex w-full max-w-md flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground shadow-sm", className)}
    >
      <div className={cn(blockReset, "flex items-start gap-2 rounded-pui-lg bg-pui-muted px-3 py-2.5")}>
        <output
          id={`${id}-pw`}
          aria-label="Generated password"
          className={cn(blockReset, "min-h-6 min-w-0 flex-1 break-all font-mono text-base leading-6 tracking-wide")}
        >
          {password
            ? [...password].map((c, i) => (
                <motion.span
                  key={`${round}-${length}-${i}-${c}`}
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduced ? { duration: 0 } : { ...springs.snappy, delay: Math.min(i, 40) * 0.012 }}
                  className={cn(blockReset, "inline-block", charClass(c))}
                >
                  {c}
                </motion.span>
              ))
            : <span aria-hidden="true" className={cn(blockReset, "text-pui-muted-foreground")}>{"•".repeat(length)}</span>}
        </output>
        <button
          type="button"
          onClick={() => setRound((r) => r + 1)}
          aria-label="Generate a new password"
          className={cn(controlReset, focusRing, "group inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-surface hover:text-pui-foreground")}
        >
          <motion.span
            key={round}
            initial={reduced || round === 0 ? false : { rotate: -180 }}
            animate={{ rotate: 0 }}
            transition={reduced ? { duration: 0 } : springs.smooth}
            className={cn(blockReset, "inline-flex")}
          >
            <RotateCwIcon className={cn(blockReset, "size-4")} />
          </motion.span>
        </button>
        <button
          type="button"
          onClick={() => void copy(password)}
          aria-label={copied ? "Copied" : "Copy password"}
          className={cn(controlReset, focusRing, "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-surface hover:text-pui-foreground")}
        >
          {copied ? <CheckIcon className={cn(blockReset, "size-4 text-pui-success-text")} /> : <CopyIcon className={cn(blockReset, "size-4")} />}
        </button>
      </div>
      <div className={cn(blockReset, "flex flex-col gap-1.5")}>
        <div aria-hidden="true" className={cn(blockReset, "grid grid-cols-4 gap-1")}>
          {LEVELS.map((l, i) => (
            <span key={l.name} className={cn(blockReset, "h-1.5 overflow-hidden rounded-pui-full bg-pui-muted")}>
              <motion.span
                className={cn(blockReset, "block h-full origin-left", meta.tone)}
                initial={false}
                animate={{ scaleX: i <= level && bits > 0 ? 1 : 0 }}
                transition={reduced ? { duration: 0 } : { ...springs.smooth, delay: i * 0.04 }}
              />
            </span>
          ))}
        </div>
        <p role="status" className={cn(blockReset, "flex justify-between text-xs")}>
          <span className={cn(blockReset, "font-medium", meta.text)}>{meta.name}</span>
          <span className={cn(blockReset, "tabular-nums text-pui-muted-foreground")}>~{bits} bits of entropy</span>
        </p>
      </div>
      <div className={cn(blockReset, "flex flex-col gap-2")}>
        <div className={cn(blockReset, "flex items-center justify-between text-sm")}>
          <label htmlFor={`${id}-len`} className={cn(blockReset, "font-medium")}>
            Length
          </label>
          <output htmlFor={`${id}-len`} className={cn(blockReset, "tabular-nums text-pui-muted-foreground")}>
            {length}
          </output>
        </div>
        <input
          id={`${id}-len`}
          type="range"
          min={minLength}
          max={maxLength}
          step={1}
          value={length}
          onChange={(e) => setLength(Number(e.currentTarget.value))}
          className={cn(focusRing, "w-full cursor-pointer accent-(--pui-primary)")}
        />
      </div>
      <fieldset className={cn(blockReset, "flex flex-wrap items-center gap-2 border-0 p-0")}>
        <legend className={cn(blockReset, "sr-only")}>Character sets</legend>
        {ORDER.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={sets[s]}
            disabled={sets[s] && onlyOne}
            title={sets[s] && onlyOne ? "At least one set stays on" : undefined}
            onClick={() => setSets((prev) => ({ ...prev, [s]: !prev[s] }))}
            className={cn(
              chip,
              sets[s] ? "border-pui-primary bg-pui-primary/10 text-pui-primary-text" : "border-pui-border text-pui-muted-foreground hover:text-pui-foreground",
            )}
          >
            {sets[s] ? <CheckIcon className={cn(blockReset, "size-3.5")} /> : null}
            {SETS[s].label}
          </button>
        ))}
        <label className={cn(blockReset, "ml-auto inline-flex cursor-pointer items-center gap-2 text-xs text-pui-muted-foreground")}>
          <input type="checkbox" checked={noAmbiguous} onChange={(e) => setNoAmbiguous(e.currentTarget.checked)} className={cn(focusRing, "size-4 cursor-pointer accent-(--pui-primary)")} />
          No look-alikes
        </label>
      </fieldset>
      {onUse ? (
        <button
          type="button"
          disabled={!password}
          onClick={() => onUse(password)}
          className={cn(controlReset, focusRing, "inline-flex h-9 cursor-pointer items-center justify-center rounded-pui-md bg-pui-primary px-4 text-sm font-medium text-pui-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50")}
        >
          {useLabel}
        </button>
      ) : null}
    </div>
  );
});
