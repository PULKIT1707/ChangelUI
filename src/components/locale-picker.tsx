"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, SearchIcon } from "../lib/icons";
import { toIdPart } from "../lib/ids";
import { easings } from "../lib/motion";
import { blockReset, controlReset, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface LocalePickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** BCP 47 tags to offer, e.g. ["en-US", "de-DE", "ja-JP"]. */
  locales: readonly string[];
  /** Selected tag (controlled). */
  value?: string;
  /** Initial tag when uncontrolled. Default: the first locale. */
  defaultValue?: string;
  onValueChange?: (locale: string) => void;
  /** Locale used for the secondary (translated) names. Default "en". */
  displayLocale?: string;
  /** Show a live preview of how dates, numbers and money look in the selected locale. Default true. */
  preview?: boolean;
  /** Currency for the money preview. Default "USD". */
  currency?: string;
  /** Instant used by the date preview (fixed, so server and client agree). Default 2026-03-14 15:30 UTC. */
  sampleDate?: Date | string | number;
  /** Accessible name for the list. Default "Language and region". */
  label?: string;
  /** Placeholder of the filter field. Default "Search languages". */
  searchPlaceholder?: string;
  /** Text when the filter matches nothing. */
  emptyText?: string;
}

export interface LocaleInfo {
  tag: string;
  /** The language's name in itself ("Deutsch (Deutschland)"). */
  nativeName: string;
  /** The name in the display locale ("German (Germany)"). */
  name: string;
  /** Text direction of the locale. */
  dir: "ltr" | "rtl";
}

const rtlLanguages = new Set(["ar", "fa", "he", "ur", "ps", "dv", "yi", "ckb"]);

function displayName(tag: string, inLocale: string): string {
  try {
    const names = new Intl.DisplayNames([inLocale], { type: "language" });
    return names.of(tag) ?? tag;
  } catch {
    return tag;
  }
}

/** Native and translated names plus direction for a BCP 47 tag, from Intl only. */
export function describeLocale(tag: string, displayLocale = "en"): LocaleInfo {
  const language = tag.split("-")[0]?.toLowerCase() ?? tag;
  const native = displayName(tag, tag);
  return {
    tag,
    nativeName: native.charAt(0).toLocaleUpperCase(tag) + native.slice(1),
    name: displayName(tag, displayLocale),
    dir: rtlLanguages.has(language) ? "rtl" : "ltr",
  };
}

function formatPreview(tag: string, date: Date, currency: string) {
  try {
    return {
      date: new Intl.DateTimeFormat(tag, { dateStyle: "full", timeStyle: "short", timeZone: "UTC" }).format(date),
      number: new Intl.NumberFormat(tag).format(1234567.891),
      money: new Intl.NumberFormat(tag, { style: "currency", currency }).format(4280.5),
    };
  } catch {
    return null;
  }
}

const defaultSample = Date.UTC(2026, 2, 14, 15, 30);

/**
 * Language and region picker that names each locale in its own language (so people find theirs
 * even when the UI is in a language they can't read), filters by native or translated name or
 * tag, and previews how dates, numbers and money will look before you commit. Intl only.
 */
