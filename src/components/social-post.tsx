"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useIsomorphicLayoutEffect } from "../lib/use-latest-ref";
import { useMinuteClock } from "../lib/use-minute-clock";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Avatar } from "./avatar";

export interface SocialPostAuthor {
  name: string;
  /** Without the @. */
  handle?: string;
  /** Avatar image URL. Initials show without it. */
  avatar?: string;
  verified?: boolean;
  /** Profile URL; makes the name a link. */
  href?: string;
}

export interface SocialPostMedia {
  src: string;
  alt: string;
}

export interface SocialPostStats {
  replies?: number;
  reposts?: number;
  likes?: number;
  views?: number;
}

export interface SocialPostLabels {
  /** Default "Show more". */
  more: string;
  /** Default "Show less". */
  less: string;
  /** Default "Verified account". */
  verified: string;
  /** Default "View post". */
  view: string;
  /** Prefix of the view link when a source is set. Default "View on". */
  viewOn: string;
  /** Name of the counts list. Default "Engagement". */
  engagement: string;
  /** Default "more", as in "+3 more". */
  moreMedia: string;
  /** Relative time under a minute. Default "now". */
  now: string;
  replies: string;
  reposts: string;
  likes: string;
  views: string;
}

export interface SocialPostProps extends Omit<MotionSafeHTMLProps<HTMLElement>, "children"> {
  author: SocialPostAuthor;
  /** Post text. URLs, @mentions and #hashtags are picked out; line breaks are kept. */
  text: string;
  /** Up to four show in a grid; more add a "+N" tile. */
  media?: readonly SocialPostMedia[];
  /** ISO instant, epoch ms or a Date. Relative on the client ("3h"), absolute on the server. */
  createdAt?: string | number | Date;
  stats?: SocialPostStats;
  /** URL of the original post: the timestamp links to it and a "View post" link is added. */
  href?: string;
  /** Where the post lives, shown as a small mark in the corner and in the view link ("View on Bluesky"). */
  source?: { label: string; icon?: React.ReactNode };
  /** Clamp the text to this many lines with a Show more toggle. Default: no clamp. */
  maxLines?: number;
  /** Turn a mention into a link. Default: styled text. */
  mentionHref?: (handle: string) => string;
  /** Turn a hashtag into a link. Default: styled text. */
  hashtagHref?: (tag: string) => string;
  /** Makes each media tile a button, e.g. to open a lightbox. */
  onMediaClick?: (index: number) => void;
  /** "card" has a border and shadow; "plain" sits inside your own surface. Default "card". */
  variant?: "card" | "plain";
  /** Fade up when scrolled into view (cards already on screen at mount stay still). Default true. */
  appear?: boolean;
  /** BCP 47 tag for dates and counts. Default "en-US". */
  locale?: string;
  labels?: Partial<SocialPostLabels>;
}

const DEFAULT_LABELS: SocialPostLabels = {
  more: "Show more",
  less: "Show less",
  verified: "Verified account",
  view: "View post",
  viewOn: "View on",
  engagement: "Engagement",
  moreMedia: "more",
  now: "now",
  replies: "replies",
  reposts: "reposts",
  likes: "likes",
  views: "views",
};

type Token = { kind: "text" | "url" | "mention" | "tag"; value: string };

const TOKEN = /(?<![\w/])(https?:\/\/[^\s<]+[^\s<.,:;"')\]!?])|(?<![\w@/])@([A-Za-z0-9_](?:[A-Za-z0-9_.]*[A-Za-z0-9_])?)|(?<![\w&/])#([\p{L}\p{N}_]*[\p{L}_][\p{L}\p{N}_]*)/gu;

/** Splits post text into plain runs, URLs, mentions and hashtags. Exported for tests. */
export function tokenizePost(text: string): Token[] {
  const out: Token[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const at = match.index ?? 0;
    if (at > last) out.push({ kind: "text", value: text.slice(last, at) });
    if (match[1]) out.push({ kind: "url", value: match[1] });
    else if (match[2]) out.push({ kind: "mention", value: match[2] });
    else if (match[3]) out.push({ kind: "tag", value: match[3] });
    last = at + match[0].length;
  }
  if (last < text.length) out.push({ kind: "text", value: text.slice(last) });
  return out;
}

function prettyUrl(url: string): string {
  const bare = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return bare.length > 30 ? `${bare.slice(0, 29)}…` : bare;
}

function toTime(value: string | number | Date | undefined): number | null {
  if (value === undefined) return null;
  const t = value instanceof Date ? value.getTime() : typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(t) ? t : null;
}

function relative(ms: number, at: number, now: number, locale: string, justNow: string): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return justNow;
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const sameYear = new Date(at).getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: sameYear ? undefined : "numeric" }).format(at);
}

