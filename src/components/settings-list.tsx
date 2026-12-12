"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronRightIcon, SearchIcon, XIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type SettingsIconTone = "primary" | "success" | "warning" | "danger" | "info" | "neutral";

interface SettingsRowBase {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  /** Colour of the rounded icon tile. Default "neutral". */
  iconTone?: SettingsIconTone;
  /** Extra words search should match, e.g. ["dark mode"] for Appearance. */
  keywords?: string[];
  disabled?: boolean;
}

export type SettingsRow = SettingsRowBase &
  (
    | { type: "switch"; checked: boolean; onCheckedChange: (checked: boolean) => void }
    | { type: "link"; href?: string; onSelect?: () => void; value?: React.ReactNode }
    | { type: "value"; value: React.ReactNode }
    | { type: "button"; onSelect: () => void; destructive?: boolean }
  );

export interface SettingsSection {
  id: string;
  title?: string;
  /** Note under the group, e.g. what a switch affects. */
  footer?: React.ReactNode;
  rows: SettingsRow[];
}

export interface SettingsListProps extends React.HTMLAttributes<HTMLDivElement> {
  sections: SettingsSection[];
  /** Adds a search field that filters rows across every section. */
  searchable?: boolean;
  /** Default "Search settings". */
  searchPlaceholder?: string;
}

const toneClass: Record<SettingsIconTone, string> = {
  primary: "bg-pui-primary text-pui-primary-foreground",
  success: "bg-pui-success text-pui-success-foreground",
  warning: "bg-pui-warning text-pui-warning-foreground",
  danger: "bg-pui-danger text-pui-danger-foreground",
  info: "bg-pui-info text-pui-info-foreground",
  neutral: "bg-pui-muted-foreground text-pui-background",
};

function fold(s: string) {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const at = fold(text).indexOf(fold(query));
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-[2px] bg-pui-highlight text-inherit">{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  );
}

