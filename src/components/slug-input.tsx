"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon, LinkIcon, XIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type SlugStatus = "idle" | "checking" | "available" | "taken" | "empty";

export interface SlugInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** The title the slug follows while it is linked. */
  source?: string;
  /** Controlled slug, used once the slug is edited by hand. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (slug: string) => void;
  /** Shown before the slug, e.g. "acme.com/blog/". */
  prefix?: string;
  /** Resolves true when the slug is free. Omit to skip the availability check. */
  check?: (slug: string) => boolean | Promise<boolean>;
  /** Milliseconds to wait after typing before checking. Default 350. */
  debounce?: number;
  /** Default 60. */
  maxLength?: number;
  /** Visible label. Default "URL". */
  label?: string;
  name?: string;
  disabled?: boolean;
}

/** Turns any title into a URL slug: lowercase ASCII, digits and single hyphens. */
export function slugify(text: string, maxLength = 60): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

/** Live cleanup while typing: like slugify, but keeps a trailing hyphen so words can be typed. */
function cleanTyping(text: string, maxLength: number): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/g, "")
    .slice(0, maxLength);
}

const messages: Record<SlugStatus, string> = {
  idle: "",
  checking: "Checking availability…",
  available: "Available",
  taken: "Already in use",
  empty: "Add a slug so the page has an address",
};

/**
 * A URL slug field that follows the title until you edit it, cleans what you type into a valid
 * slug, checks availability as you go and offers a free alternative when the slug is taken.
 */
