"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { RotateCwIcon, SparklesIcon } from "../lib/icons";
import { easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface PromptSuggestionGroup {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Prompts. Wrap fill-in parts in square brackets: "Summarize [paste a link] in 3 bullets". */
  suggestions: string[];
}
export interface PromptSuggestionPick {
  /** The prompt with brackets removed, ready for the composer. */
  text: string;
  /** Range of the first fill-in part in `text`, so the composer can select it. */
  slot?: { start: number; end: number };
  group: string;
}
export interface PromptSuggestionsProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "title"> {
  groups: PromptSuggestionGroup[];
  onPick?: (text: string, pick: PromptSuggestionPick) => void;
  /** Suggestions shown at once; "More ideas" pages through the rest. Default 4. */
  limit?: number;
  /** Initially selected group id. Default the first group. */
  defaultGroup?: string;
  /** Heading above the tabs. Pass null to hide it. Default "Try asking". */
  title?: React.ReactNode;
  labels?: Partial<Record<"more" | "groups", string>>;
}
const defaultLabels = { more: "More ideas", groups: "Suggestion topics" };
type Part = { text: string; slot: boolean };
function parsePrompt(prompt: string): Part[] {
  const parts: Part[] = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0;
  for (let m = re.exec(prompt); m; m = re.exec(prompt)) {
    if (m.index > last) parts.push({ text: prompt.slice(last, m.index), slot: false });
    parts.push({ text: m[1] ?? "", slot: true });
    last = m.index + m[0].length;
  }
  if (last < prompt.length) parts.push({ text: prompt.slice(last), slot: false });
  return parts;
}
/** Strips the brackets and returns the plain text plus the first fill-in range. */
function resolvePrompt(prompt: string): { text: string; slot?: { start: number; end: number } } {
  let text = "";
  let slot: { start: number; end: number } | undefined;
  for (const part of parsePrompt(prompt)) {
    if (part.slot && !slot) slot = { start: text.length, end: text.length + part.text.length };
    text += part.text;
  }
  return slot ? { text, slot } : { text };
}
/**
 * Starter prompts for an empty AI chat: topic tabs, a short page of suggestion cards with
 * highlighted fill-in parts, and "More ideas" to page through the rest. Picking one hands the
 * composer clean text plus the range of the first fill-in, so it can be selected for typing.
 */
export const PromptSuggestions = React.forwardRef<HTMLDivElement, PromptSuggestionsProps>(function PromptSuggestions(
  { groups, onPick, limit = 4, defaultGroup, title = "Try asking", labels, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaultLabels, ...labels };
  const baseId = React.useId();
  const [groupId, setGroupId] = React.useState(defaultGroup ?? groups[0]?.id);
  const [page, setPage] = React.useState(0);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const active = groups.find((g) => g.id === groupId) ?? groups[0];
  const all = active?.suggestions ?? [];
  const per = Math.max(1, limit);
  const pages = Math.max(1, Math.ceil(all.length / per));
  const current = page % pages;
  const shown = all.slice(current * per, current * per + per);
  const select = (id: string) => {
    setGroupId(id);
    setPage(0);
  };
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const n = groups.length;
    const next =
      e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    const g = groups[next];
    if (!g) return;
    select(g.id);
    tabRefs.current[next]?.focus();
  };
  const panelId = `${baseId}-panel`;
  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full max-w-2xl flex-col gap-3", className)}>
      {title !== null ? (
        <p className={cn(blockReset, "flex items-center gap-2 text-sm font-medium text-pui-muted-foreground")}>
          <SparklesIcon aria-hidden="true" className="size-4 text-pui-primary" />
          {title}
        </p>
      ) : null}
      {groups.length > 1 ? (
        <div role="tablist" aria-label={text.groups} className={cn(blockReset, "flex flex-wrap gap-1.5")}>
          {groups.map((g, i) => {
            const selected = g.id === active?.id;
            return (
              <button
                key={g.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${g.id}`}
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(g.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cn(
                  controlReset,
                  focusRing,
                  "relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-full px-3 text-sm font-medium transition-colors duration-(--pui-duration-fast)",
                  selected ? "text-pui-primary-foreground" : "text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId={reduced ? undefined : `${baseId}-pill`}
                    transition={springs.snappy}
                    aria-hidden="true"
                    className={cn(blockReset, "absolute inset-0 rounded-pui-full bg-pui-primary")}
                  />
                ) : null}
                {g.icon ? <span aria-hidden="true" className="relative inline-flex size-4 [&>svg]:size-4">{g.icon}</span> : null}
                <span className="relative">{g.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      <div
        id={panelId}
        role={groups.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={groups.length > 1 && active ? `${baseId}-tab-${active.id}` : undefined}
      >
        <ul aria-label={groups.length > 1 ? undefined : active?.label} className={cn(listReset, "grid gap-2 sm:grid-cols-2")}>
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((s, i) => (
              <motion.li
                key={`${active?.id}-${current}-${s}`}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={reduced ? { duration: 0.12 } : { duration: 0.28, ease: easings.out, delay: i * 0.04 }}
                className={cn(blockReset, "flex")}
              >
                <button
                  type="button"
                  onClick={() => {
                    const r = resolvePrompt(s);
                    onPick?.(r.text, { ...r, group: active?.id ?? "" });
                  }}
                  className={cn(
                    controlReset,
                    focusRing,
                    "group w-full cursor-pointer rounded-pui-lg border border-pui-border bg-pui-surface px-3.5 py-3 text-start text-sm leading-snug text-pui-surface-foreground shadow-pui-sm transition-[border-color,background-color,transform] duration-(--pui-duration-fast) hover:-translate-y-px hover:border-pui-primary/50 hover:bg-pui-muted/40 motion-reduce:hover:translate-y-0",
                  )}
                >
                  {parsePrompt(s).map((part, j) =>
                    part.slot ? (
                      <span
                        key={j}
                        className={cn(
                          blockReset,
                          "rounded-pui-sm border border-dashed border-pui-primary/50 bg-pui-primary/10 px-1 text-pui-primary",
                        )}
                      >
                        {part.text}
                      </span>
                    ) : (
                      <React.Fragment key={j}>{part.text}</React.Fragment>
                    ),
                  )}
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
      {pages > 1 ? (
        <button
          type="button"
          onClick={() => setPage((p) => p + 1)}
          className={cn(
            controlReset,
            focusRing,
            "inline-flex h-8 cursor-pointer items-center gap-1.5 self-start rounded-pui-md px-2 text-sm font-medium text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground",
          )}
        >
          <motion.span
            aria-hidden="true"
            key={current}
            initial={reduced ? false : { rotate: -180 }}
            animate={{ rotate: 0 }}
            transition={springs.snappy}
            className="inline-flex"
          >
            <RotateCwIcon className="size-4" />
          </motion.span>
          {text.more}
          <span className={cn(blockReset, "text-xs tabular-nums")}>
            {current + 1}/{pages}
          </span>
        </button>
      ) : null}
    </div>
  );
});
