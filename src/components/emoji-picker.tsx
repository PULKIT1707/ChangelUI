"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { fieldClasses } from "../lib/field-styles";
import { ClockIcon, SearchIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface EmojiItem {
  char: string;
  name: string;
  /** Extra search words. */
  keywords?: string[];
}
export interface EmojiCategory {
  id: string;
  label: string;
  /** Emoji shown on the category tab. */
  icon: string;
  emojis: EmojiItem[];
}
export interface EmojiPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Called with the picked emoji. */
  onSelect?: (emoji: EmojiItem) => void;
  /** Recently used characters, newest first. Shown as the first section when not empty. */
  recent?: string[];
  /** Replace the built-in set. */
  categories?: EmojiCategory[];
  /** Cells per row. Default 8. */
  columns?: number;
  searchPlaceholder?: string;
  /** Accessible name of the picker. Default "Emoji picker". */
  label?: string;
  /** Focus the search field on mount. Default false. */
  autoFocus?: boolean;
}
const set = (rows: string): EmojiItem[] =>
  rows
    .trim()
    .split("\n")
    .map((line) => {
      const [char = "", name = "", words = ""] = line.split("|").map((s) => s.trim());
      return { char, name, keywords: words ? words.split(" ") : [] };
    });
/** A compact built-in set, enough for reactions and comments without a dependency. */
export const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: "smileys",
    label: "Smileys",
    icon: "😀",
    emojis: set(`
😀|grinning face|smile happy
😄|grinning eyes|smile happy joy
😂|tears of joy|laugh lol funny
🙂|slight smile|ok fine
😉|wink|flirt joke
😍|heart eyes|love crush
🥰|smiling hearts|love adore
😎|sunglasses|cool
🤔|thinking|hmm wonder
🤩|star struck|wow amazing
😅|sweat smile|phew relief
😬|grimace|awkward yikes
😴|sleeping|tired zzz
🥳|party face|celebrate birthday
😢|crying|sad tear
😡|angry|mad rage
🤯|mind blown|shock wow
🙃|upside down|silly sarcasm
😇|halo|innocent angel
🫠|melting|hot embarrassed
`),
  },
  {
    id: "people",
    label: "People",
    icon: "👍",
    emojis: set(`
👍|thumbs up|yes like approve +1
👎|thumbs down|no dislike -1
👏|clap|applause bravo
🙌|raised hands|hooray praise
🙏|folded hands|please thanks pray
👋|wave|hello hi bye
🤝|handshake|deal agree
💪|flexed biceps|strong
👀|eyes|look watching
🫡|salute|respect yes sir
✌️|victory|peace
🤞|crossed fingers|luck hope
👌|ok hand|perfect
🫶|heart hands|love thanks
🧠|brain|smart idea
🤷|shrug|dunno whatever
`),
  },
  {
    id: "nature",
    label: "Nature",
    icon: "🌿",
    emojis: set(`
🐶|dog|puppy pet
🐱|cat|kitten pet
🦊|fox|animal
🐼|panda|animal
🐢|turtle|slow
🦄|unicorn|magic
🐝|bee|busy
🌸|blossom|flower spring
🌻|sunflower|flower summer
🌿|herb|leaf plant
🌵|cactus|desert
🍀|four leaf clover|luck
🌈|rainbow|pride
☀️|sun|sunny weather
🌙|moon|night
⚡|lightning|fast zap
`),
  },
  {
    id: "food",
    label: "Food",
    icon: "🍕",
    emojis: set(`
☕|coffee|cafe break
🍕|pizza|food
🍔|burger|food
🌮|taco|food
🍣|sushi|food
🍩|doughnut|sweet
🍪|cookie|sweet
🎂|birthday cake|party
🍎|apple|fruit
🥑|avocado|fruit
🍿|popcorn|movie watch
🍻|cheers|beer toast
`),
  },
  {
    id: "activity",
    label: "Activity",
    icon: "🎉",
    emojis: set(`
🎉|party popper|tada celebrate congrats
🎊|confetti ball|celebrate
🎁|gift|present
🏆|trophy|win award
🥇|gold medal|first win
🎯|bullseye|target goal
🚀|rocket|launch ship fast
🎮|video game|play
🎵|music note|song
🎨|palette|art design
⚽|soccer|football sport
🏃|runner|run fast
`),
  },
  {
    id: "objects",
    label: "Objects",
    icon: "💡",
    emojis: set(`
💡|light bulb|idea
📌|pin|pinned
📎|paperclip|attach
📝|memo|note write
📅|calendar|date schedule
⏰|alarm clock|time reminder
🔒|lock|secure private
🔑|key|access password
🛠️|tools|fix build
🐛|bug|issue error
📈|chart up|growth stonks
📉|chart down|decline
💻|laptop|computer work
📦|package|ship box
🔍|magnifier|search find
🧪|test tube|experiment test
`),
  },
  {
    id: "symbols",
    label: "Symbols",
    icon: "❤️",
    emojis: set(`
❤️|red heart|love
💜|purple heart|love
💯|hundred|perfect score
✅|check mark|done yes
❌|cross mark|no wrong
⚠️|warning|caution
❓|question|help
❗|exclamation|important
🔥|fire|hot lit
✨|sparkles|new shiny magic
⭐|star|favorite
👉|point right|this
➕|plus|add
🆕|new button|new
♻️|recycle|reuse
🚫|prohibited|no forbidden
`),
  },
];
const matches = (emoji: EmojiItem, q: string) =>
  emoji.name.includes(q) || (emoji.keywords ?? []).some((k) => k.startsWith(q));
