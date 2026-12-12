"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { useIsomorphicLayoutEffect } from "../lib/use-latest-ref";
import { blockReset } from "../lib/styles";

export interface TruncateMiddleProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The full text: a file name, path, hash, email or URL. */
  text: string;
  /** Characters kept after the ellipsis. Default: the file extension plus a few characters. */
  endChars?: number;
  /** Fixed character budget. Without it the text is fitted to the available width. */
  maxChars?: number;
  /** Default "…". */
  ellipsis?: string;
}

function defaultTail(text: string, keep: number): number {
  const dot = text.lastIndexOf(".");
  const ext = dot > 0 && text.length - dot <= 8 ? text.length - dot : 0;
  return Math.max(Math.ceil(keep * 0.4), ext + 4);
}

/**
 * Shortens text in the middle so both ends stay readable ("quarterly-rep…final-v3.pdf").
 * Keeps at most `maxChars` characters (ellipsis included) and `endChars` after the ellipsis.
 */
export function middleEllipsis(text: string, maxChars: number, endChars?: number, ellipsis = "…"): string {
  if (text.length <= maxChars) return text;
  const keep = Math.max(2, maxChars - ellipsis.length);
  const tail = Math.min(keep - 1, Math.max(1, endChars ?? defaultTail(text, keep)));
  return `${text.slice(0, keep - tail).trimEnd()}${ellipsis}${text.slice(text.length - tail).trimStart()}`;
}

/**
 * Middle truncation for file names, paths and IDs: fills its container's width (re-measured on resize) while
 * keeping the start and the extension visible. Screen readers and copy-paste get the full text, and
 * a title shows it on hover when it was shortened.
 */
export const TruncateMiddle = React.forwardRef<HTMLSpanElement, TruncateMiddleProps>(function TruncateMiddle(
  { text, endChars, maxChars, ellipsis = "…", className, onCopy, title, ...props },
  ref,
) {
  const rootRef = React.useRef<HTMLSpanElement>(null);
  const probeRef = React.useRef<HTMLSpanElement>(null);
  const merged = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const [fit, setFit] = React.useState<number | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (maxChars !== undefined) return;
    const root = rootRef.current;
    const probe = probeRef.current;
    if (!root || !probe) return;
    const measure = () => {
      const width = root.clientWidth;
      probe.textContent = text;
      if (width === 0 || probe.offsetWidth <= width) {
        setFit(null);
        return;
      }
      let lo = 2;
      let hi = text.length - 1;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        probe.textContent = middleEllipsis(text, mid, endChars, ellipsis);
        if (probe.offsetWidth <= width) lo = mid;
        else hi = mid - 1;
      }
      setFit(lo);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [text, endChars, ellipsis, maxChars]);

  const budget = maxChars ?? fit;
  const shown = budget === null ? text : middleEllipsis(text, budget, endChars, ellipsis);
  const truncated = shown !== text;

  return (
    <span
      ref={merged}
      title={title ?? (truncated ? text : undefined)}
      data-truncated={truncated ? "" : undefined}
      {...props}
      onCopy={(event) => {
        onCopy?.(event);
        if (event.defaultPrevented || !truncated) return;
        const selection = window.getSelection();
        if (!selection || !rootRef.current || !selection.containsNode(rootRef.current, true)) return;
        if (selection.toString().replace(/\s/g, "") !== shown.replace(/\s/g, "")) return;
        event.clipboardData.setData("text/plain", text);
        event.preventDefault();
      }}
      className={cn(blockReset, "relative block w-full min-w-0 overflow-hidden whitespace-nowrap", className)}
    >
      <span aria-hidden={truncated ? "true" : undefined} className={cn(blockReset, budget === null && "block overflow-hidden text-ellipsis")}>
        {shown}
      </span>
      {truncated ? <span className={cn(blockReset, "sr-only")}>{text}</span> : null}
      <span
        ref={probeRef}
        aria-hidden="true"
        className={cn(blockReset, "pointer-events-none invisible absolute top-0 left-0 whitespace-nowrap")}
      />
    </span>
  );
});
