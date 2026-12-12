"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon, ClockIcon, CopyIcon, PlusIcon, TriangleAlertIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { useMinuteClock } from "../lib/use-minute-clock";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Input } from "./input";

type TimeValue = Date | string | number;

export interface ApiKey {
  id: string;
  name: string;
  /** Public prefix shown before the mask, e.g. "sk_live_". */
  prefix: string;
  /** The last characters of the secret, e.g. "3f9a". The full secret is never needed here. */
  last4: string;
  /** Scope ids from `scopes`. */
  scopes?: readonly string[];
  createdAt: TimeValue;
  /** null or missing: never used. */
  lastUsedAt?: TimeValue | null;
  /** null or missing: never expires. */
  expiresAt?: TimeValue | null;
  /** Shown as "by …". */
  createdBy?: string;
}

export interface ApiKeyScope {
  id: string;
  label: string;
  description?: string;
}

export interface ApiKeyCreateInput {
  name: string;
  scopes: string[];
  /** null: never expires. */
  expiresInDays: number | null;
}

export interface ApiKeyCreated {
  key: ApiKey;
  /** The full secret, shown once and dropped when the panel closes. */
  secret: string;
}

export interface ApiKeyManagerProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  keys: readonly ApiKey[];
  /** Scopes to pick when creating, and labels for each key's scopes. */
  scopes?: readonly ApiKeyScope[];
  /** Creates a key and resolves with it and its one-time secret. Shows the Create key button. */
  onCreate?: (input: ApiKeyCreateInput) => Promise<ApiKeyCreated>;
  /** Revokes a key (after the typed confirmation). Shows Revoke per row. */
  onRevoke?: (key: ApiKey) => Promise<unknown>;
  /** Days without use before a key is flagged stale. Default 90. */
  staleAfterDays?: number;
  /** Days before expiry when a key is flagged as expiring. Default 14. */
  expiringWithinDays?: number;
  /** Expiry choices in days (null = never). Default [30, 90, 365, null]. */
  expiryOptions?: readonly (number | null)[];
  /** Default expiry choice. Default 90. */
  defaultExpiry?: number | null;
  /** Reference time for ages and flags. Default: the client clock after hydration. */
  now?: number;
  /** Default "API keys". */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Shown with no keys. */
  emptyText?: React.ReactNode;
  /** Error text for a failed create or revoke. Default: the Error message. */
  errorText?: (error: unknown, action: "create" | "revoke") => string;
}

const DAY = 86_400_000;
const toTime = (t: TimeValue) => (t instanceof Date ? t.getTime() : typeof t === "string" ? Date.parse(t) : t);
const defaultError = (error: unknown) => (error instanceof Error && error.message ? error.message : "Something went wrong");