const linkClass = cn(controlReset, focusRing, "rounded-pui-sm font-medium text-pui-primary-text underline-offset-2 hover:underline");

function StatIcon({ kind }: { kind: keyof SocialPostStats }) {
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, className: cn(blockReset, "size-4 shrink-0") };
  if (kind === "replies") {
    return (
      <svg {...common}>
        <path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.4-4.4A7.5 7.5 0 1 1 20 11.5z" />
      </svg>
    );
  }
  if (kind === "reposts") {
    return (
      <svg {...common}>
        <path d="M7 4 4 7l3 3" />
        <path d="M4 7h11a4 4 0 0 1 4 4v1" />
        <path d="m17 20 3-3-3-3" />
        <path d="M20 17H9a4 4 0 0 1-4-4v-1" />
      </svg>
    );
  }
  if (kind === "likes") {
    return (
      <svg {...common}>
        <path d="M12 19.5s-7.5-4.4-7.5-9.7A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6c0 5.3-7.5 9.7-7.5 9.7z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M5 20V12" />
      <path d="M10 20V8" />
      <path d="M15 20v-6" />
      <path d="M20 20V4" />
    </svg>
  );
}

function VerifiedMark({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label={label} className={cn(blockReset, "size-4 shrink-0 text-pui-primary")}>
      <title>{label}</title>
      <path
        fill="currentColor"
        d="M12 1.8 14.3 3.4l2.8-.2 1 2.6 2.4 1.5-.6 2.8 1.2 2.5-1.9 2.1.1 2.8-2.6 1-1.3 2.5-2.8-.4L12 22.2l-2.3-1.6-2.8.4-1.3-2.5-2.6-1 .1-2.8-1.9-2.1 1.2-2.5-.6-2.8 2.4-1.5 1-2.6 2.8.2z"
      />
      <path d="m8.2 12.3 2.6 2.6 5-5.2" fill="none" stroke="var(--pui-primary-foreground)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * A social post rendered from data, for testimonial walls, launch pages and changelogs: author,
 * verified mark, text with links, mentions and hashtags, a media grid, counts and a relative time.
 * No third-party script, iframe or tracker is loaded, and it follows the theme in light and dark.
 * Long posts clamp with a Show more toggle that animates open (focus inside opens it too).
 */
export const SocialPost = React.forwardRef<HTMLElement, SocialPostProps>(function SocialPost(
  {
    author,
    text,
    media,
    createdAt,
    stats,
    href,
    source,
    maxLines,
    mentionHref,
    hashtagHref,
    onMediaClick,
    variant = "card",
    appear = true,
    locale = "en-US",
    labels,
    className,
    ...props
  },
  ref,
) {
  const words = { ...DEFAULT_LABELS, ...labels };
  const reduced = usePrefersReducedMotion();
  const now = useMinuteClock();
  const uid = React.useId();
  const rootRef = React.useRef<HTMLElement>(null);
  const textRef = React.useRef<HTMLParagraphElement>(null);
  const tokens = React.useMemo(() => tokenizePost(text), [text]);

  // Parked entrance: a post below the fold at mount hides before paint and fades up on arrival;
  // one already on screen (and the server render) stays visible and still.
  const [parked, setParked] = React.useState(false);
  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!appear || reduced || !el || typeof IntersectionObserver === "undefined") return;
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return;
    setParked(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setParked(false);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [appear, reduced]);

  const [open, setOpen] = React.useState(false);
  const [overflowing, setOverflowing] = React.useState(false);
  const [lineHeight, setLineHeight] = React.useState<number | null>(null);
  useIsomorphicLayoutEffect(() => {
    const el = textRef.current;
    if (!maxLines || !el) return;
    const measure = () => {
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 22;
      setLineHeight(lh);
      setOverflowing(el.scrollHeight > lh * maxLines + 2);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxLines, text]);
  const clamped = Boolean(maxLines) && overflowing && !open;

  const at = toTime(createdAt);
  const iso = at === null ? undefined : new Date(at).toISOString();
  const absolute = at === null ? null : new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: now === null ? "UTC" : undefined }).format(at);
  const shown =
    at === null ? null : now === null ? new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(at) : relative(Math.max(0, now - at), at, now, locale, words.now);
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const statKeys = (["replies", "reposts", "likes", "views"] as const).filter((k) => stats?.[k] !== undefined);
  const nameId = `${uid}-name`;
  const items = media ?? [];
  const tiles = items.slice(0, 4);
  const extra = items.length - tiles.length;

  const body = tokens.map((token, i) => {
    if (token.kind === "text") return <React.Fragment key={i}>{token.value}</React.Fragment>;
    if (token.kind === "url") {
      return (
        <a key={i} href={token.value} target="_blank" rel="noopener noreferrer nofollow ugc" className={linkClass}>
          {prettyUrl(token.value)}
        </a>
      );
    }
    const label = token.kind === "mention" ? `@${token.value}` : `#${token.value}`;
    const to = token.kind === "mention" ? mentionHref?.(token.value) : hashtagHref?.(token.value);
    return to ? (
      <a key={i} href={to} className={linkClass}>
        {label}
      </a>
    ) : (
      <span key={i} className={cn(blockReset, "font-medium text-pui-primary-text")}>
        {label}
      </span>
    );
  });

  return (
    <motion.article
      ref={mergeRefs(ref, rootRef)}
      aria-labelledby={nameId}
      data-variant={variant}
      {...props}
      initial={false}
      animate={parked ? { opacity: 0, y: 14 } : { opacity: 1, y: 0 }}
      transition={parked ? { duration: 0 } : { duration: durations.page, ease: easings.out }}
      className={cn(
        blockReset,
        "group/post flex w-full min-w-0 flex-col gap-3 text-pui-surface-foreground",
        variant === "card" && "rounded-pui-xl border border-pui-border bg-pui-surface p-4 shadow-pui-sm transition-shadow duration-(--pui-duration-base) hover:shadow-pui-md",
        className,
      )}
    >
      <header className={cn(blockReset, "flex items-start gap-3")}>
        <Avatar src={author.avatar} name={author.name} alt="" size="md" />
        <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col")}>
          <div className={cn(blockReset, "flex min-w-0 items-center gap-1")}>
            {author.href ? (
              <a id={nameId} href={author.href} target="_blank" rel="noopener noreferrer" className={cn(controlReset, focusRing, "truncate rounded-pui-sm text-[15px] font-semibold text-pui-foreground hover:underline")}>
                {author.name}
              </a>
            ) : (
              <span id={nameId} className={cn(blockReset, "truncate text-[15px] font-semibold text-pui-foreground")}>
                {author.name}
              </span>
            )}
            {author.verified ? <VerifiedMark label={words.verified} /> : null}
          </div>
          <div className={cn(blockReset, "flex min-w-0 items-center gap-1 text-sm text-pui-muted-foreground")}>
            {author.handle ? <span className={cn(blockReset, "truncate")}>@{author.handle}</span> : null}
            {author.handle && shown ? <span aria-hidden="true">·</span> : null}
            {shown ? (
              href ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className={cn(controlReset, focusRing, "shrink-0 rounded-pui-sm hover:underline")}>
                  <time dateTime={iso} title={absolute ?? undefined}>
                    {shown}
                  </time>
                </a>
              ) : (
                <time dateTime={iso} title={absolute ?? undefined} className={cn(blockReset, "shrink-0")}>
                  {shown}
                </time>
              )
            ) : null}
          </div>
        </div>
        {source?.icon ? (
          <span role="img" aria-label={source.label} className={cn(blockReset, "grid size-5 shrink-0 place-items-center text-pui-muted-foreground")}>
            {source.icon}
          </span>
        ) : null}
      </header>
      <div className={cn(blockReset, "flex flex-col gap-1")}>
        <motion.div
          className={cn(blockReset, "relative overflow-hidden")}
          initial={false}
          animate={{ height: clamped && lineHeight !== null && maxLines ? lineHeight * maxLines : "auto" }}
          transition={reduced ? { duration: 0 } : springs.smooth}
          style={maxLines && lineHeight === null ? { maxHeight: `${maxLines * 1.5}em` } : undefined}
          onFocus={() => {
            if (clamped) setOpen(true);
          }}
        >
          <p ref={textRef} className={cn(blockReset, "text-[15px] leading-[1.5] break-words whitespace-pre-line text-pui-foreground")}>
            {body}
          </p>
          {clamped ? (
            <span aria-hidden="true" className={cn(blockReset, "pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-linear-to-t", variant === "card" ? "from-pui-surface" : "from-pui-background")} />
          ) : null}
        </motion.div>
        {maxLines && overflowing ? (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className={cn(controlReset, focusRing, "self-start cursor-pointer rounded-pui-sm text-sm font-medium text-pui-primary-text hover:underline")}
          >
            {open ? words.less : words.more}
          </button>
        ) : null}
      </div>
      {tiles.length > 0 ? (
        <div
          className={cn(
            blockReset,
            "grid gap-0.5 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-muted",
            tiles.length === 1 ? "aspect-[16/10] grid-cols-1" : "aspect-[16/9] grid-cols-2",
            tiles.length > 2 && "grid-rows-2",
          )}
        >
          {tiles.map((m, i) => {
            const span = tiles.length === 3 && i === 0 ? "row-span-2" : "";
            const more = extra > 0 && i === tiles.length - 1 ? extra : 0;
            const img = (
              <>
                <img
                  src={m.src}
                  alt={m.alt}
                  loading="lazy"
                  decoding="async"
                  className={cn(blockReset, "size-full object-cover transition-transform duration-(--pui-duration-page) ease-(--pui-ease-out)", !reduced && "group-hover/tile:scale-[1.03]")}
                />
                {more ? (
                  <span className={cn(blockReset, "absolute inset-0 grid place-items-center bg-pui-foreground/65 text-xl font-semibold text-pui-background")}>
                    <span aria-hidden="true">+{more}</span>
                    {onMediaClick ? null : <span className={cn(blockReset, "sr-only")}>{`+${more} ${words.moreMedia}`}</span>}
                  </span>
                ) : null}
              </>
            );
            return onMediaClick ? (
              <button
                key={i}
                type="button"
                onClick={() => onMediaClick(i)}
                aria-label={more ? `${m.alt}, +${more} ${words.moreMedia}` : m.alt}
                className={cn(controlReset, "group/tile relative min-h-0 cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pui-ring", span)}
              >
                {img}
              </button>
            ) : (
              <div key={i} className={cn(blockReset, "group/tile relative min-h-0 overflow-hidden", span)}>
                {img}
              </div>
            );
          })}
        </div>
      ) : null}
      {statKeys.length > 0 || href ? (
        <footer className={cn(blockReset, "flex flex-wrap items-center justify-between gap-x-4 gap-y-2")}>
          {statKeys.length > 0 ? (
            <ul aria-label={words.engagement} className={cn(listReset, "flex items-center gap-4 text-sm text-pui-muted-foreground")}>
              {statKeys.map((k) => {
                const n = stats?.[k] ?? 0;
                return (
                  <li key={k} className={cn(blockReset, "inline-flex items-center gap-1.5 tabular-nums")}>
                    <StatIcon kind={k} />
                    <span aria-hidden="true">{compact.format(n)}</span>
                    <span className={cn(blockReset, "sr-only")}>{`${compact.format(n)} ${words[k]}`}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <span />
          )}
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className={cn(linkClass, "text-sm")}>
              {source ? `${words.viewOn} ${source.label}` : words.view}
            </a>
          ) : null}
        </footer>
      ) : null}
    </motion.article>
  );
});
