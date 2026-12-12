"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ArrowUpIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface TocItem {
  /** id of the heading element on the page. */
  id: string;
  label: string;
  /** Nesting depth, 1 to 3. Default 1. */
  level?: 1 | 2 | 3;
}

export interface TableOfContentsProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  items: TocItem[];
  /** Default "On this page". */
  title?: React.ReactNode;
  /** Space kept above a heading when jumping to it, e.g. a sticky header's height. Default 16. */
  offset?: number;
  /** Scroll box that contains the headings. Default: the window. */
  scrollContainer?: React.RefObject<HTMLElement | null>;
  /** Writes #id to the URL on click. Default false. */
  updateHash?: boolean;
  /** Shows a reading-progress line and a Back to top link. Default true. */
  showProgress?: boolean;
  onNavigate?: (id: string) => void;
}

/**
 * "On this page" navigation with scroll spy: the current section is marked as you read, a sliding
 * indicator follows it, links jump with an offset for sticky headers and move focus to the
 * heading, and a progress line plus Back to top appear once you're under way.
 */
export const TableOfContents = React.forwardRef<HTMLElement, TableOfContentsProps>(function TableOfContents(
  {
    items,
    title = "On this page",
    offset = 16,
    scrollContainer,
    updateHash = false,
    showProgress = true,
    onNavigate,
    className,
    ...props
  },
  ref,
) {
  const uid = React.useId();
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = React.useState(items[0]?.id ?? "");
  const [progress, setProgress] = React.useState(0);
  const ids = items.map((i) => i.id).join("|");

  React.useEffect(() => {
    const box = scrollContainer?.current ?? null;
    const target: HTMLElement | Window = box ?? window;
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = box ? box.getBoundingClientRect().top : 0;
      const scrollTop = box ? box.scrollTop : window.scrollY;
      const max = (box ? box.scrollHeight - box.clientHeight : document.documentElement.scrollHeight - window.innerHeight) || 1;
      setProgress(Math.max(0, Math.min(1, scrollTop / max)));
      const list = ids.split("|").filter(Boolean);
      let current = list[0] ?? "";
      if (scrollTop >= max - 2) current = list[list.length - 1] ?? current;
      else
        for (const id of list) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top - top <= offset + 8) current = id;
        }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    frame = requestAnimationFrame(update);
    return () => {
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ids, offset, scrollContainer]);

  const jump = (id: string, event?: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    event?.preventDefault();
    const box = scrollContainer?.current ?? null;
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    if (box) {
      box.scrollTo({ top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - offset, behavior });
    } else {
      window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - offset, behavior });
    }
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    if (updateHash) history.replaceState(null, "", `#${id}`);
    setActive(id);
    onNavigate?.(id);
  };

  const toTop = () => {
    const box = scrollContainer?.current ?? null;
    (box ?? window).scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <nav ref={ref} aria-labelledby={`${uid}-title`} {...props} className={cn(blockReset, "flex w-full flex-col gap-3 text-sm", className)}>
      <p id={`${uid}-title`} className="m-0 text-xs font-semibold uppercase tracking-wide text-pui-muted-foreground">
        {title}
      </p>
      <div className="relative">
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-pui-border" />
        {showProgress ? (
          <motion.span
            aria-hidden="true"
            className="absolute left-0 top-0 w-px origin-top bg-pui-primary/40"
            style={{ height: "100%", scaleY: progress }}
          />
        ) : null}
        <ul className={cn(listReset, "flex flex-col")}>
          {items.map((item) => {
            const on = item.id === active;
            const level = item.level ?? 1;
            return (
              <li key={item.id} className="relative">
                {on ? (
                  <motion.span
                    layoutId={`${uid}-ind`}
                    transition={reduced ? { duration: 0 } : springs.snappy}
                    className="absolute inset-y-1 left-0 w-0.5 rounded-pui-full bg-pui-primary"
                  />
                ) : null}
                <a
                  href={`#${item.id}`}
                  aria-current={on ? "location" : undefined}
                  onClick={(e) => jump(item.id, e)}
                  className={cn(
                    focusRing,
                    "block rounded-pui-sm py-1.5 pr-2 leading-snug no-underline transition-colors duration-(--pui-duration-fast)",
                    level === 1 && "pl-4",
                    level === 2 && "pl-7",
                    level === 3 && "pl-10 text-xs",
                    on ? "font-medium text-pui-foreground" : "text-pui-muted-foreground hover:text-pui-foreground",
                  )}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      {showProgress ? (
        <motion.button
          type="button"
          onClick={toTop}
          initial={false}
          animate={{ opacity: progress > 0.15 ? 1 : 0, y: progress > 0.15 || reduced ? 0 : 4 }}
          transition={{ duration: reduced ? 0 : 0.18 }}
          tabIndex={progress > 0.15 ? 0 : -1}
          aria-hidden={progress > 0.15 ? undefined : true}
          className={cn(
            controlReset,
            focusRing,
            "inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-pui-sm text-xs font-medium text-pui-muted-foreground hover:text-pui-foreground",
            progress <= 0.15 && "pointer-events-none",
          )}
        >
          <ArrowUpIcon aria-hidden="true" className="size-3.5" />
          Back to top · {Math.round(progress * 100)}%
        </motion.button>
      ) : null}
    </nav>
  );
});
