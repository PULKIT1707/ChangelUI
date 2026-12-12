"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { ChevronDownIcon, PencilIcon, RotateCcwIcon } from "../lib/icons";
import { djb2 } from "../lib/ids";
import { easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useIsClient } from "../lib/use-is-client";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Switch } from "./switch";

export interface DocVersion {
  id: string;
  date: Date | string | number;
  author: { name: string; color?: string };
  /** Named versions ("Sent to legal") stay visible under "Only named". */
  name?: string;
  /** One line about what changed. */
  summary?: string;
}

export interface VersionHistoryProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "defaultValue" | "onChange"> {
  versions: DocVersion[];
  /** The live version: badged and never restorable. Default: the newest. */
  currentId?: string;
  /** Selected (previewed) version id. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Shows Restore on the selected version, behind a confirm step. May return a promise. */
  onRestore?: (id: string) => void | Promise<unknown>;
  /** Shows Name version / Rename on the selected version. */
  onRename?: (id: string, name: string) => void;
  /** Fold back-to-back unnamed versions by one author (within 30 minutes) into "+N edits". Default true. */
  foldBursts?: boolean;
  /** Start with "Only named versions" on. Default false. */
  defaultOnlyNamed?: boolean;
  /** Freeze "Today" and "Yesterday" (tests, demos). Default: the client clock. */
  now?: Date;
  /** BCP 47 locale. Default: the reader's. */
  locale?: string;
  /** Default "Version history". */
  title?: string;
  /** Override any label. */
  labels?: Partial<Record<
    "onlyNamed" | "current" | "today" | "yesterday" | "more" | "less" | "restore" | "confirm" | "cancel" | "name" | "rename" | "namePlaceholder" | "empty",
    string
  >>;
}

const defaultLabels = {
  onlyNamed: "Only named versions",
  current: "Current version",
  today: "Today",
  yesterday: "Yesterday",
  more: "{count} more edits",
  less: "Hide edits",
  restore: "Restore this version",
  confirm: "Restore? The current version stays in history.",
  cancel: "Cancel",
  name: "Name version",
  rename: "Rename",
  namePlaceholder: "e.g. Sent for review",
  empty: "No named versions yet.",
};

const PALETTE = ["--pui-chart-1", "--pui-chart-2", "--pui-chart-4", "--pui-chart-5", "--pui-chart-6", "--pui-chart-3"];
const BURST_MS = 30 * 60_000;
const toDate = (d: DocVersion["date"]) => (d instanceof Date ? d : new Date(d));
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

type Row = { version: DocVersion; date: Date; followers: { version: DocVersion; date: Date }[] };

/**
 * A document's version history: versions grouped under Today, Yesterday and dates, author dots,
 * named versions with an "Only named" filter, autosave bursts by one person folded into
 * "+N edits", select to preview, inline naming and Restore behind a confirm step.
 */
