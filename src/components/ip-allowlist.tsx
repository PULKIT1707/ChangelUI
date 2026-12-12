"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { GlobeIcon, PlusIcon, ShieldIcon, XIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface IpRule {
  id: string;
  /** IPv4 address or CIDR block, e.g. "203.0.113.0/24". */
  cidr: string;
  /** Optional note, e.g. "Office VPN". */
  note?: string;
}

export interface ParsedCidr {
  /** Normalized block, e.g. "203.0.113.0/24". */
  cidr: string;
  prefix: number;
  first: string;
  last: string;
  count: number;
  /** True when host bits were set and the block was rounded down to its network. */
  corrected: boolean;
}

export interface IpAllowlistProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: IpRule[];
  defaultValue?: IpRule[];
  onValueChange?: (rules: IpRule[]) => void;
  /** The visitor's address; shows an "Add my IP" shortcut. */
  currentIp?: string;
  /** Most rules allowed. */
  max?: number;
  /** Visible label. Default "Allowed IP addresses". */
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}

const toInt = ([a = 0, b = 0, c = 0, d = 0]: number[]) => (((a << 24) | (b << 16) | (c << 8) | d) >>> 0);
const toIp = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
const maskOf = (prefix: number) => (prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0);

/** Parses an IPv4 address or CIDR block. Returns an error message when it isn't one. */
export function parseCidr(text: string): ParsedCidr | { error: string } {
  const input = text.trim();
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/.exec(input);
  if (!match) return { error: "Use an IPv4 address or block, like 203.0.113.7 or 203.0.113.0/24" };
  const parts = match.slice(1, 5).map(Number);
  if (parts.some((p) => p > 255)) return { error: "Each part of the address must be 0–255" };
  const prefix = match[5] === undefined ? 32 : Number(match[5]);
  if (prefix > 32) return { error: "The block size after / must be 0–32" };
  const ip = toInt(parts);
  const mask = maskOf(prefix);
  const network = (ip & mask) >>> 0;
  const lastInt = (network | (~mask >>> 0)) >>> 0;
  return { cidr: `${toIp(network)}/${prefix}`, prefix, first: toIp(network), last: toIp(lastInt), count: 2 ** (32 - prefix), corrected: network !== ip };
}

function contains(outer: ParsedCidr, inner: ParsedCidr): boolean {
  if (outer.prefix > inner.prefix) return false;
  const mask = maskOf(outer.prefix);
  return ((toInt(inner.first.split(".").map(Number)) & mask) >>> 0) === toInt(outer.first.split(".").map(Number));
}

const countFormat = new Intl.NumberFormat("en-US");
const plural = (n: number) => `${countFormat.format(n)} ${n === 1 ? "address" : "addresses"}`;

/**
 * An IP allowlist editor: type an address or CIDR block and see its range and size before you
 * add it. Host bits are corrected, duplicates and blocks already covered by another rule are
 * caught, and an "allow everything" rule is flagged.
 */
