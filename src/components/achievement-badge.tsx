"use client";
import { animate, AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import * as React from "react";
import { burst } from "../lib/burst";
import { cn } from "../lib/cn";
import { LockIcon, SparklesIcon, StarIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { useIsClient } from "../lib/use-is-client";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type AchievementTier = "bronze" | "silver" | "gold" | "platinum";

export interface AchievementBadgeLabels {
  /** Default "Locked". */
  locked: string;
  /** Default "Unlocked". */
  unlocked: string;
  /** Title of a secret badge while locked. Default "Hidden achievement". */
  secretTitle: string;
  /** Default "Keep exploring to discover it". */
  secretDescription: string;
  /** Default "Earned". */
  earned: string;
  /** Default "achievement". */
  achievement: string;
  /** Announced when the badge unlocks. Default "Achievement unlocked". */
  unlockedAnnouncement: string;
  tiers: Record<AchievementTier, string>;
}

export interface AchievementBadgeProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "title"> {
  title: string;
  /** How to earn it (locked) or what it was for (unlocked). */
  description?: React.ReactNode;
  /** Glyph engraved on the medal. Default a star. */
  icon?: React.ReactNode;
  /** Metal of the medal. Default "gold". */
  tier?: AchievementTier;
  /** Turning this on while the badge is on screen plays the unlock moment. Default false. */
  unlocked?: boolean;
  /** Progress toward `goal` while locked, drawn as a ring around the medal. */
  value?: number;
  goal?: number;
  /** Text under a locked badge. Default "value / goal". */
  progressLabel?: React.ReactNode;
  /** Unlocked line such as "Earned by 4% of learners". */
  rarity?: React.ReactNode;
  /** When it was earned: an ISO date or instant, epoch ms or a Date. */
  earnedAt?: string | number | Date;
  /** Hide the title, description and glyph until unlocked. Default false. */
  secret?: boolean;
  /** Default "md". */
  size?: "sm" | "md" | "lg";
  /** Flip, pop and burst on unlock. Default true. */
  celebrate?: boolean;
  /** Progress ring and rarity color. Default "primary". */
  tone?: Tone;
  /** BCP 47 tag for the earned date. Default "en-US". */
  locale?: string;
  labels?: Partial<Omit<AchievementBadgeLabels, "tiers">> & { tiers?: Partial<Record<AchievementTier, string>> };
}

const DEFAULT_LABELS: AchievementBadgeLabels = {
  locked: "Locked",
  unlocked: "Unlocked",
  secretTitle: "Hidden achievement",
  secretDescription: "Keep exploring to discover it",
  earned: "Earned",
  achievement: "achievement",
  unlockedAnnouncement: "Achievement unlocked",
  tiers: { bronze: "Bronze", silver: "Silver", gold: "Gold", platinum: "Platinum" },
};

/** Medal base colors, mixed from theme tokens so they follow the palette and the color scheme. */
const METAL: Record<AchievementTier, string> = {
  bronze: "color-mix(in oklab, color-mix(in oklab, var(--pui-warning) 52%, var(--pui-danger)) 76%, var(--pui-muted-foreground))",
  silver: "color-mix(in oklab, var(--pui-muted-foreground) 70%, var(--pui-surface))",
  gold: "var(--pui-warning)",
  platinum: "color-mix(in oklab, var(--pui-info) 28%, color-mix(in oklab, var(--pui-muted-foreground) 62%, var(--pui-surface)))",
};

const SIZES = {
  sm: { medal: 56, ring: 70, width: "w-28", title: "text-xs", body: "text-[11px]", gap: "gap-2", lock: "size-5", lockIcon: "size-2.5", ribbon: null },
  md: { medal: 88, ring: 106, width: "w-40", title: "text-sm", body: "text-xs", gap: "gap-3", lock: "size-6", lockIcon: "size-3", ribbon: "text-[10px] px-2 py-px" },
  lg: { medal: 120, ring: 142, width: "w-52", title: "text-base", body: "text-sm", gap: "gap-3.5", lock: "size-7", lockIcon: "size-3.5", ribbon: "text-[11px] px-2.5 py-0.5" },
} as const;

/** A rosette edge: 28 points alternating between two radii, rounded by the stroke join. */
const SEAL = (() => {
  const points = 28;
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? 48 : 44.6;
    const a = (i * Math.PI) / points - Math.PI / 2;
    d += `${i === 0 ? "M" : "L"}${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
  }
  return `${d}Z`;
})();

function toTime(value: string | number | Date | undefined): number | null {
  if (value === undefined) return null;
  const t = value instanceof Date ? value.getTime() : typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(t) ? t : null;
}

const SHINE_REST = -70;

/**
 * A collectible achievement: a metal rosette medal in bronze, silver, gold or platinum with an
 * engraved glyph. Locked badges are grey with a lock and a progress ring that says how close you
 * are; secret ones stay hidden until earned. Unlocking while on screen is a moment: the medal
 * flips into color, pops, throws stars and a foil shine sweeps across it, and the unlock is
 * announced. Unlocked medals tilt toward the pointer and catch the light.
 */
export const AchievementBadge = React.forwardRef<HTMLDivElement, AchievementBadgeProps>(function AchievementBadge(
  {
    title,
    description,
    icon,
    tier = "gold",
    unlocked = false,
    value,
    goal,
    progressLabel,
    rarity,
    earnedAt,
    secret = false,
    size = "md",
    celebrate = true,
    tone = "primary",
    locale = "en-US",
    labels,
    className,
    style,
    ...props
  },
  ref,
) {
  const text: AchievementBadgeLabels = { ...DEFAULT_LABELS, ...labels, tiers: { ...DEFAULT_LABELS.tiers, ...labels?.tiers } };
  const reduced = usePrefersReducedMotion();
  const isClient = useIsClient();
  const id = React.useId().replace(/:/g, "");
  const dims = SIZES[size];
  const medalRef = React.useRef<HTMLSpanElement>(null);
  const inView = useInViewTrigger(medalRef);
  const swept = React.useRef(false);

  // The unlock moment follows a change of `unlocked` after mount, never the first render.
  const [seen, setSeen] = React.useState(unlocked);
  const [moment, setMoment] = React.useState(0);
  const [message, setMessage] = React.useState("");
  if (seen !== unlocked) {
    setSeen(unlocked);
    if (unlocked) {
      setMoment((n) => n + 1);
      setMessage(`${text.unlockedAnnouncement}: ${title}`);
    }
  }

  const spin = useMotionValue(0);
  const pop = useMotionValue(1);
  const shine = useMotionValue(SHINE_REST);
  const tiltX = useSpring(0, springs.gentle);
  const tiltY = useSpring(0, springs.gentle);
  const rotateY = useTransform(() => spin.get() + tiltY.get());
  const sweeping = React.useRef(false);

  const sweep = React.useCallback(
    (delay = 0) => {
      sweeping.current = true;
      return animate(shine, [SHINE_REST, 130], {
        duration: 1.1,
        delay,
        ease: easings.inOut,
        onComplete: () => {
          sweeping.current = false;
          shine.set(SHINE_REST);
        },
      });
    },
    [shine],
  );

  // One sweep the first time an unlocked medal scrolls into view (an unlock plays its own).
  React.useEffect(() => {
    if (!inView || !unlocked || reduced || moment > 0 || swept.current) return;
    swept.current = true;
    const controls = sweep(0.2);
    return () => controls.stop();
  }, [inView, unlocked, reduced, moment, sweep]);

  React.useEffect(() => {
    if (moment === 0 || !celebrate || reduced) return;
    const flip = animate(spin, [0, 360], { duration: 0.9, ease: easings.out, onComplete: () => spin.set(0) });
    const grow = animate(pop, [0.72, 1.14, 1], { duration: 0.75, times: [0, 0.55, 1], ease: easings.out });
    const gleam = sweep(0.45);
    const el = medalRef.current;
    const stopBurst = el
      ? burst(el, {
          x: el.offsetWidth / 2,
          y: el.offsetHeight / 2,
          count: 18,
          colors: ["var(--pui-medal)", "var(--pui-warning)", "var(--pui-tone)"],
          shape: "star",
          distance: [dims.medal * 0.55, dims.medal * 0.95],
          size: [5, 9],
          duration: 0.9,
          gravity: 14,
        })
      : undefined;
    return () => {
      flip.stop();
      grow.stop();
      gleam.stop();
      spin.set(0);
      pop.set(1);
      stopBurst?.();
    };
  }, [moment, celebrate, reduced, spin, pop, sweep, dims.medal]);

  const onPointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (reduced || event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width - 0.5;
    const py = (event.clientY - box.top) / box.height - 0.5;
    tiltY.set(px * 22);
    tiltX.set(-py * 22);
    if (unlocked && !sweeping.current) shine.set(-40 + (px + 0.5) * 120);
  };
  const onPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
    if (!sweeping.current) animate(shine, SHINE_REST, { duration: durations.slow, ease: easings.out });
  };

  const hidden = secret && !unlocked;
  const shownTitle = hidden ? text.secretTitle : title;
  const shownDescription = hidden ? text.secretDescription : description;
  const hasGoal = !unlocked && goal !== undefined && goal > 0 && value !== undefined && Number.isFinite(value);
  const ratio = hasGoal ? Math.min(1, Math.max(0, value / goal)) : 0;
  const progressText = hasGoal ? (progressLabel ?? `${Math.min(value, goal)} / ${goal}`) : null;
  const earned = toTime(earnedAt);
  // A date-only string is a calendar day, so it is shown as written in every time zone.
  const calendarDay = typeof earnedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(earnedAt);
  const earnedText =
    unlocked && earned !== null
      ? `${text.earned} ${new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric", timeZone: calendarDay || !isClient ? "UTC" : undefined }).format(earned)}`
      : null;
  const ariaLabel = [
    `${shownTitle}.`,
    `${text.tiers[tier]} ${text.achievement}, ${(unlocked ? text.unlocked : text.locked).toLowerCase()}.`,
    earnedText ? `${earnedText}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const ringR = 46;
  const glyph = hidden ? (
    <span className={cn(blockReset, "font-bold leading-none")} style={{ fontSize: dims.medal * 0.36 }}>
      ?
    </span>
  ) : (
    (icon ?? <StarIcon strokeWidth={0} style={{ width: dims.medal * 0.36, height: dims.medal * 0.36 }} />)
  );

  return (
    <div
      ref={ref}
      role="group"
      aria-label={ariaLabel}
      data-state={unlocked ? "unlocked" : "locked"}
      data-tier={tier}
      data-size={size}
      {...props}
      className={cn(blockReset, "inline-flex flex-col items-center text-center", dims.width, dims.gap, toneClasses[tone], className)}
      style={{ ["--pui-medal" as string]: METAL[tier], ...style }}
    >
      <span aria-hidden="true" className={cn(blockReset, "relative grid shrink-0 place-items-center")} style={{ width: dims.ring, height: dims.ring }}>
        <AnimatePresence initial={false}>
          {hasGoal ? (
            <motion.svg
              key="ring"
              viewBox="0 0 100 100"
              className={cn(blockReset, "absolute inset-0 size-full -rotate-90")}
              fill="none"
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.15 }}
              transition={{ duration: durations.slow, ease: easings.out }}
            >
              <circle cx={50} cy={50} r={ringR} stroke="var(--pui-border)" strokeWidth={3.2} />
              {ratio > 0 ? (
                <motion.circle
                  cx={50}
                  cy={50}
                  r={ringR}
                  stroke="var(--pui-tone)"
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  initial={reduced ? false : { pathLength: 0 }}
                  whileInView={{ pathLength: ratio }}
                  animate={reduced ? { pathLength: ratio } : undefined}
                  viewport={{ once: true }}
                  transition={reduced ? { duration: 0 } : { duration: 1, ease: easings.out, delay: 0.15 }}
                />
              ) : null}
            </motion.svg>
          ) : null}
        </AnimatePresence>
        {moment > 0 && celebrate && !reduced ? (
          <motion.span
            key={moment}
            className={cn(blockReset, "pointer-events-none absolute rounded-pui-full")}
            style={{ width: dims.medal, height: dims.medal, background: "color-mix(in oklab, var(--pui-medal) 45%, transparent)" }}
            initial={{ scale: 0.7, opacity: 0.9 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.9, ease: easings.out }}
          />
        ) : null}
        <motion.span
          ref={medalRef}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
          className={cn(blockReset, "relative block transition-[filter,opacity] duration-700", unlocked ? "" : "opacity-60 grayscale")}
          style={{ width: dims.medal, height: dims.medal, rotateX: tiltX, rotateY, scale: pop, transformPerspective: 600 }}
        >
          <svg viewBox="0 0 100 100" className={cn(blockReset, "absolute inset-0 size-full overflow-visible")}
            style={{ filter: "drop-shadow(0 6px 10px color-mix(in oklab, var(--pui-foreground) 18%, transparent))" }}
          >
            <defs>
              <linearGradient id={`${id}-rim`} x1="0.15" y1="0" x2="0.85" y2="1">
                <stop offset="0%" style={{ stopColor: "color-mix(in oklab, var(--pui-medal) 42%, white)" }} />
                <stop offset="42%" style={{ stopColor: "var(--pui-medal)" }} />
                <stop offset="72%" style={{ stopColor: "color-mix(in oklab, var(--pui-medal) 68%, black)" }} />
                <stop offset="100%" style={{ stopColor: "color-mix(in oklab, var(--pui-medal) 80%, white)" }} />
              </linearGradient>
              <radialGradient id={`${id}-face`} cx="0.38" cy="0.3" r="0.78">
                <stop offset="0%" style={{ stopColor: "color-mix(in oklab, var(--pui-medal) 62%, white)" }} />
                <stop offset="58%" style={{ stopColor: "var(--pui-medal)" }} />
                <stop offset="100%" style={{ stopColor: "color-mix(in oklab, var(--pui-medal) 72%, black)" }} />
              </radialGradient>
              <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="white" stopOpacity={0} />
                <stop offset="0.5" stopColor="white" stopOpacity={0.7} />
                <stop offset="1" stopColor="white" stopOpacity={0} />
              </linearGradient>
              <clipPath id={`${id}-clip`}>
                <path d={SEAL} />
              </clipPath>
            </defs>
            <path d={SEAL} fill={`url(#${id}-rim)`} stroke={`url(#${id}-rim)`} strokeWidth={2.4} strokeLinejoin="round" />
            <circle cx={50} cy={50} r={37.2} fill="black" fillOpacity={0.16} />
            <circle cx={50} cy={50} r={35.6} fill={`url(#${id}-face)`} />
            <circle cx={50} cy={50} r={30.8} fill="none" stroke="white" strokeOpacity={0.45} strokeWidth={0.9} strokeDasharray="0.1 2.6" strokeLinecap="round" />
            <path d="M22 38 A30 30 0 0 1 62 21" fill="none" stroke="white" strokeOpacity={0.5} strokeWidth={1.6} strokeLinecap="round" />
            <g clipPath={`url(#${id}-clip)`}>
              <g transform="rotate(24 50 50)">
                <motion.rect x={shine} y={-30} width={28} height={160} fill={`url(#${id}-shine)`} />
              </g>
            </g>
          </svg>
          <span
            className={cn(blockReset, "absolute inset-0 grid place-items-center")}
            style={{
              color: "color-mix(in oklab, var(--pui-medal) 38%, black)",
              filter: "drop-shadow(0 1px 0 color-mix(in oklab, var(--pui-medal) 35%, white))",
            }}
          >
            {glyph}
          </span>
        </motion.span>
        {dims.ribbon ? (
          <span
            className={cn(
              blockReset,
              "absolute left-1/2 -translate-x-1/2 rounded-pui-full font-bold tracking-[0.14em] uppercase shadow-pui-xs ring-1 transition-colors duration-700",
              dims.ribbon,
              unlocked ? "ring-black/10" : "bg-pui-muted text-pui-muted-foreground ring-pui-border",
            )}
            style={{
              bottom: (dims.ring - dims.medal) / 2 - 7,
              ...(unlocked ? { background: "color-mix(in oklab, var(--pui-medal) 72%, white)", color: "color-mix(in oklab, var(--pui-medal) 25%, black)" } : null),
            }}
          >
            {text.tiers[tier]}
          </span>
        ) : null}
        {unlocked ? null : (
          <span
            className={cn(blockReset, "absolute grid place-items-center rounded-pui-full bg-pui-surface text-pui-muted-foreground shadow-pui-sm ring-1 ring-pui-border", dims.lock)}
            style={{ right: (dims.ring - dims.medal) / 2, top: (dims.ring - dims.medal) / 2 }}
          >
            <LockIcon className={dims.lockIcon} strokeWidth={2.5} />
          </span>
        )}
      </span>
      <span className={cn(blockReset, "flex min-w-0 flex-col items-center gap-0.5")}>
        <span className={cn(blockReset, "font-semibold text-pui-foreground", dims.title)}>{shownTitle}</span>
        {shownDescription ? <span className={cn(blockReset, "text-pui-muted-foreground", dims.body)}>{shownDescription}</span> : null}
        {progressText !== null ? (
          <span
            role="progressbar"
            aria-label={`${shownTitle} progress`}
            aria-valuemin={0}
            aria-valuemax={goal}
            aria-valuenow={Math.min(value as number, goal as number)}
            aria-valuetext={typeof progressText === "string" ? progressText : undefined}
            className={cn(blockReset, "mt-1 inline-flex items-center rounded-pui-full bg-(--pui-tone)/10 px-2 py-0.5 font-semibold text-(--pui-tone-text) tabular-nums", size === "sm" ? "text-[10px]" : "text-[11px]")}
          >
            {progressText}
          </span>
        ) : null}
        {unlocked && (rarity || earnedText) ? (
          <span className={cn(blockReset, "mt-1 flex flex-col items-center gap-0.5")}>
            {rarity ? (
              <span className={cn(blockReset, "inline-flex items-center gap-1 font-medium text-(--pui-tone-text)", size === "sm" ? "text-[10px]" : "text-[11px]")}>
                <SparklesIcon className="size-3" />
                {rarity}
              </span>
            ) : null}
            {earnedText ? <span className={cn(blockReset, "text-pui-muted-foreground tabular-nums", size === "sm" ? "text-[10px]" : "text-[11px]")}>{earnedText}</span> : null}
          </span>
        ) : null}
      </span>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {message}
      </span>
    </div>
  );
});
