"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { durations, easings, springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Avatar } from "./avatar";
export interface TypingUser {
  id: string;
  name: string;
  /** Avatar image; initials are shown without it. */
  src?: string;
  /** Epoch ms of this person's last keystroke. With `staleAfter`, people who stopped typing drop out. */
  at?: number;
}
export interface TypingIndicatorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Who is typing right now. An empty list hides the indicator (the live region stays mounted). */
  users: TypingUser[];
  /** "bubble" looks like an incoming message; "inline" fits a composer footer. Default "bubble". */
  variant?: "bubble" | "inline";
  /** Drop a user whose `at` is older than this many ms. 0 turns expiry off. Default 8000. */
  staleAfter?: number;
  /** Avatars shown before the rest fold into "+N". Default 3. */
  maxAvatars?: number;
  /** Hide the avatar stack. Default true (shown). */
  showAvatars?: boolean;
  /** Builds the sentence from the visible names. Default "Ana and 2 others are typing". */
  formatLabel?: (names: string[]) => string;
}
/** "Ana is typing", "Ana and Ben are typing", "Ana, Ben and Cy are typing", "Ana, Ben and 3 others are typing". */
export function formatTypingLabel(names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return `${names[0]} is typing`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing`;
  if (names.length === 3) return `${names[0]}, ${names[1]} and ${names[2]} are typing`;
  const rest = names.length - 2;
  return `${names[0]}, ${names[1]} and ${rest} others are typing`;
}
const dotDelays = ["0s", "0.16s", "0.32s"] as const;
/** Live users only, re-evaluated when the next one goes stale. SSR and first paint show everyone. */
function useFreshUsers(users: TypingUser[], staleAfter: number): TypingUser[] {
  const [now, setNow] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (staleAfter <= 0) return;
    let timer = 0;
    // Tick now (catches already-stale entries), then at each upcoming expiry.
    const tick = () => {
      const current = Date.now();
      setNow(current);
      let next = Infinity;
      for (const user of users) {
        if (user.at === undefined) continue;
        const expires = user.at + staleAfter;
        if (expires > current) next = Math.min(next, expires);
      }
      if (Number.isFinite(next)) timer = window.setTimeout(tick, next - current + 20);
    };
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, [users, staleAfter]);
  if (now === null || staleAfter <= 0) return users;
  return users.filter((user) => user.at === undefined || now - user.at <= staleAfter);
}
/** Who-is-typing indicator: avatar stack, breathing dots and a named summary in a polite live region. */
export const TypingIndicator = React.forwardRef<HTMLDivElement, TypingIndicatorProps>(function TypingIndicator(
  {
    users,
    variant = "bubble",
    staleAfter = 8000,
    maxAvatars = 3,
    showAvatars = true,
    formatLabel = formatTypingLabel,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const fresh = useFreshUsers(users, staleAfter);
  const label = formatLabel(fresh.map((user) => user.name));
  const shown = fresh.slice(0, Math.max(0, maxAvatars));
  const overflow = fresh.length - shown.length;
  const active = fresh.length > 0;
  const dots = (
    <span aria-hidden="true" className={cn(blockReset, "inline-flex items-center gap-1")}>
      {dotDelays.map((delay) => (
        <span
          key={delay}
          style={reduced ? undefined : { animationDelay: delay }}
          className={cn(
            blockReset,
            "block size-1.5 rounded-pui-full bg-pui-muted-foreground",
            reduced ? "opacity-70" : "motion-safe:animate-pui-dot-bounce",
          )}
        />
      ))}
    </span>
  );
  const avatars = showAvatars ? (
    <span aria-hidden="true" className={cn(blockReset, "flex shrink-0 items-center")}>
      <AnimatePresence initial={false}>
        {shown.map((user) => (
          <motion.span
            key={user.id}
            className="-ms-1.5 block rounded-pui-full ring-2 ring-pui-background first:ms-0"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
            transition={reduced ? { duration: durations.fast } : springs.snappy}
          >
            <Avatar size="xs" name={user.name} src={user.src} alt="" />
          </motion.span>
        ))}
      </AnimatePresence>
      {overflow > 0 ? (
        <span
          className={cn(
            blockReset,
            "-ms-1.5 flex size-6 items-center justify-center rounded-pui-full bg-pui-muted text-[0.625rem] font-medium text-pui-muted-foreground ring-2 ring-pui-background",
          )}
        >
          +{overflow}
        </span>
      ) : null}
    </span>
  ) : null;
  return (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      data-variant={variant}
      data-state={active ? "typing" : "idle"}
      {...props}
      className={cn(blockReset, "min-h-0", className)}
    >
      <AnimatePresence initial={false}>
        {active ? (
          <motion.div
            key="typing"
            className={cn(
              blockReset,
              "flex items-center",
              variant === "bubble" ? "gap-2" : "gap-2 text-xs text-pui-muted-foreground",
            )}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
            transition={{ duration: durations.base, ease: easings.out }}
          >
            {avatars}
            {variant === "bubble" ? (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    blockReset,
                    "flex h-8 items-center rounded-pui-xl rounded-bl-pui-sm border border-pui-border bg-pui-muted px-3",
                  )}
                >
                  {dots}
                </span>
                <span className={cn(blockReset, "truncate text-xs text-pui-muted-foreground")}>{label}</span>
              </>
            ) : (
              <>
                {dots}
                <span className={cn(blockReset, "truncate")}>{label}</span>
              </>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
