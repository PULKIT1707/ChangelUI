"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ExternalLinkIcon, GlobeIcon } from "../lib/icons";
import { easings } from "../lib/motion";
import type { Side } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { HoverCard, HoverCardContent, HoverCardTrigger, type HoverCardTriggerProps } from "./hover-card";
import { Skeleton } from "./skeleton";

export interface LinkMeta {
  title?: string;
  description?: string;
  /** Large preview image (og:image). */
  image?: string;
  /** Small site icon. */
  favicon?: string;
  /** Display name of the site; defaults to the hostname. */
  siteName?: string;
}

export interface LinkPreviewProps extends Omit<HoverCardTriggerProps, "href" | "asChild"> {
  href: string;
  /** Static metadata; skips fetching. */
  meta?: LinkMeta;
  /** Loads metadata on first hover or focus. Results are cached per URL for the page's lifetime. */
  fetchMeta?: (href: string) => Promise<LinkMeta>;
  /** Hover or focus delay before the card opens. Default 400 ms. */
  openDelayMs?: number;
  /** Default "bottom". */
  side?: Side;
  /** Hide the image even when metadata has one. Default false. */
  hideImage?: boolean;
  /** Extra classes for the card. */
  cardClassName?: string;
}

type Entry = { status: "loading" | "ready" | "error"; meta?: LinkMeta; promise?: Promise<void> };
const cache = new Map<string, Entry>();

function hostOf(href: string) {
  try {
    return new URL(href, "https://example.invalid").hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

function useLinkMeta(href: string, open: boolean, meta: LinkMeta | undefined, fetchMeta: LinkPreviewProps["fetchMeta"]) {
  const [, force] = React.useReducer((n: number) => n + 1, 0);
  const latest = useLatestRef(fetchMeta);
  React.useEffect(() => {
    if (!open || meta || !latest.current) return;
    const existing = cache.get(href);
    if (existing && existing.status !== "error") {
      if (existing.promise) void existing.promise.then(force);
      return;
    }
    const entry: Entry = { status: "loading" };
    entry.promise = latest.current(href).then(
      (value) => {
        entry.status = "ready";
        entry.meta = value;
        entry.promise = undefined;
      },
      () => {
        // A failed lookup is retried the next time the card opens.
        entry.status = "error";
        entry.promise = undefined;
      },
    );
    cache.set(href, entry);
    force();
    void entry.promise.then(force);
  }, [open, href, meta, latest]);
  if (meta) return { status: "ready" as const, meta };
  if (!fetchMeta) return { status: "ready" as const, meta: {} };
  const entry = cache.get(href);
  return { status: entry?.status ?? "loading", meta: entry?.meta };
}

function Favicon({ src, host }: { src?: string; host: string }) {
  const [broken, setBroken] = React.useState(false);
  if (!src || broken)
    return (
      <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center rounded-pui-sm bg-pui-muted text-pui-muted-foreground">
        {host ? <span className="text-[0.6rem] font-bold uppercase leading-none">{host[0]}</span> : <GlobeIcon className="size-3" />}
      </span>
    );
  return <img src={src} alt="" width={16} height={16} onError={() => setBroken(true)} className="size-4 shrink-0 rounded-pui-sm" />;
}

function Card({
  href,
  host,
  status,
  meta,
  hideImage,
}: {
  href: string;
  host: string;
  status: Entry["status"];
  meta?: LinkMeta;
  hideImage: boolean;
}) {
  const reduced = usePrefersReducedMotion();
  const [imgLoaded, setImgLoaded] = React.useState(false);
  const image = hideImage ? undefined : meta?.image;
  if (status === "loading")
    return (
      <div aria-busy="true" className="flex flex-col gap-3">
        <span className="sr-only">Loading preview</span>
        {hideImage ? null : <Skeleton className="aspect-[1.91/1] w-full rounded-pui-lg" />}
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    );
  const site = meta?.siteName ?? host;
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: easings.out }}
      className="flex flex-col gap-2"
    >
      {image ? (
        <div className="relative -mx-1 -mt-1 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-muted">
          <img
            src={image}
            alt=""
            onLoad={() => setImgLoaded(true)}
            className={cn(
              "aspect-[1.91/1] w-full object-cover transition-[opacity,scale] duration-(--pui-duration-slow)",
              imgLoaded ? "scale-100 opacity-100" : "scale-[1.02] opacity-0",
            )}
          />
        </div>
      ) : null}
      <div className="flex items-center gap-2 text-xs text-pui-muted-foreground">
        <Favicon src={meta?.favicon} host={host} />
        <span className="truncate">{site}</span>
      </div>
      {status === "error" ? (
        <p className="m-0 text-sm text-pui-muted-foreground">Preview unavailable for this link.</p>
      ) : (
        <>
          <p className="m-0 line-clamp-2 font-semibold leading-snug text-pui-surface-foreground">{meta?.title ?? href}</p>
          {meta?.description ? <p className="m-0 line-clamp-3 text-sm leading-relaxed text-pui-muted-foreground">{meta.description}</p> : null}
        </>
      )}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-flex w-fit items-center gap-1 rounded-pui-sm text-xs font-medium text-pui-primary-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-pui-ring"
      >
        Open {host}
        <ExternalLinkIcon aria-hidden="true" className="size-3" />
      </a>
    </motion.div>
  );
}

/**
 * A link that tells you where it goes: hover or keyboard-focus it to see the page's image, site,
 * title and description, with a skeleton while metadata loads and a quiet fallback if it fails.
 * Metadata comes from your own `fetchMeta` (an unfurl endpoint) or a static `meta`.
 */
export const LinkPreview = React.forwardRef<HTMLAnchorElement, LinkPreviewProps>(function LinkPreview(
  { href, meta, fetchMeta, openDelayMs = 400, side = "bottom", hideImage = false, cardClassName, children, ...props },
  ref,
) {
  const [open, setOpen] = React.useState(false);
  const host = hostOf(href);
  const state = useLinkMeta(href, open, meta, fetchMeta);
  return (
    <HoverCard open={open} onOpenChange={setOpen} openDelayMs={openDelayMs}>
      <HoverCardTrigger ref={ref} href={href} {...props}>
        {children ?? host}
      </HoverCardTrigger>
      <HoverCardContent side={side} className={cn("w-80 p-3", cardClassName)}>
        <Card href={href} host={host} status={state.status} meta={state.meta} hideImage={hideImage} />
      </HoverCardContent>
    </HoverCard>
  );
});
