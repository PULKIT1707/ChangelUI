"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { fieldClasses, invalidClasses } from "../lib/field-styles";
import { PlusIcon, XIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface KeyValuePair {
  /** Stable row id (use `createPair` for new rows). */
  id: string;
  key: string;
  value: string;
}
export interface KeyValueEditorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  value?: KeyValuePair[];
  defaultValue?: KeyValuePair[];
  onValueChange?: (pairs: KeyValuePair[]) => void;
  /** Keys must match this. Default: letters, digits and underscores, not starting with a digit. */
  keyPattern?: RegExp;
  /** Message shown under a key that fails `keyPattern`. */
  keyPatternMessage?: string;
  /** Values of these keys are masked until revealed. Default: names containing SECRET, TOKEN, PASSWORD or ending in KEY. */
  isSecret?: (key: string) => boolean;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  addLabel?: string;
  /** Upper bound on rows. Default Infinity. */
  maxRows?: number;
  disabled?: boolean;
}
let pairSeq = 0;
/** A new row with a unique id. */
export function createPair(key = "", value = ""): KeyValuePair {
  pairSeq += 1;
  return { id: `kv-${pairSeq}`, key, value };
}
/** Parses .env style text: KEY=value lines, optional `export`, quotes stripped, # comments skipped. */
export function parseEnv(text: string): Array<{ key: string; value: string }> {
  const out: Array<{ key: string; value: string }> = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const body = line.replace(/^export\s+/, "");
    const eq = body.indexOf("=");
    if (eq <= 0) continue;
    const key = body.slice(0, eq).trim();
    let value = body.slice(eq + 1).trim();
    const quoted = /^(['"`])(.*)\1$/.exec(value);
    if (quoted) value = quoted[2] ?? "";
    else value = value.replace(/\s+#.*$/, "");
    out.push({ key, value });
  }
  return out;
}
const defaultSecret = (key: string) => /secret|token|password|passwd|(^|_)key$/i.test(key);
const defaultPattern = /^[A-Za-z_][A-Za-z0-9_]*$/;
function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(blockReset, "block size-4 shrink-0")}
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off ? <path d="M3 3l18 18" /> : null}
    </svg>
  );
}
/** Env var / header editor: paste a whole .env into rows, inline duplicate and format checks, masked secrets. */
export const KeyValueEditor = React.forwardRef<HTMLDivElement, KeyValueEditorProps>(function KeyValueEditor(
  {
    value,
    defaultValue,
    onValueChange,
    keyPattern = defaultPattern,
    keyPatternMessage = "Use letters, digits and _ (not starting with a digit)",
    isSecret = defaultSecret,
    keyPlaceholder = "KEY",
    valuePlaceholder = "value",
    addLabel = "Add variable",
    maxRows = Infinity,
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const uid = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [pairs, setPairs] = useControllableState<KeyValuePair[]>({
    value,
    defaultValue: defaultValue ?? [],
    onChange: onValueChange,
    name: "value",
  });
  const [revealed, setRevealed] = React.useState<ReadonlySet<string>>(() => new Set());
  const pendingFocus = React.useRef<string | null>(null);
  React.useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    rootRef.current?.querySelector<HTMLElement>(`[data-focus="${target}"]`)?.focus();
  });
  const counts = new Map<string, number>();
  for (const p of pairs) if (p.key) counts.set(p.key, (counts.get(p.key) ?? 0) + 1);
  const errorOf = (p: KeyValuePair): string | null => {
    if (!p.key) return p.value ? "Key required" : null;
    if (!keyPattern.test(p.key)) return keyPatternMessage;
    if ((counts.get(p.key) ?? 0) > 1) return "Duplicate key";
    return null;
  };
  const issues = pairs.filter((p) => errorOf(p)).length;
  const filled = pairs.filter((p) => p.key).length;
  const update = (id: string, patch: Partial<KeyValuePair>) =>
    setPairs((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const add = () => {
    if (pairs.length >= maxRows) return;
    const row = createPair();
    pendingFocus.current = `key-${row.id}`;
    setPairs((prev) => [...prev, row]);
  };
  const remove = (id: string) => {
    const at = pairs.findIndex((p) => p.id === id);
    const next = pairs[at + 1] ?? pairs[at - 1];
    pendingFocus.current = next ? `key-${next.id}` : "add";
    setPairs((prev) => prev.filter((p) => p.id !== id));
  };
  const onKeyPaste = (event: React.ClipboardEvent<HTMLInputElement>, id: string) => {
    const text = event.clipboardData.getData("text");
    if (!text.includes("=") && !text.includes("\n")) return;
    const parsed = parseEnv(text);
    if (!parsed.length) return;
    event.preventDefault();
    const at = pairs.findIndex((p) => p.id === id);
    const room = Math.max(1, maxRows - pairs.length + 1);
    const rows = parsed.slice(0, room).map((p, i) => (i === 0 ? { id, ...p } : createPair(p.key, p.value)));
    const last = rows[rows.length - 1];
    if (last) pendingFocus.current = `value-${last.id}`;
    setPairs([...pairs.slice(0, at), ...rows, ...pairs.slice(at + 1)]);
  };
  const onValueKey = (event: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key === "Enter" && index === pairs.length - 1) {
      event.preventDefault();
      add();
    }
  };
  return (
    <div ref={mergeRefs(ref, rootRef)} {...props} className={cn(blockReset, "flex w-full flex-col gap-2", className)}>
      <div
        aria-hidden="true"
        className={cn(
          blockReset,
          "grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_4.5rem] gap-2 px-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-pui-muted-foreground",
        )}
      >
        <span className={cn(blockReset)}>Key</span>
        <span className={cn(blockReset)}>Value</span>
      </div>
      <ul className={cn(blockReset, "m-0 flex list-none flex-col gap-2 p-0")}>
        <AnimatePresence initial={false}>
          {pairs.map((p, i) => {
            const error = errorOf(p);
            const secret = isSecret(p.key);
            const shown = !secret || revealed.has(p.id);
            const errorId = `${uid}-err-${p.id}`;
            return (
              <motion.li
                key={p.id}
                layout={reduced ? false : "position"}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: 12 }}
                transition={{ duration: durations.base, ease: easings.out }}
                className={cn(blockReset, "flex flex-col gap-1")}
              >
                <div className={cn(blockReset, "grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_4.5rem] items-center gap-2")}>
                  <input
                    data-focus={`key-${p.id}`}
                    value={p.key}
                    disabled={disabled}
                    spellCheck={false}
                    autoComplete="off"
                    placeholder={keyPlaceholder}
                    aria-label={`Key ${i + 1}`}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    onChange={(e) => update(p.id, { key: e.target.value })}
                    onPaste={(e) => onKeyPaste(e, p.id)}
                    className={cn(controlReset, fieldClasses, "h-9 px-2.5 font-mono text-xs", error && invalidClasses)}
                  />
                  <input
                    data-focus={`value-${p.id}`}
                    value={p.value}
                    type={shown ? "text" : "password"}
                    disabled={disabled}
                    spellCheck={false}
                    autoComplete="off"
                    placeholder={valuePlaceholder}
                    aria-label={`Value ${i + 1}${p.key ? ` (${p.key})` : ""}`}
                    onChange={(e) => update(p.id, { value: e.target.value })}
                    onKeyDown={(e) => onValueKey(e, i)}
                    className={cn(controlReset, fieldClasses, "h-9 px-2.5 font-mono text-xs")}
                  />
                  <span className={cn(blockReset, "flex items-center justify-end gap-1")}>
                    {secret ? (
                      <button
                        type="button"
                        disabled={disabled}
                        aria-pressed={shown}
                        aria-label={`${shown ? "Hide" : "Show"} value of ${p.key}`}
                        onClick={() =>
                          setRevealed((prev) => {
                            const next = new Set(prev);
                            if (next.has(p.id)) next.delete(p.id);
                            else next.add(p.id);
                            return next;
                          })
                        }
                        className={cn(
                          controlReset,
                          "flex size-8 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground",
                          focusRing,
                        )}
                      >
                        <EyeIcon off={shown} />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={disabled}
                      aria-label={`Remove ${p.key || `row ${i + 1}`}`}
                      onClick={() => remove(p.id)}
                      className={cn(
                        controlReset,
                        "flex size-8 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground hover:bg-pui-danger/10 hover:text-pui-danger-text",
                        focusRing,
                      )}
                    >
                      <XIcon className="size-4" />
                    </button>
                  </span>
                </div>
                <AnimatePresence initial={false}>
                  {error ? (
                    <motion.p
                      key="err"
                      id={errorId}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: durations.fast, ease: easings.out }}
                      className={cn(blockReset, "overflow-hidden px-0.5 text-xs text-pui-danger-text")}
                    >
                      {error}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      <div className={cn(blockReset, "flex items-center justify-between gap-3")}>
        <button
          type="button"
          data-focus="add"
          disabled={disabled || pairs.length >= maxRows}
          onClick={add}
          className={cn(
            controlReset,
            "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-md px-2 text-sm font-medium text-pui-primary-text hover:bg-pui-primary/10 disabled:cursor-not-allowed disabled:opacity-50",
            focusRing,
          )}
        >
          <PlusIcon className="size-4" />
          {addLabel}
        </button>
        <span role="status" className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
          {filled} {filled === 1 ? "variable" : "variables"}
          {issues ? <span className={cn(blockReset, "text-pui-danger-text")}> · {issues} to fix</span> : null}
        </span>
      </div>
    </div>
  );
});