export const VersionHistory = React.forwardRef<HTMLDivElement, VersionHistoryProps>(function VersionHistory(
  {
    versions,
    currentId: currentProp,
    value,
    defaultValue,
    onValueChange,
    onRestore,
    onRename,
    foldBursts = true,
    defaultOnlyNamed = false,
    now: nowProp,
    locale,
    title = "Version history",
    labels,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaultLabels, ...labels };
  const isClient = useIsClient();
  const headingId = React.useId();
  const sorted = React.useMemo(
    () => versions.map((v) => ({ version: v, date: toDate(v.date) })).sort((a, b) => b.date.getTime() - a.date.getTime()),
    [versions],
  );
  const currentId = currentProp ?? sorted[0]?.version.id;
  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? currentId ?? "",
    onChange: onValueChange,
  });
  const [onlyNamed, setOnlyNamed] = React.useState(defaultOnlyNamed);
  const [openBursts, setOpenBursts] = React.useState<Set<string>>(() => new Set());
  const [confirming, setConfirming] = React.useState(false);
  const [naming, setNaming] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const groups = React.useMemo(() => {
    const list = onlyNamed ? sorted.filter((s) => s.version.name || s.version.id === currentId) : sorted;
    const out: { key: string; date: Date; rows: Row[] }[] = [];
    for (const item of list) {
      const key = dayKey(item.date);
      let group = out[out.length - 1];
      if (!group || group.key !== key) {
        group = { key, date: item.date, rows: [] };
        out.push(group);
      }
      const last = group.rows[group.rows.length - 1];
      const tail = last ? (last.followers[last.followers.length - 1] ?? last) : null;
      const joins =
        foldBursts &&
        !!last &&
        !!tail &&
        !item.version.name &&
        !last.version.name &&
        item.version.id !== currentId &&
        last.version.id !== currentId &&
        last.version.author.name === item.version.author.name &&
        tail.date.getTime() - item.date.getTime() <= BURST_MS;
      if (joins && last) last.followers.push(item);
      else group.rows.push({ ...item, followers: [] });
    }
    return out;
  }, [sorted, onlyNamed, foldBursts, currentId]);

  const now = nowProp ?? (isClient ? new Date() : null);
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const dayFmt = new Intl.DateTimeFormat(locale, { weekday: "long", month: "short", day: "numeric" });
  const dayLabel = (d: Date) => {
    if (now) {
      if (dayKey(d) === dayKey(now)) return text.today;
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      if (dayKey(d) === dayKey(y)) return text.yesterday;
    }
    return dayFmt.format(d);
  };

  const choose = (id: string) => {
    setSelected(id);
    setConfirming(false);
    setNaming(null);
  };
  const restore = async (id: string) => {
    if (!onRestore) return;
    setBusy(true);
    try {
      await onRestore(id);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };
  const saveName = (id: string) => {
    const clean = draft.trim();
    if (clean) onRename?.(id, clean);
    setNaming(null);
  };

  const renderVersion = ({ version, date }: { version: DocVersion; date: Date }, follower: boolean, burst?: Row) => {
    const isSelected = version.id === selected;
    const isCurrent = version.id === currentId;
    const color = version.author.color ?? `var(${PALETTE[djb2(version.author.name) % PALETTE.length]})`;
    const burstOpen = burst ? openBursts.has(burst.version.id) : false;
    return (
      <motion.li
        key={version.id}
        layout={reduced ? false : "position"}
        initial={reduced ? false : { opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
        transition={{ duration: 0.18, ease: easings.out }}
        data-selected={isSelected ? "" : undefined}
        className={cn(blockReset, "relative", follower && "ms-4 border-s border-pui-border ps-2")}
      >
        {isSelected ? (
          <motion.span
            aria-hidden="true"
            layoutId={reduced ? undefined : `${headingId}-sel`}
            transition={springs.layout}
            className={cn(blockReset, "absolute inset-0 rounded-pui-md bg-pui-primary/10 ring-1 ring-pui-primary/30")}
          />
        ) : null}
        <button
          type="button"
          aria-current={isSelected ? "true" : undefined}
          onClick={() => choose(version.id)}
          className={cn(
            controlReset,
            focusRing,
            "relative flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-pui-md px-3 py-2 text-start focus-visible:outline-offset-0",
            !isSelected && "hover:bg-pui-muted/70",
          )}
        >
          <span className={cn(blockReset, "flex w-full items-center gap-2")}>
            <span className={cn(blockReset, "min-w-0 flex-1 truncate text-sm font-semibold text-pui-surface-foreground")}>
              {version.name ?? time.format(date)}
            </span>
            {isCurrent ? (
              <span className={cn(blockReset, "shrink-0 rounded-pui-full bg-pui-success/15 px-2 text-[0.65rem] font-semibold leading-5 text-pui-success-text")}>
                {text.current}
              </span>
            ) : null}
          </span>
          {version.name ? <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{time.format(date)}</span> : null}
          <span className={cn(blockReset, "flex items-center gap-1.5 text-xs text-pui-muted-foreground")}>
            <span aria-hidden="true" className={cn(blockReset, "size-2 shrink-0 rounded-pui-full")} style={{ background: color }} />
            {version.author.name}
          </span>
          {version.summary ? <span className={cn(blockReset, "line-clamp-2 text-xs text-pui-muted-foreground")}>{version.summary}</span> : null}
        </button>
        {burst && burst.followers.length ? (
          <button
            type="button"
            aria-expanded={burstOpen}
            onClick={() =>
              setOpenBursts((s) => {
                const next = new Set(s);
                if (next.has(burst.version.id)) next.delete(burst.version.id);
                else next.add(burst.version.id);
                return next;
              })
            }
            className={cn(
              controlReset,
              focusRing,
              "relative ms-3 mb-1 inline-flex cursor-pointer items-center gap-1 rounded-pui-sm px-1 text-xs font-medium text-pui-primary-text hover:underline",
            )}
          >
            <ChevronDownIcon aria-hidden="true" className={cn("size-3.5 transition-transform duration-(--pui-duration-base)", burstOpen && "rotate-180")} />
            {burstOpen ? text.less : text.more.replace("{count}", String(burst.followers.length))}
          </button>
        ) : null}
        <AnimatePresence initial={false}>
          {isSelected && !isCurrent && (onRestore || onRename) ? (
            <motion.div
              key="actions"
              initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: easings.out }}
              className={cn(blockReset, "relative overflow-hidden")}
            >
              <div className={cn(blockReset, "flex flex-wrap items-center gap-2 px-3 pb-2.5 pt-0.5")}>
                {naming === version.id ? (
                  <form
                    className={cn(blockReset, "flex w-full items-center gap-2")}
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveName(version.id);
                    }}
                  >
                    <input
                      // The field appears because the user asked to name this version.
                      // eslint-disable-next-line jsx-a11y/no-autofocus
                      autoFocus
                      aria-label={text.name}
                      value={draft}
                      placeholder={text.namePlaceholder}
                      maxLength={80}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          e.preventDefault();
                          setNaming(null);
                        }
                      }}
                      className={cn(
                        controlReset,
                        focusRing,
                        "h-8 min-w-0 flex-1 rounded-pui-md border border-pui-input bg-pui-background px-2 text-sm text-pui-foreground placeholder:text-pui-muted-foreground focus-visible:outline-offset-0",
                      )}
                    />
                    <Button size="sm" type="submit" disabled={!draft.trim()}>
                      {text.rename}
                    </Button>
                  </form>
                ) : confirming ? (
                  <>
                    <span className={cn(blockReset, "w-full text-xs text-pui-surface-foreground")}>{text.confirm}</span>
                    <Button size="sm" disabled={busy} onClick={() => void restore(version.id)}>
                      {text.restore}
                    </Button>
                    <Button size="sm" variant="ghost" tone="neutral" disabled={busy} onClick={() => setConfirming(false)}>
                      {text.cancel}
                    </Button>
                  </>
                ) : (
                  <>
                    {onRestore ? (
                      <Button size="sm" leadingIcon={<RotateCcwIcon aria-hidden="true" />} onClick={() => setConfirming(true)}>
                        {text.restore}
                      </Button>
                    ) : null}
                    {onRename ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        tone="neutral"
                        leadingIcon={<PencilIcon aria-hidden="true" />}
                        onClick={() => {
                          setDraft(version.name ?? "");
                          setNaming(version.id);
                        }}
                      >
                        {version.name ? text.rename : text.name}
                      </Button>
                    ) : null}
                  </>
                )}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.li>
    );
  };

  return (
    <div
      ref={ref}
      role="region"
      aria-labelledby={headingId}
      {...props}
      className={cn(
        blockReset,
        "flex w-full max-w-sm flex-col rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-sm",
        className,
      )}
    >
      <div className={cn(blockReset, "flex flex-col gap-2 border-b border-pui-border px-4 py-3")}>
        <h3 id={headingId} className={cn(blockReset, "text-base font-semibold")}>
          {title}
        </h3>
        <label className={cn(blockReset, "flex cursor-pointer items-center justify-between gap-3 text-sm text-pui-muted-foreground")}>
          {text.onlyNamed}
          <Switch size="sm" checked={onlyNamed} onCheckedChange={setOnlyNamed} />
        </label>
      </div>
      <div className={cn(blockReset, "flex max-h-[28rem] flex-col gap-3 overflow-y-auto p-2")}>
        {groups.length === 0 ? (
          <p className={cn(blockReset, "px-3 py-6 text-center text-sm text-pui-muted-foreground")}>{text.empty}</p>
        ) : (
          groups.map((g) => (
            <section key={g.key} aria-label={dayLabel(g.date)} className={cn(blockReset)}>
              <h4 aria-hidden="true" className={cn(blockReset, "px-3 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-pui-muted-foreground")}>
                {dayLabel(g.date)}
              </h4>
              <ol className={cn(listReset, "flex flex-col gap-0.5")}>
                <AnimatePresence initial={false}>
                  {g.rows.flatMap((row) => [
                    renderVersion(row, false, row),
                    ...(openBursts.has(row.version.id) ? row.followers.map((f) => renderVersion(f, true)) : []),
                  ])}
                </AnimatePresence>
              </ol>
            </section>
          ))
        )}
      </div>
    </div>
  );
});