function matches(row: SettingsRow, q: string) {
  if (!q) return true;
  const hay = fold([row.label, row.description ?? "", ...(row.keywords ?? [])].join(" "));
  return fold(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

/**
 * Grouped settings list in the mobile inset style: icon tiles, switches, values and drill-in rows
 * with group footers, plus a search that filters across every group, highlights the match and
 * matches synonyms you supply. Each switch is labelled by its row, so tapping the text toggles it.
 */
export const SettingsList = React.forwardRef<HTMLDivElement, SettingsListProps>(function SettingsList(
  { sections, searchable = false, searchPlaceholder = "Search settings", className, ...props },
  ref,
) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [query, setQuery] = React.useState("");
  const q = query.trim();
  const visible = sections
    .map((s) => ({ ...s, rows: s.rows.filter((r) => matches(r, q)) }))
    .filter((s) => s.rows.length > 0);
  const count = visible.reduce((n, s) => n + s.rows.length, 0);

  const rowInner = (row: SettingsRow, trailing: React.ReactNode, labelId?: string) => (
    <>
      {row.icon ? (
        <span
          aria-hidden="true"
          className={cn("inline-flex size-7 shrink-0 items-center justify-center rounded-pui-md [&>svg]:size-4", toneClass[row.iconTone ?? "neutral"])}
        >
          {row.icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span id={labelId} className={cn("text-sm font-medium", row.type === "button" && row.destructive ? "text-pui-danger-text" : "text-pui-foreground")}>
          <Highlight text={row.label} query={q} />
        </span>
        {row.description ? (
          <span className="text-xs text-pui-muted-foreground">
            <Highlight text={row.description} query={q} />
          </span>
        ) : null}
      </span>
      {trailing}
    </>
  );

  const rowClass =
    "flex min-h-12 w-full items-center gap-3 px-4 py-2.5 text-inherit no-underline disabled:cursor-not-allowed disabled:opacity-50";
  const interactive =
    "cursor-pointer transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted focus-visible:bg-pui-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-pui-ring";

  const renderRow = (row: SettingsRow) => {
    const labelId = `${id}-${row.id}-label`;
    switch (row.type) {
      case "switch":
        return (
          <label htmlFor={`${id}-${row.id}`} className={cn(rowClass, !row.disabled && "cursor-pointer", row.disabled && "opacity-50")}>
            {rowInner(
              row,
              <button
                id={`${id}-${row.id}`}
                type="button"
                role="switch"
                aria-checked={row.checked}
                aria-labelledby={labelId}
                disabled={row.disabled}
                onClick={() => row.onCheckedChange(!row.checked)}
                className={cn(
                  controlReset,
                  focusRing,
                  "relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-pui-full p-0.5 transition-colors duration-(--pui-duration-fast) disabled:cursor-not-allowed",
                  row.checked ? "justify-end bg-pui-success" : "justify-start bg-pui-input",
                )}
              >
                <motion.span layout={!reduced} transition={springs.snappy} className="pointer-events-none size-5 rounded-pui-full bg-pui-background shadow-pui-sm" />
              </button>,
              labelId,
            )}
          </label>
        );
      case "value":
        return <div className={rowClass}>{rowInner(row, <span className="shrink-0 text-sm text-pui-muted-foreground">{row.value}</span>)}</div>;
      case "button":
        return (
          <button type="button" disabled={row.disabled} onClick={row.onSelect} className={cn(controlReset, rowClass, interactive)}>
            {rowInner(row, null)}
          </button>
        );
      case "link": {
        const trailing = (
          <span className="inline-flex shrink-0 items-center gap-1 text-sm text-pui-muted-foreground">
            {row.value}
            <ChevronRightIcon aria-hidden="true" className="size-4 opacity-70" />
          </span>
        );
        return row.href && !row.disabled ? (
          <a href={row.href} onClick={row.onSelect} className={cn(rowClass, interactive)}>
            {rowInner(row, trailing)}
          </a>
        ) : (
          <button type="button" disabled={row.disabled} onClick={row.onSelect} className={cn(controlReset, rowClass, interactive)}>
            {rowInner(row, trailing)}
          </button>
        );
      }
    }
  };

  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full flex-col gap-5", className)}>
      {searchable ? (
        <div role="search" className="relative">
          <SearchIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-pui-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
              }
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            aria-describedby={`${id}-count`}
            className={cn(
              controlReset,
              focusRing,
              "h-10 w-full rounded-pui-lg border border-pui-border bg-pui-surface pl-9 pr-9 text-sm text-pui-foreground placeholder:text-pui-muted-foreground [&::-webkit-search-cancel-button]:hidden",
            )}
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className={cn(controlReset, focusRing, "absolute right-2 top-1/2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-pui-full text-pui-muted-foreground hover:bg-pui-muted")}
            >
              <XIcon className="size-3.5" />
            </button>
          ) : null}
          <span id={`${id}-count`} aria-live="polite" className="sr-only">
            {q ? `${count} setting${count === 1 ? "" : "s"} found` : ""}
          </span>
        </div>
      ) : null}
      <AnimatePresence initial={false} mode="popLayout">
        {visible.map((s) => (
          <motion.section
            key={s.id}
            layout={reduced ? false : "position"}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
            transition={springs.layout}
            aria-labelledby={s.title ? `${id}-${s.id}` : undefined}
            className="flex flex-col gap-1.5"
          >
            {s.title ? (
              <h3 id={`${id}-${s.id}`} className="m-0 px-4 text-xs font-medium uppercase tracking-wide text-pui-muted-foreground">
                {s.title}
              </h3>
            ) : null}
            <ul className={cn(listReset, "overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface")}>
              {s.rows.map((row, i) => (
                <li key={row.id} className={cn(i > 0 && "border-t border-pui-border", row.icon && i > 0 && "border-t-0")}>
                  {row.icon && i > 0 ? <div aria-hidden="true" className="ml-14 border-t border-pui-border" /> : null}
                  {renderRow(row)}
                </li>
              ))}
            </ul>
            {s.footer ? <p className="m-0 px-4 text-xs text-pui-muted-foreground">{s.footer}</p> : null}
          </motion.section>
        ))}
      </AnimatePresence>
      {q && count === 0 ? (
        <p className="m-0 rounded-pui-xl border border-dashed border-pui-border px-4 py-8 text-center text-sm text-pui-muted-foreground">
          No settings match &ldquo;{q}&rdquo;.
          <button type="button" onClick={() => setQuery("")} className={cn(controlReset, focusRing, "ml-1 cursor-pointer rounded-pui-sm font-medium text-pui-primary-text hover:underline")}>
            Clear search
          </button>
        </p>
      ) : null}
    </div>
  );
});