export const LocalePicker = React.forwardRef<HTMLDivElement, LocalePickerProps>(function LocalePicker(
  {
    locales,
    value: valueProp,
    defaultValue,
    onValueChange,
    displayLocale = "en",
    preview = true,
    currency = "USD",
    sampleDate = defaultSample,
    label = "Language and region",
    searchPlaceholder = "Search languages",
    emptyText = "No language matches",
    className,
    id: idProp,
    ...props
  },
  ref,
) {
  const reactId = React.useId();
  const rootId = idProp ?? `pui-locale-${toIdPart(reactId)}`;
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useControllableState<string>({
    value: valueProp,
    defaultValue: defaultValue ?? locales[0] ?? "",
    onChange: onValueChange,
    name: "LocalePicker.value",
  });
  const [query, setQuery] = React.useState("");
  const infos = React.useMemo(() => locales.map((tag) => describeLocale(tag, displayLocale)), [locales, displayLocale]);
  const filtered = React.useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return infos;
    return infos.filter((info) =>
      [info.nativeName, info.name, info.tag].some((text) => text.toLocaleLowerCase().includes(q)),
    );
  }, [infos, query]);
  const [active, setActive] = React.useState<string | null>(null);
  const activeTag = filtered.some((info) => info.tag === active) ? active : (filtered.find((i) => i.tag === value)?.tag ?? filtered[0]?.tag ?? null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const optionId = (tag: string) => `${rootId}-o-${toIdPart(tag)}`;

  React.useEffect(() => {
    if (!activeTag) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-tag="${CSS.escape(activeTag)}"]`);
    el?.scrollIntoView?.({ block: "nearest" });
  }, [activeTag]);

  const move = (delta: number | "start" | "end") => {
    if (!filtered.length) return;
    const index = filtered.findIndex((i) => i.tag === activeTag);
    const next =
      delta === "start" ? 0 : delta === "end" ? filtered.length - 1 : Math.min(filtered.length - 1, Math.max(0, index + delta));
    setActive(filtered[next]?.tag ?? null);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") move(1);
    else if (event.key === "ArrowUp") move(-1);
    else if (event.key === "Home" && event.ctrlKey) move("start");
    else if (event.key === "End" && event.ctrlKey) move("end");
    else if (event.key === "PageDown") move(5);
    else if (event.key === "PageUp") move(-5);
    else if (event.key === "Enter" && activeTag) setValue(activeTag);
    else if (event.key === "Escape" && query) setQuery("");
    else return;
    event.preventDefault();
  };

  const selected = infos.find((i) => i.tag === value);
  const date = React.useMemo(() => new Date(sampleDate), [sampleDate]);
  const sample = selected && preview ? formatPreview(selected.tag, date, currency) : null;

  return (
    <div
      ref={ref}
      id={rootId}
      {...props}
      className={cn(
        blockReset,
        "flex w-full flex-col overflow-hidden rounded-pui-lg border border-pui-border bg-pui-background text-pui-foreground shadow-pui-sm",
        className,
      )}
    >
      <div className={cn(blockReset, "flex items-center gap-2 border-b border-pui-border px-3 focus-within:shadow-[inset_0_-2px_0_var(--pui-ring)]")}>
        <SearchIcon className="size-4 text-pui-muted-foreground" />
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${rootId}-list`}
          aria-activedescendant={activeTag ? optionId(activeTag) : undefined}
          aria-autocomplete="list"
          aria-label={`${label}: search`}
          placeholder={searchPlaceholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(null);
          }}
          onKeyDown={onKeyDown}
          className={cn(
            controlReset,
            "h-10 min-w-0 flex-1 text-sm text-pui-foreground outline-hidden placeholder:text-pui-muted-foreground",
          )}
        />
        <span className={cn(blockReset, "shrink-0 text-xs tabular-nums text-pui-muted-foreground")} aria-hidden="true">
          {filtered.length}/{infos.length}
        </span>
      </div>
      <ul
        ref={listRef}
        id={`${rootId}-list`}
        role="listbox"
        aria-label={label}
        className={cn(listReset, "max-h-64 overflow-y-auto p-1")}
      >
        {filtered.map((info) => {
          const isSelected = info.tag === value;
          const isActive = info.tag === activeTag;
          return (
            <li
              key={info.tag}
              id={optionId(info.tag)}
              data-tag={info.tag}
              role="option"
              aria-selected={isSelected}
              data-active={isActive || undefined}
              onPointerDown={(e) => e.preventDefault()}
              onPointerMove={() => !isActive && setActive(info.tag)}
              onPointerUp={() => setValue(info.tag)}
              className={cn(
                blockReset,
                "relative flex cursor-pointer items-center gap-3 rounded-pui-md px-2.5 py-2",
                isActive ? "bg-pui-muted" : null,
              )}
            >
              <span className={cn(blockReset, "flex min-w-0 flex-1 flex-col")}>
                <span lang={info.tag} dir={info.dir} className={cn(blockReset, "truncate text-sm font-medium")}>
                  {info.nativeName}
                </span>
                <span className={cn(blockReset, "truncate text-xs text-pui-muted-foreground")}>{info.name}</span>
              </span>
              <span className={cn(blockReset, "shrink-0 rounded-pui-sm bg-pui-muted px-1.5 py-0.5 font-mono text-[11px] text-pui-muted-foreground")}>
                {info.tag}
              </span>
              <span className={cn(blockReset, "flex size-4 shrink-0 items-center justify-center text-pui-primary-text")}>
                <AnimatePresence initial={false}>
                  {isSelected ? (
                    <motion.span
                      key="check"
                      initial={reduced ? false : { scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { scale: 0.4, opacity: 0 }}
                      transition={{ duration: 0.18, ease: easings.out }}
                    >
                      <CheckIcon className="size-4" />
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </span>
            </li>
          );
        })}
        {filtered.length === 0 ? (
          <li role="presentation" className={cn(blockReset, "px-3 py-6 text-center text-sm text-pui-muted-foreground")}>
            {emptyText}
          </li>
        ) : null}
      </ul>
      {sample && selected ? (
        <div
          aria-live="polite"
          className={cn(blockReset, "grid gap-1 border-t border-pui-border bg-pui-muted/50 px-3 py-2.5 text-xs")}
        >
          <span className={cn(blockReset, "text-pui-muted-foreground")}>Preview · {selected.name}</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={selected.tag}
              lang={selected.tag}
              dir={selected.dir}
              className={cn(blockReset, "grid gap-0.5 text-pui-foreground")}
              initial={reduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: easings.out }}
            >
              <span className={cn(blockReset, "truncate")}>{sample.date}</span>
              <span className={cn(blockReset, "flex flex-wrap gap-x-4 tabular-nums")}>
                <span>{sample.number}</span>
                <span>{sample.money}</span>
              </span>
            </motion.span>
          </AnimatePresence>
        </div>
      ) : null}
    </div>
  );
});