/** Searchable emoji grid with category tabs that follow scroll, recents, a preview and grid keys. */
export const EmojiPicker = React.forwardRef<HTMLDivElement, EmojiPickerProps>(function EmojiPicker(
  {
    onSelect,
    recent,
    categories = EMOJI_CATEGORIES,
    columns = 8,
    searchPlaceholder = "Search emoji",
    label = "Emoji picker",
    autoFocus = false,
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const uid = React.useId();
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [preview, setPreview] = React.useState<EmojiItem | null>(null);
  const [section, setSection] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const byChar = React.useMemo(() => {
    const map = new Map<string, EmojiItem>();
    for (const c of categories) for (const e of c.emojis) map.set(e.char, e);
    return map;
  }, [categories]);
  const sections = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      const hits = categories.flatMap((c) => c.emojis.filter((e) => matches(e, q)));
      return [{ id: "results", label: "Results", icon: "🔍", emojis: hits }];
    }
    const recents = (recent ?? []).map((ch) => byChar.get(ch) ?? { char: ch, name: ch }).slice(0, columns * 2);
    return recents.length ? [{ id: "recent", label: "Recent", icon: "", emojis: recents }, ...categories] : categories;
  }, [query, categories, recent, byChar, columns]);
  const flat = React.useMemo(() => sections.flatMap((s) => s.emojis), [sections]);
  const starts = React.useMemo(() => {
    const out: number[] = [];
    let total = 0;
    for (const s of sections) {
      out.push(total);
      total += s.emojis.length;
    }
    return out;
  }, [sections]);
  const current = section ?? sections[0]?.id ?? null;
  React.useEffect(() => {
    setActive(0);
    setSection(null);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [query]);
  React.useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);
  const onScroll = () => {
    const box = scrollRef.current;
    if (!box) return;
    let id = sections[0]?.id ?? null;
    for (const el of box.querySelectorAll<HTMLElement>("[data-section]")) {
      if (el.offsetTop <= box.scrollTop + 8) id = el.dataset.section ?? id;
    }
    setSection((prev) => (prev === id ? prev : id));
  };
  const jump = (id: string) => {
    const box = scrollRef.current;
    const el = box?.querySelector<HTMLElement>(`[data-section="${id}"]`);
    if (!box || !el) return;
    box.scrollTo({ top: el.offsetTop, behavior: reduced ? "auto" : "smooth" });
    setSection(id);
  };
  const focusCell = (index: number) => {
    const clamped = Math.max(0, Math.min(flat.length - 1, index));
    setActive(clamped);
    const cell = scrollRef.current?.querySelector<HTMLButtonElement>(`[data-index="${clamped}"]`);
    cell?.focus();
    setPreview(flat[clamped] ?? null);
  };
  const onGridKey = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const index = Number((event.target as HTMLElement).dataset.index ?? -1);
    if (index < 0) return;
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns };
    const step = moves[event.key];
    if (step !== undefined) {
      event.preventDefault();
      if (step === -columns && index < columns) inputRef.current?.focus();
      else focusCell(index + step);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusCell(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusCell(flat.length - 1);
    }
  };
  const onSearchKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && flat.length) {
      event.preventDefault();
      focusCell(0);
    } else if (event.key === "Enter" && flat[0]) {
      event.preventDefault();
      onSelect?.(flat[0]);
    }
  };
  const shown = preview ?? flat[active] ?? null;
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      {...props}
      style={{ ...style, ["--pui-emoji-cols" as string]: columns }}
      className={cn(
        blockReset,
        "flex w-full max-w-[22rem] flex-col overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-md",
        className,
      )}
    >
      <div className={cn(blockReset, "relative p-2")}>
        <SearchIcon className="pointer-events-none absolute left-4.5 top-1/2 size-4 -translate-y-1/2 text-pui-muted-foreground" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onSearchKey}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          aria-controls={`${uid}-grid`}
          className={cn(controlReset, fieldClasses, "h-9 ps-8 pe-3 text-sm")}
        />
      </div>
      {query.trim() ? null : (
        <div role="group" aria-label="Categories" className={cn(blockReset, "flex gap-0.5 border-b border-pui-border px-2 pb-1.5")}>
          {sections.map((s) => {
            const on = s.id === current;
            return (
              <button
                key={s.id}
                type="button"
                aria-current={on ? "true" : undefined}
                aria-label={s.label}
                title={s.label}
                onClick={() => jump(s.id)}
                className={cn(
                  controlReset,
                  "relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded-pui-md text-base transition-[filter,opacity] duration-(--pui-duration-base)",
                  on ? "opacity-100" : "opacity-60 grayscale hover:opacity-100 hover:grayscale-0",
                  focusRing,
                )}
              >
                {on ? (
                  <motion.span
                    aria-hidden="true"
                    layoutId={`${uid}-tab`}
                    transition={reduced ? { duration: 0 } : springs.snappy}
                    className={cn(blockReset, "absolute inset-0 rounded-pui-md bg-pui-muted")}
                  />
                ) : null}
                <span aria-hidden="true" className={cn(blockReset, "relative")}>
                  {s.icon || <ClockIcon className="size-4 text-pui-muted-foreground" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
      <div
        ref={scrollRef}
        id={`${uid}-grid`}
        onScroll={onScroll}
        className={cn(blockReset, "relative h-64 overflow-y-auto overscroll-contain px-2 pb-2")}
      >
        {flat.length === 0 ? (
          <p className={cn(blockReset, "flex h-full flex-col items-center justify-center gap-1 text-sm text-pui-muted-foreground")}>
            <span aria-hidden="true" className={cn(blockReset, "text-2xl")}>
              🫥
            </span>
            No emoji for &ldquo;{query.trim()}&rdquo;
          </p>
        ) : (
          sections.map((s, si) =>
            s.emojis.length ? (
              <div key={s.id} data-section={s.id} role="group" aria-labelledby={`${uid}-${s.id}`}>
                <div
                  id={`${uid}-${s.id}`}
                  className={cn(
                    blockReset,
                    "sticky top-0 z-10 bg-pui-surface/95 py-1.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-pui-muted-foreground backdrop-blur-sm",
                  )}
                >
                  {s.label}
                </div>
                <div className={cn(blockReset, "grid grid-cols-[repeat(var(--pui-emoji-cols),minmax(0,1fr))] gap-0.5")}>
                  {s.emojis.map((emoji, ei) => {
                    const i = (starts[si] ?? 0) + ei;
                    return (
                      <button
                        key={`${s.id}-${emoji.char}`}
                        type="button"
                        data-index={i}
                        tabIndex={i === active ? 0 : -1}
                        aria-label={emoji.name}
                        onClick={() => onSelect?.(emoji)}
                        onKeyDown={onGridKey}
                        onFocus={() => {
                          setActive(i);
                          setPreview(emoji);
                        }}
                        onPointerEnter={() => setPreview(emoji)}
                        className={cn(
                          controlReset,
                          "flex aspect-square cursor-pointer items-center justify-center rounded-pui-md text-xl transition-transform duration-(--pui-duration-fast) ease-pui-out hover:bg-pui-muted motion-safe:hover:scale-110 motion-safe:active:scale-95",
                          focusRing,
                        )}
                      >
                        <span aria-hidden="true" className={cn(blockReset, "leading-none")}>
                          {emoji.char}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null,
          )
        )}
      </div>
      <div
        aria-hidden="true"
        className={cn(blockReset, "flex h-12 items-center gap-2.5 border-t border-pui-border bg-pui-muted/40 px-3")}
      >
        <span className={cn(blockReset, "text-2xl leading-none")}>{shown?.char ?? ""}</span>
        <span className={cn(blockReset, "truncate text-xs font-medium capitalize text-pui-muted-foreground")}>
          {shown ? shown.name : ""}
        </span>
      </div>
    </div>
  );
});
