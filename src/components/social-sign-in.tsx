"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { TriangleAlertIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface SocialProvider {
  id: string;
  /** Provider name, e.g. "GitHub". */
  label: string;
  icon?: React.ReactNode;
}

export type SocialSignInLayout = "stack" | "grid" | "icons";

export interface SocialSignInProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  providers: SocialProvider[];
  /** Return a promise to show a pending state; a rejection shows an inline error. */
  onSelect?: (id: string) => void | Promise<unknown>;
  /** Provider used last time: moved to the top with a "Last used" badge. */
  lastUsed?: string;
  /** Default "stack". */
  layout?: SocialSignInLayout;
  /** Text before the provider name. Default "Continue with". */
  verb?: string;
  /** Error shown under the buttons (overrides the built-in one). */
  error?: React.ReactNode;
  disabled?: boolean;
}

function Spinner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 animate-spin motion-reduce:animate-none" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Sign-in provider buttons that remember the last one used (moved to the top with a badge), show
 * a spinner on the provider in flight while locking the others against double submits, and turn a
 * failed redirect into an inline, retryable error instead of a silent nothing.
 */
export const SocialSignIn = React.forwardRef<HTMLDivElement, SocialSignInProps>(function SocialSignIn(
  { providers, onSelect, lastUsed, layout = "stack", verb = "Continue with", error, disabled = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [pending, setPending] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState<string | null>(null);
  const mounted = React.useRef(true);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const ordered = React.useMemo(() => {
    const last = providers.find((p) => p.id === lastUsed);
    return last ? [last, ...providers.filter((p) => p !== last)] : providers;
  }, [providers, lastUsed]);

  const choose = (id: string) => {
    if (pending || disabled) return;
    setFailed(null);
    const result = onSelect?.(id);
    if (!result) return;
    setPending(id);
    result.then(
      () => mounted.current && setPending(null),
      () => {
        if (!mounted.current) return;
        setPending(null);
        setFailed(id);
      },
    );
  };

  const failedLabel = providers.find((p) => p.id === failed)?.label;
  const message = error ?? (failedLabel ? `Couldn't connect to ${failedLabel}. Try again or use another option.` : null);
  const icons = layout === "icons";

  return (
    <div ref={ref} data-layout={layout} aria-busy={pending ? true : undefined} {...props} className={cn(blockReset, "flex w-full flex-col gap-3", className)}>
      <ul
        className={cn(
          listReset,
          layout === "stack" && "flex flex-col gap-2",
          layout === "grid" && "grid grid-cols-2 gap-2",
          icons && "flex flex-wrap justify-center gap-2",
        )}
      >
        {ordered.map((p) => {
          const isLast = p.id === lastUsed;
          const isPending = pending === p.id;
          const label = `${verb} ${p.label}`.trim();
          return (
            <motion.li key={p.id} layout={reduced ? false : "position"} transition={springs.layout} className="relative">
              <button
                type="button"
                disabled={disabled || (pending !== null && !isPending)}
                aria-disabled={isPending || undefined}
                aria-label={icons ? `${label}${isLast ? " (last used)" : ""}` : undefined}
                title={icons ? label : undefined}
                onClick={() => choose(p.id)}
                className={cn(
                  controlReset,
                  focusRing,
                  "relative inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-pui-md border bg-pui-surface px-4 text-sm font-medium text-pui-foreground transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted disabled:cursor-not-allowed disabled:opacity-50",
                  isLast ? "border-pui-primary/60 ring-1 ring-pui-primary/25" : "border-pui-border",
                  icons && "w-14 px-0",
                )}
              >
                <span aria-hidden="true" className="inline-flex size-5 shrink-0 items-center justify-center [&>svg]:size-5">
                  {isPending ? <Spinner /> : p.icon}
                </span>
                {icons ? null : <span className="truncate">{isPending ? `Connecting to ${p.label}…` : label}</span>}
                {isLast && !icons ? (
                  <span className="absolute -top-2 right-3 rounded-pui-full border border-pui-primary/40 bg-pui-surface px-1.5 py-px text-[10px] font-semibold leading-4 text-pui-primary-text">
                    Last used
                  </span>
                ) : null}
                {isLast && icons ? <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-pui-surface bg-pui-primary" /> : null}
              </button>
            </motion.li>
          );
        })}
      </ul>
      <AnimatePresence initial={false}>
        {message ? (
          <motion.p
            key="err"
            role="alert"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.18 }}
            className="m-0 flex items-start gap-2 rounded-pui-md bg-pui-danger/10 px-3 py-2 text-sm text-pui-danger-text"
          >
            <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
            <span>{message}</span>
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
