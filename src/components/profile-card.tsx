"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ClockIcon, GlobeIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, listReset } from "../lib/styles";
import { useMinuteClock } from "../lib/use-minute-clock";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Avatar, type AvatarStatus } from "./avatar";
import { Skeleton } from "./skeleton";

export interface ProfileCardStat {
  label: string;
  value: React.ReactNode;
}

export interface ProfileCardProps extends React.HTMLAttributes<HTMLElement> {
  name?: string;
  /** Job title, handle or one-line bio. */
  subtitle?: React.ReactNode;
  avatarSrc?: string;
  status?: AvatarStatus;
  /** Custom status text, e.g. "In a meeting until 3pm". */
  statusText?: string;
  location?: string;
  /** IANA time zone. Shows the person's local time and how far it is from yours. */
  timeZone?: string;
  /** Small figures in a row, e.g. projects or followers. */
  stats?: ProfileCardStat[];
  /** Buttons such as Message or Follow. */
  actions?: React.ReactNode;
  /** Cover band at the top: "gradient" (theme colors), "none", or any CSS background. Default "gradient". */
  cover?: "gradient" | "none" | (string & {});
  /** Shows a skeleton with the same layout while the profile loads. */
  loading?: boolean;
  /** Locale for the local time. Default "en-US". */
  locale?: string;
}

function offsetMinutes(timeZone: string, at: number) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(new Date(at));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const asUTC = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return Math.round((asUTC - Math.floor(at / 60_000) * 60_000) / 60_000);
}

function relativeOffset(minutes: number) {
  if (minutes === 0) return "same time as you";
  const h = Math.abs(minutes) / 60;
  const text = Number.isInteger(h) ? `${h}h` : `${h.toFixed(1)}h`;
  return minutes > 0 ? `${text} ahead` : `${text} behind`;
}

/**
 * The card you see when you open someone's profile in a team app: cover, avatar with presence,
 * name and role, their local time ("4:12 PM, 8h ahead") so you know if it is a good moment to
 * reach out, a few stats and actions. While loading it shows a skeleton with the same shape.
 */
export const ProfileCard = React.forwardRef<HTMLElement, ProfileCardProps>(function ProfileCard(
  {
    name,
    subtitle,
    avatarSrc,
    status,
    statusText,
    location,
    timeZone,
    stats,
    actions,
    cover = "gradient",
    loading = false,
    locale = "en-US",
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const now = useMinuteClock();
  const headingId = React.useId();
  let localTime: string | null = null;
  if (timeZone && now !== null) {
    try {
      const time = new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit" }).format(now);
      const mine = -new Date(now).getTimezoneOffset();
      localTime = `${time} local time, ${relativeOffset(offsetMinutes(timeZone, now) - mine)}`;
    } catch {
      localTime = null;
    }
  }
  const coverStyle =
    cover === "gradient" || cover === "none" ? undefined : ({ background: cover } as React.CSSProperties);

  return (
    <article
      ref={ref}
      aria-labelledby={loading ? undefined : headingId}
      aria-busy={loading || undefined}
      aria-label={loading ? "Loading profile" : undefined}
      {...props}
      style={style}
      className={cn(
        blockReset,
        "relative flex w-full max-w-80 flex-col overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-foreground shadow-[var(--pui-shadow-sm)]",
        className,
      )}
    >
      {cover !== "none" ? (
        <div
          aria-hidden="true"
          style={coverStyle}
          className={cn(
            blockReset,
            "h-20 w-full",
            cover === "gradient" && "bg-linear-to-br from-pui-aurora-1/45 via-pui-aurora-2/35 to-pui-aurora-3/45",
          )}
        />
      ) : null}
      <div className={cn(blockReset, "flex flex-col gap-3 px-5 pb-5", cover === "none" ? "pt-5" : "-mt-9")}>
        {loading ? (
          <>
            <Skeleton shape="circle" className="size-16 ring-4 ring-pui-surface" />
            <div className={cn(blockReset, "flex flex-col gap-2")}>
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton shape="text" lines={2} />
            <div className={cn(blockReset, "flex gap-2")}>
              <Skeleton className="h-8 flex-1" />
              <Skeleton className="h-8 flex-1" />
            </div>
          </>
        ) : (
          <>
            <motion.div
              initial={reduced ? false : { scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={springs.bouncy}
              className={cn(blockReset, "w-fit rounded-pui-full ring-4 ring-pui-surface")}
            >
              <Avatar size="xl" src={avatarSrc} name={name} status={status} />
            </motion.div>
            <div className={cn(blockReset, "flex flex-col gap-0.5")}>
              <h3 id={headingId} className={cn(blockReset, "text-base font-semibold leading-tight")}>
                {name}
              </h3>
              {subtitle ? <p className={cn(blockReset, "text-sm text-pui-muted-foreground")}>{subtitle}</p> : null}
            </div>
            {statusText ? (
              <p
                className={cn(
                  blockReset,
                  "w-fit rounded-pui-md bg-pui-muted px-2 py-1 text-xs text-pui-foreground",
                )}
              >
                {statusText}
              </p>
            ) : null}
            {location || timeZone ? (
              <ul className={cn(listReset, "flex flex-col gap-1 text-xs text-pui-muted-foreground")}>
                {location ? (
                  <li className={cn(blockReset, "flex items-center gap-1.5")}>
                    <GlobeIcon className="size-3.5" />
                    {location}
                  </li>
                ) : null}
                {timeZone ? (
                  <li className={cn(blockReset, "flex min-h-4 items-center gap-1.5")}>
                    <ClockIcon className="size-3.5" />
                    {localTime ?? <span className={cn(blockReset, "sr-only")}>Local time loading</span>}
                  </li>
                ) : null}
              </ul>
            ) : null}
            {stats && stats.length > 0 ? (
              <dl className={cn(blockReset, "grid grid-flow-col gap-2 border-y border-pui-border py-3")}>
                {stats.map((stat) => (
                  <div key={stat.label} className={cn(blockReset, "flex flex-col-reverse items-center gap-0.5")}>
                    <dt className={cn(blockReset, "text-[11px] text-pui-muted-foreground")}>{stat.label}</dt>
                    <dd className={cn(blockReset, "text-sm font-semibold tabular-nums")}>{stat.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {actions ? <div className={cn(blockReset, "flex flex-wrap gap-2 *:flex-1")}>{actions}</div> : null}
          </>
        )}
      </div>
    </article>
  );
});