export const IpAllowlist = React.forwardRef<HTMLDivElement, IpAllowlistProps>(function IpAllowlist(
  {
    value: valueProp,
    defaultValue = [],
    onValueChange,
    currentIp,
    max,
    label = "Allowed IP addresses",
    placeholder = "203.0.113.0/24",
    disabled,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState(defaultValue);
  const rules = valueProp ?? inner;
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [flash, setFlash] = React.useState<string | null>(null);
  const [announce, setAnnounce] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const seq = React.useRef(0);

  const commit = (next: IpRule[]) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  };
  const parsed = text.trim() ? parseCidr(text) : null;
  const preview = parsed && !("error" in parsed) ? parsed : null;
  const full = max !== undefined && rules.length >= max;

  const add = (raw: string) => {
    const result = parseCidr(raw);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    for (const rule of rules) {
      const existing = parseCidr(rule.cidr);
      if ("error" in existing) continue;
      if (contains(existing, result)) {
        setError(existing.cidr === result.cidr ? `${result.cidr} is already on the list` : `Already covered by ${existing.cidr}`);
        setFlash(rule.id);
        return;
      }
    }
    seq.current += 1;
    commit([...rules, { id: `${id}-r${seq.current}`, cidr: result.cidr }]);
    setText("");
    setError(null);
    setAnnounce(`Added ${result.cidr}, ${plural(result.count)}`);
  };

  const remove = (rule: IpRule) => {
    commit(rules.filter((r) => r.id !== rule.id));
    setAnnounce(`Removed ${rule.cidr}`);
    inputRef.current?.focus();
  };

  React.useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 1200);
    return () => clearTimeout(t);
  }, [flash]);

  const inputId = `${id}-input`;
  const hintId = `${id}-hint`;
  const total = rules.reduce((sum, r) => {
    const p = parseCidr(r.cidr);
    return "error" in p ? sum : sum + p.count;
  }, 0);
  const rowTransition = reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out };

  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full flex-col gap-2 text-sm text-pui-foreground", className)}>
      <div className={cn(blockReset, "flex items-baseline justify-between gap-2")}>
        <label htmlFor={inputId} className={cn(blockReset, "font-medium")}>
          {label}
        </label>
        <span className={cn(blockReset, "text-xs text-pui-muted-foreground tabular-nums")}>
          {rules.length === 0 ? "No rules: nothing can connect" : `${rules.length}${max ? ` of ${max}` : ""} ${rules.length === 1 ? "rule" : "rules"} · ${plural(total)}`}
        </span>
      </div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!disabled && !full) add(text);
        }}
        className={cn(blockReset, "flex gap-2")}
      >
        <input
          ref={inputRef}
          id={inputId}
          value={text}
          disabled={disabled || full}
          placeholder={full ? `Limit of ${max} rules reached` : placeholder}
          inputMode="decimal"
          spellCheck={false}
          autoComplete="off"
          aria-describedby={hintId}
          aria-invalid={error ? true : undefined}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          className={cn(
            controlReset,
            "h-10 min-w-0 flex-1 rounded-pui-md border bg-pui-surface px-3 font-mono text-[13px] shadow-pui-sm outline-hidden transition-[border-color,box-shadow] duration-(--pui-duration-base) placeholder:font-sans placeholder:text-pui-muted-foreground focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)] disabled:cursor-not-allowed disabled:opacity-50",
            error ? "border-pui-danger" : "border-pui-input focus-visible:border-pui-ring",
          )}
        />
        <button
          type="submit"
          disabled={disabled || full || !text.trim()}
          className={cn(
            controlReset,
            focusRing,
            "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-pui-md bg-pui-primary px-3.5 font-medium text-pui-primary-foreground shadow-pui-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          <PlusIcon aria-hidden="true" className="size-4" />
          Add
        </button>
      </form>
      <div id={hintId} className={cn(blockReset, "flex min-h-5 flex-wrap items-center gap-x-3 gap-y-1 text-xs")}>
        {error ? (
          <span className={cn(blockReset, "text-pui-danger-text")}>{error}</span>
        ) : preview ? (
          <span className={cn(blockReset, "text-pui-muted-foreground tabular-nums")}>
            {preview.corrected ? <span className={cn(blockReset, "text-pui-warning-text")}>Saved as {preview.cidr} · </span> : null}
            {preview.count === 1 ? preview.first : `${preview.first} – ${preview.last}`} · {plural(preview.count)}
            {preview.prefix === 0 ? <span className={cn(blockReset, "font-medium text-pui-danger-text")}> · allows every address</span> : null}
          </span>
        ) : (
          <span className={cn(blockReset, "text-pui-muted-foreground")}>Enter adds the rule. A single address is saved as /32.</span>
        )}
        {currentIp && !rules.some((r) => {
          const p = parseCidr(r.cidr);
          const mine = parseCidr(currentIp);
          return !("error" in p) && !("error" in mine) && contains(p, mine);
        }) ? (
          <button
            type="button"
            disabled={disabled || full}
            onClick={() => add(currentIp)}
            className={cn(controlReset, focusRing, "inline-flex cursor-pointer items-center gap-1 rounded-pui-sm font-medium text-pui-primary-text hover:underline disabled:cursor-not-allowed disabled:opacity-50")}
          >
            <PlusIcon aria-hidden="true" className="size-3.5" />
            Add my IP ({currentIp})
          </button>
        ) : null}
      </div>
      <ul aria-label="Current rules" className={cn(listReset, "flex flex-col overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface empty:hidden")}>
        <AnimatePresence initial={false}>
          {rules.map((rule) => {
            const p = parseCidr(rule.cidr);
            const ok = !("error" in p);
            const everything = ok && p.prefix === 0;
            return (
              <motion.li
                key={rule.id}
                layout={reduced ? false : "position"}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={rowTransition}
                data-flash={flash === rule.id ? "" : undefined}
                className={cn(
                  blockReset,
                  "overflow-hidden border-b border-pui-border transition-colors duration-(--pui-duration-slow) last:border-b-0",
                  flash === rule.id && "bg-[color-mix(in_oklab,var(--pui-warning)_16%,transparent)]",
                )}
              >
                <div className={cn(blockReset, "flex items-center gap-3 px-3 py-2.5")}>
                  <span
                    aria-hidden="true"
                    className={cn(
                      blockReset,
                      "grid size-8 shrink-0 place-items-center rounded-pui-md",
                      everything ? "bg-[color-mix(in_oklab,var(--pui-danger)_14%,transparent)] text-pui-danger" : "bg-pui-muted text-pui-muted-foreground",
                    )}
                  >
                    {everything ? <GlobeIcon className="size-4" /> : <ShieldIcon className="size-4" />}
                  </span>
                  <span className={cn(blockReset, "flex min-w-0 flex-1 flex-col")}>
                    <span className={cn(blockReset, "truncate font-mono text-[13px] font-medium")}>{rule.cidr}</span>
                    <span className={cn(blockReset, "truncate text-xs text-pui-muted-foreground tabular-nums")}>
                      {rule.note ? `${rule.note} · ` : ""}
                      {ok ? (p.count === 1 ? "Single address" : `${p.first} – ${p.last} · ${plural(p.count)}`) : "Not a valid block"}
                    </span>
                  </span>
                  {everything ? <span className={cn(blockReset, "rounded-pui-sm bg-pui-danger px-1.5 py-0.5 text-[11px] font-medium text-pui-danger-foreground")}>Any address</span> : null}
                  <button
                    type="button"
                    aria-label={`Remove ${rule.cidr}`}
                    disabled={disabled}
                    onClick={() => remove(rule)}
                    className={cn(
                      controlReset,
                      focusRing,
                      "grid size-8 shrink-0 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground disabled:cursor-not-allowed disabled:opacity-50",
                    )}
                  >
                    <XIcon className="size-4" />
                  </button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {announce}
      </span>
    </div>
  );
});