export const SlugInput = React.forwardRef<HTMLDivElement, SlugInputProps>(function SlugInput(
  {
    source = "",
    value: valueProp,
    defaultValue,
    onValueChange,
    prefix,
    check,
    debounce = 350,
    maxLength = 60,
    label = "URL",
    name,
    disabled,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const derived = slugify(source, maxLength);
  const startValue = valueProp ?? defaultValue;
  const [linked, setLinked] = React.useState(startValue === undefined || startValue === derived);
  const [manual, setManual] = React.useState(startValue ?? derived);
  const slug = linked ? derived : (valueProp ?? manual);
  const [status, setStatus] = React.useState<SlugStatus>("idle");
  const [suggestion, setSuggestion] = React.useState<string | null>(null);
  const notified = React.useRef(slug);
  const checkRef = useLatestRef(check);
  const onChangeRef = useLatestRef(onValueChange);

  React.useEffect(() => {
    if (notified.current === slug) return;
    notified.current = slug;
    onChangeRef.current?.(slug);
  }, [slug, onChangeRef]);

  const final = slug.replace(/-+$/g, "");
  React.useEffect(() => {
    setSuggestion(null);
    if (!final) {
      setStatus(linked && !source ? "idle" : "empty");
      return;
    }
    const run = checkRef.current;
    if (!run) {
      setStatus("idle");
      return;
    }
    let live = true;
    setStatus("checking");
    const probe = async () => {
      const free = await run(final);
      if (!live) return;
      setStatus(free ? "available" : "taken");
      if (free) return;
      for (let n = 2; n <= 9 && live; n++) {
        const candidate = `${final.slice(0, maxLength - 2)}-${n}`;
        if (await run(candidate)) {
          if (live) setSuggestion(candidate);
          return;
        }
      }
    };
    const timer = setTimeout(() => void probe(), debounce);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [final, linked, source, debounce, maxLength, checkRef]);

  const setSlug = (next: string) => {
    setLinked(false);
    setManual(next);
  };

  const inputId = `${id}-input`;
  const statusId = `${id}-status`;
  const message = messages[status];
  const invalid = status === "taken" || status === "empty";
  const pop = reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out };

  return (
    <div
      ref={ref}
      {...props}
      data-linked={linked ? "" : undefined}
      data-status={status}
      className={cn(blockReset, "flex w-full flex-col gap-1.5 text-sm text-pui-foreground", className)}
    >
      <div className={cn(blockReset, "flex items-center justify-between gap-2")}>
        <label htmlFor={inputId} className={cn(blockReset, "font-medium")}>
          {label}
        </label>
        {source ? (
          <button
            type="button"
            aria-pressed={linked}
            disabled={disabled}
            onClick={() => {
              if (linked) {
                setManual(derived);
                setLinked(false);
              } else setLinked(true);
            }}
            className={cn(
              controlReset,
              focusRing,
              "inline-flex cursor-pointer items-center gap-1 rounded-pui-sm px-1.5 py-0.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              linked ? "text-pui-primary-text" : "text-pui-muted-foreground hover:text-pui-foreground",
            )}
          >
            <LinkIcon aria-hidden="true" className="size-3.5" />
            {linked ? "Synced with title" : "Sync with title"}
          </button>
        ) : null}
      </div>
      <div
        className={cn(
          blockReset,
          "flex h-10 w-full items-stretch overflow-hidden rounded-pui-md border bg-pui-surface shadow-pui-sm transition-[border-color,box-shadow] duration-(--pui-duration-base) focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]",
          invalid ? "border-pui-danger" : "border-pui-input focus-within:border-pui-ring",
          disabled && "opacity-50",
        )}
      >
        {prefix ? (
          <span
            aria-hidden="true"
            title={prefix}
            className={cn(blockReset, "flex max-w-[45%] items-center truncate border-r border-pui-border bg-pui-muted px-3 text-pui-muted-foreground")}
          >
            {prefix}
          </span>
        ) : null}
        <input
          id={inputId}
          name={name}
          value={slug}
          disabled={disabled}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="none"
          maxLength={maxLength}
          aria-describedby={statusId}
          aria-invalid={invalid || undefined}
          onChange={(e) => setSlug(cleanTyping(e.target.value, maxLength))}
          onBlur={() => {
            if (!linked && slug !== slug.replace(/-+$/g, "")) setSlug(slug.replace(/-+$/g, ""));
          }}
          className={cn(controlReset, "min-w-0 flex-1 px-3 font-mono text-[13px] outline-hidden placeholder:text-pui-muted-foreground disabled:cursor-not-allowed")}
          placeholder="my-page"
        />
        <span aria-hidden="true" className={cn(blockReset, "grid w-9 shrink-0 place-items-center")}>
          <AnimatePresence initial={false} mode="popLayout">
            {status === "checking" ? (
              <motion.span key="checking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={pop} className={blockReset}>
                <span className={cn(blockReset, "block size-3.5 rounded-full border-2 border-pui-border border-t-pui-primary motion-safe:animate-spin")} />
              </motion.span>
            ) : status === "available" ? (
              <motion.span key="ok" initial={{ scale: reduced ? 1 : 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={pop} className={blockReset}>
                <CheckIcon className="size-4 text-pui-success" />
              </motion.span>
            ) : invalid ? (
              <motion.span key="bad" initial={{ scale: reduced ? 1 : 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={pop} className={blockReset}>
                <XIcon className="size-4 text-pui-danger" />
              </motion.span>
            ) : null}
          </AnimatePresence>
        </span>
      </div>
      <div className={cn(blockReset, "flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 text-xs")}>
        <span
          id={statusId}
          role="status"
          className={cn(blockReset, status === "taken" || status === "empty" ? "text-pui-danger-text" : status === "available" ? "text-pui-success-text" : "text-pui-muted-foreground")}
        >
          {message || (prefix && final ? `${prefix}${final}` : "")}
        </span>
        {suggestion ? (
          <button
            type="button"
            onClick={() => setSlug(suggestion)}
            className={cn(controlReset, focusRing, "cursor-pointer rounded-pui-sm font-medium text-pui-primary-text underline underline-offset-2 hover:no-underline")}
          >
            Use {suggestion}
          </button>
        ) : null}
      </div>
    </div>
  );
});
