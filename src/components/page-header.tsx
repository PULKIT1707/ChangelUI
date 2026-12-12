"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { ChevronLeftIcon, ChevronRightIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PageHeaderCrumb {
  label: React.ReactNode;
  href?: string;
}

export interface PageHeaderTab {
  id: string;
  label: React.ReactNode;
  /** Small count badge, e.g. open issues. */
  count?: number;
  /** Renders the tab as a link. */
  href?: string;
}

export interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** The last crumb is the current page. Below the sm breakpoint they collapse to a Back link. */
  breadcrumbs?: PageHeaderCrumb[];
  /** Leading avatar, logo or icon. */
  media?: React.ReactNode;
  /** Badges or status shown beside the title. */
  meta?: React.ReactNode;
  /** Buttons on the right; they wrap under the title on narrow screens. */
  actions?: React.ReactNode;
  tabs?: PageHeaderTab[];
  activeTab?: string;
  defaultTab?: string;
  onTabChange?: (id: string) => void;
  /** Sticks to the top and condenses (smaller title, no description) once scrolled. */
  sticky?: boolean;
  /** Heading element for the title. Default "h1". */
  titleAs?: "h1" | "h2" | "h3";
}

/**
 * Page header for app screens: breadcrumbs that become a Back link on phones, title with media
 * and status, actions that wrap instead of overflowing, section tabs with counts and a sliding
 * indicator, and an optional sticky mode that condenses once the page scrolls.
 */
export const PageHeader = React.forwardRef<HTMLElement, PageHeaderProps>(function PageHeader(
  {
    title,
    description,
    breadcrumbs,
    media,
    meta,
    actions,
    tabs,
    activeTab,
    defaultTab,
    onTabChange,
    sticky = false,
    titleAs: Heading = "h1",
    className,
    ...props
  },
  ref,
) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [tab, setTab] = useControllableState({
    value: activeTab,
    defaultValue: defaultTab ?? tabs?.[0]?.id ?? "",
    onChange: onTabChange,
    name: "activeTab",
  });
  const sentinel = React.useRef<HTMLSpanElement>(null);
  const [stuck, setStuck] = React.useState(false);

  React.useEffect(() => {
    const el = sentinel.current;
    if (!sticky || !el || typeof IntersectionObserver === "undefined") return;
    // Watch against the nearest scrolling ancestor so it also works inside panels.
    let root: HTMLElement | null = el.parentElement;
    while (root && !/(auto|scroll)/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
    const io = new IntersectionObserver(([entry]) => setStuck(!entry?.isIntersecting), { root, threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [sticky]);

  const crumbs = breadcrumbs ?? [];
  const parent = [...crumbs.slice(0, -1)].reverse().find((c) => c.href);
  const condensed = sticky && stuck;

  return (
    <>
      {sticky ? <span ref={sentinel} aria-hidden="true" className="block h-px w-full" /> : null}
      <header
        ref={ref}
        data-stuck={condensed ? "" : undefined}
        {...props}
        className={cn(
          blockReset,
          "flex w-full flex-col gap-4 bg-pui-background text-pui-foreground",
          sticky && "sticky top-0 z-10 transition-shadow duration-(--pui-duration-fast)",
          condensed && "shadow-pui-sm",
          !tabs?.length && "pb-4",
          sticky && "pt-3",
          className,
        )}
      >
        {crumbs.length ? (
          <>
            <nav aria-label="Breadcrumb" className="hidden sm:block">
              <ol className={cn(listReset, "flex flex-wrap items-center gap-1 text-sm text-pui-muted-foreground")}>
                {crumbs.map((c, i) => {
                  const last = i === crumbs.length - 1;
                  return (
                    <li key={i} className="inline-flex items-center gap-1">
                      {last || !c.href ? (
                        <span aria-current={last ? "page" : undefined} className={cn(last && "font-medium text-pui-foreground")}>
                          {c.label}
                        </span>
                      ) : (
                        <a href={c.href} className={cn(focusRing, "rounded-pui-sm text-inherit no-underline hover:text-pui-foreground")}>
                          {c.label}
                        </a>
                      )}
                      {last ? null : <ChevronRightIcon aria-hidden="true" className="size-3.5 opacity-60" />}
                    </li>
                  );
                })}
              </ol>
            </nav>
            {parent ? (
              <a
                href={parent.href}
                className={cn(focusRing, "inline-flex w-fit items-center gap-1 rounded-pui-sm text-sm text-pui-muted-foreground no-underline hover:text-pui-foreground sm:hidden")}
              >
                <ChevronLeftIcon aria-hidden="true" className="size-4" />
                Back to {parent.label}
              </a>
            ) : null}
          </>
        ) : null}
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            {media ? <div className={cn("shrink-0 transition-transform duration-(--pui-duration-fast)", condensed && "scale-90")}>{media}</div> : null}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <Heading
                  id={`${id}-title`}
                  className={cn(
                    "m-0 min-w-0 truncate font-semibold tracking-tight text-pui-foreground transition-[font-size] duration-(--pui-duration-fast)",
                    condensed ? "text-lg" : "text-2xl",
                  )}
                >
                  {title}
                </Heading>
                {meta ? <div className="flex flex-wrap items-center gap-1.5">{meta}</div> : null}
              </div>
              <AnimatePresence initial={false}>
                {description && !condensed ? (
                  <motion.p
                    key="desc"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    animate={reduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: reduced ? 0 : 0.18 }}
                    className="m-0 mt-1 overflow-hidden text-sm text-pui-muted-foreground"
                  >
                    {description}
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        {tabs?.length ? (
          <nav aria-labelledby={`${id}-title`} className="-mb-px overflow-x-auto border-b border-pui-border">
            <ul className={cn(listReset, "flex gap-1")}>
              {tabs.map((t) => {
                const active = t.id === tab;
                const inner = (
                  <>
                    {t.label}
                    {t.count !== undefined ? (
                      <span
                        className={cn(
                          "rounded-pui-full px-1.5 text-xs tabular-nums leading-5",
                          active ? "bg-pui-primary/15 text-pui-primary-text" : "bg-pui-muted text-pui-muted-foreground",
                        )}
                      >
                        {t.count}
                      </span>
                    ) : null}
                    {active ? (
                      <motion.span
                        layoutId={`${id}-tab`}
                        transition={reduced ? { duration: 0 } : springs.snappy}
                        className="absolute inset-x-2 -bottom-px h-0.5 rounded-pui-full bg-pui-primary"
                      />
                    ) : null}
                  </>
                );
                const cls = cn(
                  controlReset,
                  "relative inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-t-pui-sm px-3 text-sm font-medium no-underline transition-colors duration-(--pui-duration-fast) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-pui-ring",
                  active ? "text-pui-foreground" : "text-pui-muted-foreground hover:text-pui-foreground",
                );
                return (
                  <li key={t.id}>
                    {t.href ? (
                      <a href={t.href} aria-current={active ? "page" : undefined} onClick={() => setTab(t.id)} className={cls}>
                        {inner}
                      </a>
                    ) : (
                      <button type="button" aria-current={active ? "page" : undefined} onClick={() => setTab(t.id)} className={cls}>
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}
      </header>
    </>
  );
});