/** "just now", "5 min ago", "3 h ago", "12 days ago", "4 mo ago". */
function ago(time: number, now: number): string {
  const diff = Math.max(0, now - time);
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} min ago`;
  if (diff < DAY) return `${Math.floor(diff / 3_600_000)} h ago`;
  const days = Math.floor(diff / DAY);
  if (days < 60) return `${days} day${days === 1 ? "" : "s"} ago`;
  return `${Math.floor(days / 30)} mo ago`;
}

const shortDate = (time: number) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(time);
const expiryLabel = (days: number | null) => (days === null ? "Never" : days % 365 === 0 ? `${days / 365}y` : `${days}d`);
const expirySpoken = (days: number | null) => (days === null ? "Never expires" : days % 365 === 0 ? `${days / 365} year${days === 365 ? "" : "s"}` : `${days} days`);

type Health =
  | { kind: "expired" }
  | { kind: "expiring"; days: number }
  | { kind: "stale"; days: number }
  | { kind: "unused"; days: number }
  | { kind: "ok" };

function healthOf(key: ApiKey, now: number, staleAfter: number, expiringWithin: number): Health {
  const expires = key.expiresAt == null ? null : toTime(key.expiresAt);
  if (expires !== null && expires <= now) return { kind: "expired" };
  if (expires !== null && expires - now <= expiringWithin * DAY) return { kind: "expiring", days: Math.max(1, Math.ceil((expires - now) / DAY)) };
  const last = key.lastUsedAt == null ? null : toTime(key.lastUsedAt);
  if (last === null) {
    const age = Math.floor((now - toTime(key.createdAt)) / DAY);
    return age >= staleAfter ? { kind: "unused", days: age } : { kind: "ok" };
  }
  const idle = Math.floor((now - last) / DAY);
  return idle >= staleAfter ? { kind: "stale", days: idle } : { kind: "ok" };
}

function KeyGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={cn(blockReset, "block shrink-0", className)}>
      <circle cx="7.5" cy="15.5" r="4.5" />
      <path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2" />
    </svg>
  );
}

function EyeGlyph({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={cn(blockReset, "block shrink-0", className)}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {open ? null : <path d="M3 3l18 18" />}
    </svg>
  );
}

const MASK = "•".repeat(16);

/** Masked token: the public prefix, dots, the last characters. Never contains the secret. */
function Token({ prefix, last4, className }: { prefix: string; last4: string; className?: string }) {
  return (
    <span className={cn(blockReset, "inline-flex min-w-0 items-baseline font-mono text-xs", className)}>
      <span className={cn(blockReset, "text-pui-muted-foreground")}>{prefix}</span>
      <span aria-hidden="true" className={cn(blockReset, "truncate tracking-[-0.12em] text-pui-muted-foreground/70")}>
        {MASK.slice(0, 10)}
      </span>
      <span className={cn(blockReset, "sr-only")}>ending in</span>
      <span className={cn(blockReset, "ms-0.5 text-pui-foreground")}>{last4}</span>
    </span>
  );
}

function HealthBadge({ health }: { health: Health }) {
  if (health.kind === "ok") return null;
  const text =
    health.kind === "expired"
      ? "Expired"
      : health.kind === "expiring"
        ? `Expires in ${health.days}d`
        : health.kind === "stale"
          ? `Idle ${health.days}d`
          : `Never used · ${health.days}d`;
  const tone = health.kind === "expired" ? "bg-pui-danger/10 text-pui-danger-text" : "bg-pui-warning/14 text-pui-warning-text";
  const hint =
    health.kind === "expired"
      ? "This key no longer works."
      : health.kind === "expiring"
        ? "Rotate it before it stops working."
        : "Unused keys are a risk: revoke it if nothing needs it.";
  return (
    <span title={hint} className={cn(blockReset, "inline-flex h-5 shrink-0 items-center gap-1 rounded-pui-full px-1.5 text-[0.6875rem] font-semibold", tone)}>
      {health.kind === "expired" || health.kind === "expiring" ? <ClockIcon className="size-3" /> : <TriangleAlertIcon className="size-3" />}
      {text}
      <span className={cn(blockReset, "sr-only")}>. {hint}</span>
    </span>
  );
}

const chip = cn(blockReset, "inline-flex h-5 items-center rounded-pui-sm border border-pui-border bg-pui-muted/50 px-1.5 font-mono text-[0.6875rem] text-pui-muted-foreground");

function useCopy() {
  const [state, setState] = React.useState<"idle" | "copied" | "error">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const copy = (text: string, onCopied?: () => void) => {
    clearTimeout(timer.current);
    const done = (next: "copied" | "error") => {
      setState(next);
      if (next === "copied") onCopied?.();
      timer.current = setTimeout(() => setState("idle"), 2000);
    };
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      done("error");
      return;
    }
    navigator.clipboard.writeText(text).then(
      () => done("copied"),
      () => done("error"),
    );
  };
  return [state, copy] as const;
}

/** The one-time secret: masked, hold to reveal, copy, and an "I've saved it" gate before Done. */
function SecretPanel({ created, onDone, reduced }: { created: ApiKeyCreated; onDone: () => void; reduced: boolean }) {
  const [revealed, setRevealed] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [copyState, copy] = useCopy();
  const [copiedOnce, setCopiedOnce] = React.useState(false);
  const titleId = React.useId();
  const doneRef = React.useRef<HTMLButtonElement | null>(null);
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const { secret, key } = created;

  React.useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);
  // Leaving the page before the secret is stored loses it for good.
  React.useEffect(() => {
    if (saved) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saved]);

  const visibleTail = secret.slice(-4);
  const visiblePrefix = key.prefix && secret.startsWith(key.prefix) ? key.prefix : "";
  const hide = () => setRevealed(false);

  return (
    <motion.div
      ref={panelRef}
      tabIndex={-1}
      role="region"
      aria-labelledby={titleId}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98, transition: { duration: durations.fast, ease: easings.inQuint } }}
      transition={reduced ? { duration: durations.fast } : springs.smooth}
      className={cn(blockReset, "flex flex-col gap-3 rounded-pui-lg border border-pui-success/35 bg-pui-success/6 p-3.5 outline-hidden")}
    >
      <div className={cn(blockReset, "flex items-start gap-2.5")}>
        <span className={cn(blockReset, "grid size-7 shrink-0 place-items-center rounded-pui-full bg-pui-success/15 text-pui-success-text")}>
          <KeyGlyph className="size-3.5" />
        </span>
        <div className={cn(blockReset, "flex min-w-0 flex-col gap-0.5")}>
          <h4 id={titleId} className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>
            “{key.name}” is ready. Copy it now.
          </h4>
          <p className={cn(blockReset, "text-xs text-pui-muted-foreground")}>For your security we only show this secret once. Store it in your secrets manager or .env file.</p>
        </div>
      </div>
      <div className={cn(blockReset, "flex items-center gap-1.5 rounded-pui-md border border-pui-border bg-pui-background p-1 ps-3")}>
        <code
          aria-label={revealed ? "Secret" : "Secret, hidden"}
          className={cn(blockReset, "min-w-0 flex-1 overflow-x-auto font-mono text-xs whitespace-nowrap text-pui-foreground [scrollbar-width:none] select-all")}
        >
          {revealed ? (
            secret
          ) : (
            <>
              <span className={cn(blockReset, "text-pui-muted-foreground")}>{visiblePrefix}</span>
              <span aria-hidden="true" className={cn(blockReset, "tracking-[-0.12em] text-pui-muted-foreground/70")}>
                {MASK.repeat(2)}
              </span>
              {visibleTail}
            </>
          )}
        </code>
        <button
          type="button"
          aria-label="Hold to reveal the secret"
          aria-pressed={revealed}
          title="Hold to reveal"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            setRevealed(true);
          }}
          onPointerUp={hide}
          onPointerCancel={hide}
          onLostPointerCapture={hide}
          onBlur={hide}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              setRevealed(true);
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") hide();
          }}
          onContextMenu={(e) => e.preventDefault()}
          className={cn(
            controlReset,
            focusRing,
            "inline-flex h-7 shrink-0 cursor-pointer touch-none items-center gap-1 rounded-pui-md px-2 text-xs font-medium text-pui-muted-foreground transition-colors select-none hover:bg-pui-muted hover:text-pui-foreground aria-pressed:bg-pui-muted aria-pressed:text-pui-foreground",
          )}
        >
          <EyeGlyph open={revealed} className="size-3.5" />
          <span className={cn(blockReset, "hidden sm:inline")}>Hold</span>
        </button>
        <Button
          size="sm"
          variant={copiedOnce ? "soft" : "solid"}
          tone={copyState === "error" ? "danger" : copiedOnce ? "success" : "primary"}
          onClick={() => copy(secret, () => setCopiedOnce(true))}
          leadingIcon={
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={copyState === "copied" ? "check" : "copy"}
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                transition={reduced ? { duration: durations.fast } : springs.bouncy}
                className={cn(blockReset, "inline-flex")}
              >
                {copyState === "copied" ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
              </motion.span>
            </AnimatePresence>
          }
        >
          {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy"}
        </Button>
      </div>
      {copyState === "error" ? (
        <p role="alert" className={cn(blockReset, "text-xs text-pui-danger-text")}>
          The clipboard isn't available. Hold the eye to reveal the secret, then select and copy it.
        </p>
      ) : null}
      <div className={cn(blockReset, "flex flex-wrap items-center gap-x-3 gap-y-2")}>
        <label className={cn(blockReset, "inline-flex cursor-pointer items-center gap-2 text-xs text-pui-foreground")}>
          <Checkbox
            size="sm"
            checked={saved}
            onCheckedChange={(checked) => {
              setSaved(checked);
              if (checked) requestAnimationFrame(() => doneRef.current?.focus());
            }}
          />
          I've stored this secret somewhere safe
        </label>
        <Button ref={doneRef} size="sm" variant="outline" tone="neutral" disabled={!saved} onClick={onDone} className="ms-auto">
          Done
        </Button>
      </div>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {copyState === "copied" ? "Secret copied to the clipboard." : revealed ? "Secret revealed. Release to hide." : ""}
      </span>
    </motion.div>
  );
}

interface CreateFormProps {
  scopes: readonly ApiKeyScope[];
  existing: readonly ApiKey[];
  expiryOptions: readonly (number | null)[];
  defaultExpiry: number | null;
  onCreate: (input: ApiKeyCreateInput) => Promise<ApiKeyCreated>;
  onCreated: (created: ApiKeyCreated) => void;
  onCancel: () => void;
  errorText: (error: unknown) => string;
  reduced: boolean;
}

function CreateForm({ scopes, existing, expiryOptions, defaultExpiry, onCreate, onCreated, onCancel, errorText, reduced }: CreateFormProps) {
  const id = React.useId();
  const [name, setName] = React.useState("");
  const [picked, setPicked] = React.useState<string[]>(() => (scopes[0] ? [scopes[0].id] : []));
  const [expiry, setExpiry] = React.useState<number | null>(defaultExpiry);
  const [touched, setTouched] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const nameRef = React.useRef<HTMLInputElement | null>(null);
  React.useEffect(() => nameRef.current?.focus({ preventScroll: true }), []);

  const trimmed = name.trim();
  const duplicate = existing.some((k) => k.name.trim().toLowerCase() === trimmed.toLowerCase());
  const nameError = !trimmed ? "Give the key a name, like where it's used." : duplicate ? `A key named “${trimmed}” already exists.` : null;
  const scopeError = scopes.length > 0 && picked.length === 0 ? "Pick at least one scope." : null;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (nameError || scopeError || pending) {
      if (nameError) nameRef.current?.focus();
      return;
    }
    setPending(true);
    setError(null);
    onCreate({ name: trimmed, scopes: picked, expiresInDays: expiry }).then(
      (created) => onCreated(created),
      (err: unknown) => {
        setPending(false);
        setError(errorText(err));
      },
    );
  };

  return (
    <motion.form
      onSubmit={submit}
      noValidate
      aria-labelledby={`${id}-title`}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !pending) {
          e.preventDefault();
          onCancel();
        }
      }}
      initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0, transition: { duration: durations.fast, ease: easings.inQuint } }}
      transition={reduced ? { duration: durations.fast } : springs.smooth}
      className={cn(blockReset, "overflow-hidden")}
    >
      <div className={cn(blockReset, "flex flex-col gap-3.5 rounded-pui-lg border border-pui-border bg-pui-muted/35 p-3.5")}>
        <h4 id={`${id}-title`} className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>
          New API key
        </h4>
        <div className={cn(blockReset, "flex flex-col gap-1.5")}>
          <label htmlFor={`${id}-name`} className={cn(blockReset, "text-xs font-medium text-pui-foreground")}>
            Name
          </label>
          <Input
            ref={nameRef}
            id={`${id}-name`}
            size="sm"
            value={name}
            maxLength={60}
            autoComplete="off"
            spellCheck={false}
            placeholder="e.g. Production webhook worker"
            invalid={touched && nameError !== null}
            aria-describedby={touched && nameError ? `${id}-name-error` : undefined}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => trimmed && setTouched(true)}
            className="bg-pui-background"
          />
          <p id={`${id}-name-error`} className={cn(blockReset, "min-h-4 text-xs text-pui-danger-text")}>
            {touched ? nameError : null}
          </p>
        </div>
        {scopes.length > 0 ? (
          <fieldset aria-describedby={touched && scopeError ? `${id}-scope-error` : undefined} className={cn(blockReset, "flex min-w-0 flex-col gap-1.5 border-0 p-0")}>
            <legend className={cn(blockReset, "mb-1.5 p-0 text-xs font-medium text-pui-foreground")}>Scopes</legend>
            <div className={cn(blockReset, "grid gap-1.5 sm:grid-cols-2")}>
              {scopes.map((scope) => {
                const on = picked.includes(scope.id);
                return (
                  <label
                    key={scope.id}
                    className={cn(
                      blockReset,
                      "flex cursor-pointer items-start gap-2 rounded-pui-md border px-2.5 py-2 transition-colors",
                      on ? "border-pui-primary/45 bg-pui-primary/6" : "border-pui-border bg-pui-background hover:border-pui-muted-foreground/40",
                    )}
                  >
                    <Checkbox
                      size="sm"
                      checked={on}
                      onCheckedChange={(checked) => setPicked((list) => (checked ? [...list, scope.id] : list.filter((s) => s !== scope.id)))}
                      className="mt-0.5"
                    />
                    <span className={cn(blockReset, "flex min-w-0 flex-col")}>
                      <span className={cn(blockReset, "font-mono text-xs font-medium text-pui-foreground")}>{scope.label}</span>
                      {scope.description ? <span className={cn(blockReset, "text-[0.6875rem] leading-4 text-pui-muted-foreground")}>{scope.description}</span> : null}
                    </span>
                  </label>
                );
              })}
            </div>
            <p id={`${id}-scope-error`} className={cn(blockReset, "min-h-4 text-xs text-pui-danger-text")}>
              {touched ? scopeError : null}
            </p>
          </fieldset>
        ) : null}
        <div role="radiogroup" aria-label="Expires after" className={cn(blockReset, "flex flex-wrap items-center gap-2")}>
          <span aria-hidden="true" className={cn(blockReset, "text-xs font-medium text-pui-foreground")}>
            Expires after
          </span>
          <span className={cn(blockReset, "inline-flex rounded-pui-md border border-pui-border bg-pui-background p-0.5")}>
            {expiryOptions.map((days) => {
              const on = days === expiry;
              return (
                <button
                  key={String(days)}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={expirySpoken(days)}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setExpiry(days)}
                  onKeyDown={(e) => {
                    const i = expiryOptions.indexOf(expiry);
                    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                    if (!step) return;
                    e.preventDefault();
                    const next = expiryOptions[(i + step + expiryOptions.length) % expiryOptions.length] ?? null;
                    setExpiry(next);
                    const group = e.currentTarget.parentElement;
                    requestAnimationFrame(() => group?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
                  }}
                  className={cn(
                    controlReset,
                    focusRing,
                    "relative h-6 cursor-pointer rounded-[calc(var(--pui-radius-md)-2px)] px-2.5 text-xs font-medium transition-colors",
                    on ? "text-pui-foreground" : "text-pui-muted-foreground hover:text-pui-foreground",
                  )}
                >
                  {on ? (
                    <motion.span
                      layoutId={`${id}-expiry`}
                      transition={reduced ? { duration: 0 } : springs.snappy}
                      className={cn(blockReset, "absolute inset-0 rounded-[inherit] bg-pui-muted shadow-pui-xs")}
                    />
                  ) : null}
                  <span className={cn(blockReset, "relative")}>{expiryLabel(days)}</span>
                </button>
              );
            })}
          </span>
          {expiry === null ? <span className={cn(blockReset, "text-[0.6875rem] text-pui-warning-text")}>Keys that never expire are easy to forget.</span> : null}
        </div>
        {error ? (
          <p role="alert" className={cn(blockReset, "flex items-center gap-1.5 text-xs text-pui-danger-text")}>
            <TriangleAlertIcon className="size-3.5" />
            Couldn't create the key: {error}
          </p>
        ) : null}
        <div className={cn(blockReset, "flex justify-end gap-2")}>
          <Button type="button" size="sm" variant="ghost" tone="neutral" disabled={pending} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" size="sm" loading={pending} loadingText="Creating…">
            Create key
          </Button>
        </div>
      </div>
    </motion.form>
  );
}

function RevokeConfirm({ apiKey, onConfirm, onCancel, error, pending }: { apiKey: ApiKey; onConfirm: () => void; onCancel: () => void; error: string | null; pending: boolean }) {
  const id = React.useId();
  const [typed, setTyped] = React.useState("");
  const ref = React.useRef<HTMLInputElement | null>(null);
  React.useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  const match = typed.trim() === apiKey.name.trim();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (match && !pending) onConfirm();
      }}
      className={cn(blockReset, "flex flex-col gap-2 rounded-pui-md border border-pui-danger/30 bg-pui-danger/5 p-2.5")}
    >
      <label htmlFor={`${id}-confirm`} className={cn(blockReset, "text-xs text-pui-foreground")}>
        Apps using this key stop working at once. Type <b className={cn(blockReset, "font-semibold select-all")}>{apiKey.name}</b> to confirm.
      </label>
      <div className={cn(blockReset, "flex flex-wrap items-center gap-2")}>
        <Input
          ref={ref}
          id={`${id}-confirm`}
          size="sm"
          value={typed}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !pending) {
              e.preventDefault();
              e.stopPropagation();
              onCancel();
            }
          }}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-w-40 flex-1 bg-pui-background"
        />
        <Button type="button" size="sm" variant="ghost" tone="neutral" disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" tone="danger" disabled={!match} loading={pending} loadingText="Revoking…">
          Revoke key
        </Button>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className={cn(blockReset, "text-xs text-pui-danger-text")}>
          Couldn't revoke: {error}
        </p>
      ) : null}
    </form>
  );
}

/**
 * API key settings that keep secrets safe and keys tidy. Rows show only the prefix and last
 * characters, scopes, when each key was created and last used, and flag keys that are expired,
 * about to expire or idle. Creating a key asks for a name (no duplicates), scopes and an expiry,
 * then shows the secret once: masked until you hold to reveal, with Copy and an "I've stored it"
 * gate before Done (leaving the page first asks to confirm). Revoking needs the key's name typed
 * back. The ref goes to the root section.
 */
export const ApiKeyManager = React.forwardRef<HTMLElement, ApiKeyManagerProps>(function ApiKeyManager(
  {
    keys,
    scopes = [],
    onCreate,
    onRevoke,
    staleAfterDays = 90,
    expiringWithinDays = 14,
    expiryOptions = [30, 90, 365, null],
    defaultExpiry = 90,
    now: nowProp,
    title = "API keys",
    description = "Keys let your code call the API as this workspace. Treat them like passwords.",
    emptyText = "No API keys yet. Create one to connect a server, script or integration.",
    errorText = defaultError,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const clock = useMinuteClock();
  const now = nowProp ?? clock;
  const id = React.useId();
  const [creating, setCreating] = React.useState(false);
  const [created, setCreated] = React.useState<ApiKeyCreated | null>(null);
  const [confirming, setConfirming] = React.useState<string | null>(null);
  const [revoking, setRevoking] = React.useState<string | null>(null);
  const [revokeError, setRevokeError] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const createButton = React.useRef<HTMLButtonElement | null>(null);
  const scopeLabel = new Map(scopes.map((s) => [s.id, s.label]));

  const flagged = now === null ? 0 : keys.filter((k) => healthOf(k, now, staleAfterDays, expiringWithinDays).kind !== "ok").length;

  const revoke = (key: ApiKey) => {
    if (!onRevoke) return;
    setRevoking(key.id);
    setRevokeError(null);
    onRevoke(key).then(
      () => {
        setRevoking(null);
        setConfirming(null);
        setAnnouncement(`Revoked “${key.name}”.`);
        createButton.current?.focus({ preventScroll: true });
      },
      (error: unknown) => {
        setRevoking(null);
        setRevokeError(errorText(error, "revoke"));
      },
    );
  };

  return (
    <section
      ref={ref}
      aria-labelledby={`${id}-title`}
      {...props}
      className={cn(blockReset, "flex w-full min-w-0 flex-col overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-sm", className)}
    >
      <header className={cn(blockReset, "flex flex-wrap items-start gap-3 border-b border-pui-border px-4 py-3.5")}>
        <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col gap-0.5")}>
          <h3 id={`${id}-title`} className={cn(blockReset, "flex items-center gap-2 text-sm font-semibold text-pui-foreground")}>
            {title}
            <span className={cn(blockReset, "rounded-pui-full bg-pui-muted px-1.5 text-xs leading-5 font-medium text-pui-muted-foreground tabular-nums")}>{keys.length}</span>
            {flagged > 0 ? (
              <span className={cn(blockReset, "inline-flex items-center gap-1 text-xs font-medium text-pui-warning-text")}>
                <TriangleAlertIcon className="size-3" />
                {flagged} need{flagged === 1 ? "s" : ""} attention
              </span>
            ) : null}
          </h3>
          {description ? <p className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{description}</p> : null}
        </div>
        {onCreate ? (
          <Button
            ref={createButton}
            size="sm"
            disabled={creating || created !== null}
            aria-expanded={creating}
            onClick={() => setCreating(true)}
            leadingIcon={<PlusIcon className="size-3.5" />}
          >
            Create key
          </Button>
        ) : null}
      </header>
      <AnimatePresence initial={false}>
        {creating && onCreate ? (
          <div key="create" className={cn(blockReset, "px-3 pt-3")}>
            <CreateForm
              scopes={scopes}
              existing={keys}
              expiryOptions={expiryOptions}
              defaultExpiry={defaultExpiry}
              onCreate={onCreate}
              onCreated={(result) => {
                setCreating(false);
                setCreated(result);
                setAnnouncement(`Created “${result.key.name}”. Copy the secret now: it's shown once.`);
              }}
              onCancel={() => {
                setCreating(false);
                createButton.current?.focus({ preventScroll: true });
              }}
              errorText={(error) => errorText(error, "create")}
              reduced={reduced}
            />
          </div>
        ) : null}
        {created ? (
          <div key="secret" className={cn(blockReset, "px-3 pt-3")}>
            <SecretPanel
              created={created}
              reduced={reduced}
              onDone={() => {
                setCreated(null);
                setAnnouncement("Secret hidden.");
                createButton.current?.focus({ preventScroll: true });
              }}
            />
          </div>
        ) : null}
      </AnimatePresence>
      <ul aria-label={typeof title === "string" ? title : "API keys"} className={cn(listReset, "flex flex-col p-1.5")}>
        <AnimatePresence initial={false}>
          {keys.map((key) => {
            const health = now === null ? ({ kind: "ok" } as Health) : healthOf(key, now, staleAfterDays, expiringWithinDays);
            const isNew = created?.key.id === key.id;
            const isConfirming = confirming === key.id;
            const last = key.lastUsedAt == null ? null : toTime(key.lastUsedAt);
            const created_ = toTime(key.createdAt);
            const shownScopes = (key.scopes ?? []).slice(0, 3);
            const extra = (key.scopes?.length ?? 0) - shownScopes.length;
            return (
              <motion.li
                key={key.id}
                layout={reduced ? false : "position"}
                initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={{ opacity: revoking === key.id ? 0.6 : 1, height: "auto" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0, transition: { duration: durations.base, ease: easings.inQuint } }}
                transition={reduced ? { duration: durations.fast } : springs.smooth}
                data-health={health.kind}
                aria-busy={revoking === key.id || undefined}
                className={cn(blockReset, "overflow-hidden")}
              >
                <div
                  className={cn(
                    blockReset,
                    "my-0.5 flex flex-col gap-2 rounded-pui-lg px-2.5 py-2.5 transition-colors",
                    isNew ? "bg-pui-success/6" : isConfirming ? "bg-pui-muted/50" : "hover:bg-pui-muted/45",
                  )}
                >
                  <div className={cn(blockReset, "flex flex-wrap items-center gap-x-3 gap-y-1.5")}>
                    <span
                      className={cn(
                        blockReset,
                        "grid size-8 shrink-0 place-items-center rounded-pui-md border",
                        health.kind === "expired" ? "border-pui-danger/30 bg-pui-danger/8 text-pui-danger-text" : health.kind !== "ok" ? "border-pui-warning/35 bg-pui-warning/10 text-pui-warning-text" : "border-pui-border bg-pui-muted/60 text-pui-muted-foreground",
                      )}
                    >
                      <KeyGlyph className="size-4" />
                    </span>
                    <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col gap-0.5")}>
                      <span className={cn(blockReset, "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1")}>
                        <span className={cn(blockReset, "truncate text-sm font-medium text-pui-foreground")}>{key.name}</span>
                        {isNew ? <span className={cn(blockReset, "rounded-pui-full bg-pui-success/15 px-1.5 text-[0.6875rem] leading-5 font-semibold text-pui-success-text")}>New</span> : null}
                        <HealthBadge health={health} />
                      </span>
                      <Token prefix={key.prefix} last4={key.last4} />
                    </div>
                    {shownScopes.length > 0 ? (
                      <span className={cn(blockReset, "hidden flex-wrap justify-end gap-1 sm:flex")} aria-label={`Scopes: ${(key.scopes ?? []).map((s) => scopeLabel.get(s) ?? s).join(", ")}`}>
                        {shownScopes.map((s) => (
                          <span key={s} aria-hidden="true" className={chip}>
                            {scopeLabel.get(s) ?? s}
                          </span>
                        ))}
                        {extra > 0 ? (
                          <span aria-hidden="true" className={chip}>
                            +{extra}
                          </span>
                        ) : null}
                      </span>
                    ) : null}
                    {onRevoke ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        tone="danger"
                        disabled={isConfirming || revoking !== null}
                        aria-label={`Revoke ${key.name}`}
                        onClick={() => {
                          setConfirming(key.id);
                          setRevokeError(null);
                        }}
                      >
                        Revoke
                      </Button>
                    ) : null}
                  </div>
                  <div className={cn(blockReset, "flex flex-wrap items-center gap-x-3 gap-y-1 ps-11 text-xs text-pui-muted-foreground")}>
                    <span>
                      Created {Number.isFinite(created_) ? shortDate(created_) : "—"}
                      {key.createdBy ? ` by ${key.createdBy}` : ""}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={cn(blockReset, health.kind === "stale" || health.kind === "unused" ? "text-pui-warning-text" : "")}>
                      {last === null ? "Never used" : now === null ? "Last used —" : `Last used ${ago(last, now)}`}
                    </span>
                    {key.expiresAt != null ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className={cn(blockReset, health.kind === "expired" ? "text-pui-danger-text" : health.kind === "expiring" ? "text-pui-warning-text" : "")}>
                          {health.kind === "expired" ? "Expired" : "Expires"} {shortDate(toTime(key.expiresAt))}
                        </span>
                      </>
                    ) : null}
                  </div>
                  <AnimatePresence initial={false}>
                    {isConfirming && onRevoke ? (
                      <motion.div
                        key="confirm"
                        initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={reduced ? { duration: durations.fast } : springs.smooth}
                        className={cn(blockReset, "overflow-hidden ps-11")}
                      >
                        <RevokeConfirm
                          apiKey={key}
                          pending={revoking === key.id}
                          error={revokeError}
                          onConfirm={() => revoke(key)}
                          onCancel={() => {
                            setConfirming(null);
                            setRevokeError(null);
                          }}
                        />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
        {keys.length === 0 ? (
          <li className={cn(blockReset, "flex flex-col items-center gap-2 px-4 py-8 text-center text-sm text-pui-muted-foreground")}>
            <KeyGlyph className="size-5" />
            {emptyText}
          </li>
        ) : null}
      </ul>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {announcement}
      </span>
    </section>
  );
});
