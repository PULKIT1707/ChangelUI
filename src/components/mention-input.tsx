"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { invalidClasses } from "../lib/field-styles";
import { foldText, groupLabelClasses, HighlightedText, ListboxPopup, LoadingGlyph, OptionHighlight, optionClasses, optionId, scrollOptionIntoView } from "../lib/listbox";
import { easings } from "../lib/motion";
import { blockReset, controlReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Tone } from "../lib/types";
import { useIsomorphicLayoutEffect, useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface MentionItem {
  id: string;
  label: string;
  description?: React.ReactNode;
  /** Avatar, initials or icon shown in the menu. */
  icon?: React.ReactNode;
  /** Extra search terms (email, handle, alias). */
  keywords?: readonly string[];
  disabled?: boolean;
}

/** A list, or a search function (sync or async) called with the text typed after the trigger. */
export type MentionSource =
  | readonly MentionItem[]
  | ((query: string) => readonly MentionItem[] | Promise<readonly MentionItem[]>);

export interface MentionTrigger {
  items: MentionSource;
  /** Menu heading and listbox name, e.g. "People". */
  label?: string;
  /** Only opens at the start of a line (slash commands). Default false. */
  startOfLine?: boolean;
  /** Token color. Default "primary". */
  tone?: Tone;
  /** Results shown. Default 8. */
  limit?: number;
  /** Shown when nothing matches. Default: No matches for “query”. */
  emptyText?: React.ReactNode;
}

export interface Mention {
  trigger: string;
  id: string;
  label: string;
  /** Offsets in the plain text (the token covers trigger + label). */
  start: number;
  end: number;
}

export interface MentionValue {
  /** What the person sees: "Ping @Ada Lovelace". */
  text: string;
  mentions: Mention[];
}

export interface MentionInputProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange" | "onSubmit" | "id" | "aria-label" | "aria-labelledby" | "aria-describedby"> {
  /** Markup value: plain text where each mention is written trigger[label](id), e.g. @[Ada Lovelace](u_ada). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, detail: MentionValue) => void;
  /** One entry per trigger character, e.g. { "@": people, "/": commands }. */
  triggers: Readonly<Record<string, MentionTrigger>>;
  /** Enter (or Mod+Enter with submitOnEnter={false}) calls this; return false to keep the text. */
  onSubmit?: (detail: MentionValue & { value: string }) => void | boolean;
  /** Default true when onSubmit is set; Shift+Enter always adds a line. */
  submitOnEnter?: boolean;
  placeholder?: string;
  /** Default 2. */
  minRows?: number;
  /** The field scrolls past this. Default 8. */
  maxRows?: number;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Renders a hidden input with the markup value for native forms. */
  name?: string;
  /** Goes to the textarea, for a <label htmlFor>. */
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  /** Row under the text inside the field (hints, buttons). */
  footer?: React.ReactNode;
}

// ---------------------------------------------------------------------------------------------
// Markup

const MARKUP = /([^\s\p{L}\p{N}\\[\]()])\[((?:\\.|[^\\\]\n])+)\]\(((?:\\.|[^\\)\n])+)\)/gu;
const unescapeMarkup = (s: string) => s.replace(/\\(.)/g, "$1");
const cleanLabel = (s: string) => s.replace(/\s+/g, " ").trim();
const escapeLabel = (s: string) => s.replace(/[\\\]]/g, "\\$&");
const escapeId = (s: string) => s.replace(/[\\)]/g, "\\$&").replace(/\n/g, " ");

/** Splits markup into the visible text and its mentions. */
export function parseMentions(value: string): MentionValue {
  let text = "";
  const mentions: Mention[] = [];
  let last = 0;
  for (const match of value.matchAll(MARKUP)) {
    const index = match.index ?? 0;
    text += value.slice(last, index);
    const trigger = match[1] ?? "";
    const label = unescapeMarkup(match[2] ?? "");
    const start = text.length;
    text += trigger + label;
    mentions.push({ trigger, id: unescapeMarkup(match[3] ?? ""), label, start, end: text.length });
    last = index + match[0].length;
  }
  return { text: text + value.slice(last), mentions };
}

/** The inverse of parseMentions. */
export function serializeMentions({ text, mentions }: MentionValue): string {
  let out = "";
  let last = 0;
  for (const m of [...mentions].sort((a, b) => a.start - b.start)) {
    if (m.start < last) continue;
    out += `${text.slice(last, m.start)}${m.trigger}[${escapeLabel(m.label)}](${escapeId(m.id)})`;
    last = m.end;
  }
  return out + text.slice(last);
}

/**
 * Moves mentions through a text edit: tokens before it stay, tokens after it shift, tokens it
 * touches are dropped. The edit can't start after the caret, which settles runs of equal characters.
 */
function shiftMentions(prev: MentionValue, next: string, caretBefore: number): Mention[] {
  const old = prev.text;
  const max = Math.min(old.length, next.length);
  let p = 0;
  while (p < max && old.charCodeAt(p) === next.charCodeAt(p)) p++;
  p = Math.min(p, caretBefore);
  let s = 0;
  while (s < max - p && old.charCodeAt(old.length - 1 - s) === next.charCodeAt(next.length - 1 - s)) s++;
  const oldEnd = old.length - s;
  const delta = next.length - old.length;
  return prev.mentions.flatMap((m) => {
    if (m.end <= p) return [m];
    if (m.start >= oldEnd) return [{ ...m, start: m.start + delta, end: m.end + delta }];
    return [];
  });
}

interface ActiveQuery {
  trigger: string;
  /** Index of the trigger character. */
  start: number;
  /** Caret. */
  end: number;
  query: string;
}

const OPENERS = /[\s([{"'“‘]/;

function findQuery(text: string, caret: number, mentions: readonly Mention[], triggers: Readonly<Record<string, MentionTrigger>>): ActiveQuery | null {
  if (mentions.some((m) => caret > m.start && caret <= m.end)) return null;
  for (let i = caret - 1; i >= 0 && caret - i <= 48; i--) {
    const ch = text.charAt(i);
    if (/\s/.test(ch)) return null;
    const trigger = Object.prototype.hasOwnProperty.call(triggers, ch) ? triggers[ch] : undefined;
    if (!trigger) continue;
    if (mentions.some((m) => i >= m.start && i < m.end)) return null;
    if (trigger.startOfLine) {
      const lineStart = text.lastIndexOf("\n", i - 1) + 1;
      if (text.slice(lineStart, i).trim() !== "") return null;
    } else if (i > 0 && !OPENERS.test(text.charAt(i - 1))) {
      return null;
    }
    return { trigger: ch, start: i, end: caret, query: text.slice(i + 1, caret) };
  }
  return null;
}

function rank(item: MentionItem, query: string): number {
  const q = foldText(query.trim());
  if (!q) return 1;
  const label = foldText(item.label);
  if (label.startsWith(q)) return 4;
  if (label.split(/[\s._-]+/).some((word) => word.startsWith(q))) return 3;
  if (label.includes(q)) return 2;
  return (item.keywords ?? []).some((k) => foldText(k).includes(q)) ? 1 : 0;
}

function filterItems(items: readonly MentionItem[], query: string, limit: number): MentionItem[] {
  return items
    .map((item, index) => ({ item, index, score: rank(item, query) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((r) => r.item);
}

const isPromise = <T,>(value: unknown): value is Promise<T> =>
  typeof value === "object" && value !== null && typeof (value as { then?: unknown }).then === "function";

function px(value: string): number {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

function execInsert(text: string): boolean {
  try {
    return typeof document.execCommand === "function" && document.execCommand("insertText", false, text);
  } catch {
    return false;
  }
}

function execDelete(): boolean {
  try {
    return typeof document.execCommand === "function" && document.execCommand("delete", false);
  } catch {
    return false;
  }
}

// Text, mention backgrounds and the textarea must wrap identically: same padding, font and rules.
const textLayout = "px-3 py-2 text-sm leading-6 whitespace-pre-wrap break-words [tab-size:4]";
const kbdHint = cn(blockReset, "rounded-[3px] border border-pui-border bg-pui-muted px-1 font-sans text-[0.625rem] leading-4 text-pui-foreground");

/**
 * A composer for @people, /commands or #files: typing a trigger opens a menu at the caret; picking
 * an item inserts a token that moves, selects and deletes as one unit. It's a real textarea (native
 * undo, spellcheck, IME, autofill) with the tokens painted underneath, so the value stays plain text
 * with markup — trigger[label](id) — plus a parsed mentions array. The ref goes to the textarea;
 * className and other props go to the field.
 */
export const MentionInput = React.forwardRef<HTMLTextAreaElement, MentionInputProps>(function MentionInput(
  {
    value: valueProp,
    defaultValue = "",
    onValueChange,
    triggers,
    onSubmit,
    submitOnEnter = true,
    placeholder,
    minRows = 2,
    maxRows = 8,
    disabled = false,
    readOnly = false,
    invalid = false,
    name,
    id,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    footer,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootId = React.useId();
  const listId = `${rootId}-list`;
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const backdropRef = React.useRef<HTMLDivElement | null>(null);
  const anchorRef = React.useRef<HTMLSpanElement | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(textareaRef, ref), [ref]);

  const [doc, setDoc] = React.useState<MentionValue>(() => parseMentions(valueProp ?? defaultValue));
  const [seen, setSeen] = React.useState(valueProp);
  if (valueProp !== undefined && valueProp !== seen) {
    setSeen(valueProp);
    if (valueProp !== serializeMentions(doc)) setDoc(parseMentions(valueProp));
  }

  const [active, setActive] = React.useState<ActiveQuery | null>(null);
  const [dismissed, setDismissed] = React.useState<number | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [remote, setRemote] = React.useState<{ key: string; items: readonly MentionItem[]; loading: boolean }>({ key: "", items: [], loading: false });
  const [announcement, setAnnouncement] = React.useState("");

  /** Selection before the next edit, and how the person last moved it. */
  const selRef = React.useRef({ start: 0, end: 0 });
  const inputMode = React.useRef<"key" | "pointer">("key");
  /** Text → mentions for recent states, so native undo / redo brings tokens back. */
  const history = React.useRef(new Map<string, Mention[]>());
  const pendingInsert = React.useRef<{ mention: Omit<Mention, "start" | "end">; start: number } | null>(null);
  const pendingCaret = React.useRef<number | null>(null);
  const triggersRef = useLatestRef(triggers);

  const remember = (state: MentionValue) => {
    const map = history.current;
    map.delete(state.text);
    map.set(state.text, state.mentions);
    if (map.size > 100) {
      const oldest = map.keys().next().value;
      if (oldest !== undefined) map.delete(oldest);
    }
  };

  const commit = (next: MentionValue) => {
    remember(next);
    setDoc(next);
    onValueChange?.(serializeMentions(next), next);
  };

  const readQuery = (state: MentionValue) => {
    const el = textareaRef.current;
    if (!el || typeof document === "undefined" || document.activeElement !== el || el.selectionStart !== el.selectionEnd) {
      setActive(null);
      return;
    }
    const q = findQuery(state.text, el.selectionStart, state.mentions, triggersRef.current);
    setActive((prev) => (prev && q && prev.start === q.start && prev.end === q.end && prev.query === q.query && prev.trigger === q.trigger ? prev : q));
    setDismissed((d) => (q && d === q.start ? d : null));
  };

  const trigger = active ? triggers[active.trigger] : undefined;
  const limit = trigger?.limit ?? 8;
  const source = trigger?.items;
  const queryKey = active ? `${active.trigger}\u0000${active.query}` : "";
  const sourceRef = useLatestRef(source);
  const isRemote = typeof source === "function";
  React.useEffect(() => {
    const fn = sourceRef.current;
    if (!queryKey || typeof fn !== "function") return;
    let cancelled = false;
    const query = queryKey.slice(queryKey.indexOf("\u0000") + 1);
    let out: readonly MentionItem[] | Promise<readonly MentionItem[]>;
    try {
      out = fn(query);
    } catch {
      out = [];
    }
    if (isPromise<readonly MentionItem[]>(out)) {
      setRemote((r) => ({ key: queryKey, items: r.items, loading: true }));
      out.then(
        (items) => {
          if (!cancelled) setRemote({ key: queryKey, items: items.slice(0, limit), loading: false });
        },
        () => {
          if (!cancelled) setRemote({ key: queryKey, items: [], loading: false });
        },
      );
    } else {
      setRemote({ key: queryKey, items: out.slice(0, limit), loading: false });
    }
    return () => {
      cancelled = true;
    };
  }, [queryKey, limit, sourceRef]);

  const results: readonly MentionItem[] = !active
    ? []
    : isRemote
      ? remote.items
      : filterItems(source ?? [], active.query, limit);
  const loading = isRemote && (remote.loading || remote.key !== queryKey);
  const open = active !== null && dismissed !== active.start && !disabled && !readOnly;

  // A new query starts at the first enabled result.
  const [indexKey, setIndexKey] = React.useState(queryKey);
  const resultsKey = `${queryKey}|${results.map((r) => r.id).join(",")}`;
  if (indexKey !== resultsKey) {
    setIndexKey(resultsKey);
    setActiveIndex(Math.max(0, results.findIndex((r) => !r.disabled)));
  }
  const current = results[Math.min(activeIndex, results.length - 1)];
  const activeOptionId = open && current ? optionId(listId, current.id) : undefined;
  React.useEffect(() => scrollOptionIntoView(activeOptionId), [activeOptionId]);

  React.useEffect(() => {
    if (!open) return;
    const label = trigger?.label?.toLowerCase() ?? "suggestions";
    setAnnouncement(loading ? "Searching…" : results.length === 0 ? "No matches" : `${results.length} ${label}. Up and down to choose, Enter to insert.`);
  }, [open, loading, results.length, trigger?.label]);

  // Height follows the content between minRows and maxRows; the painted layer follows the scroll.
  const resize = React.useCallback(() => {
    const el = textareaRef.current;
    const back = backdropRef.current;
    if (!el) return;
    const style = getComputedStyle(el);
    const lineHeight = px(style.lineHeight) || 24;
    const chrome = px(style.paddingTop) + px(style.paddingBottom);
    const min = minRows * lineHeight + chrome;
    const max = maxRows * lineHeight + chrome;
    el.style.height = "auto";
    const content = el.scrollHeight;
    el.style.height = `${Math.min(Math.max(content, min), max)}px`;
    const overflow = content > max ? "scroll" : "hidden";
    el.style.overflowY = overflow;
    if (back) {
      back.style.overflowY = overflow;
      back.scrollTop = el.scrollTop;
    }
  }, [minRows, maxRows]);
  useIsomorphicLayoutEffect(() => {
    resize();
    const el = textareaRef.current;
    if (el && pendingCaret.current !== null) {
      el.setSelectionRange(pendingCaret.current, pendingCaret.current);
      selRef.current = { start: pendingCaret.current, end: pendingCaret.current };
      pendingCaret.current = null;
    }
  }, [resize, doc.text]);

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const el = event.currentTarget;
    const next = el.value;
    remember(doc);
    const pending = pendingInsert.current;
    pendingInsert.current = null;
    let mentions = pending ? undefined : history.current.get(next);
    if (!mentions) {
      mentions = shiftMentions(doc, next, selRef.current.start);
      if (pending) {
        const end = pending.start + pending.mention.trigger.length + pending.mention.label.length;
        mentions = [...mentions.filter((m) => m.end <= pending.start || m.start >= end), { ...pending.mention, start: pending.start, end }].sort(
          (a, b) => a.start - b.start,
        );
      }
    }
    const state = { text: next, mentions };
    commit(state);
    selRef.current = { start: el.selectionStart, end: el.selectionEnd };
    readQuery(state);
  };

  // A caret or selection never ends inside a token: arrows hop over it, clicks go to the nearer edge,
  // and selections grow to cover it.
  const handleSelect = () => {
    const el = textareaRef.current;
    if (!el) return;
    let a = el.selectionStart;
    let b = el.selectionEnd;
    const prev = selRef.current;
    const pointer = inputMode.current === "pointer";
    for (const m of doc.mentions) {
      if (a === b) {
        if (a > m.start && a < m.end) {
          const toEnd = pointer || a === prev.start ? a - m.start >= m.end - a : a > prev.start;
          a = b = toEnd ? m.end : m.start;
        }
        continue;
      }
      if (a > m.start && a < m.end) a = pointer || a <= prev.start ? m.start : m.end;
      if (b > m.start && b < m.end) b = pointer || b >= prev.end ? m.end : m.start;
    }
    if (b < a) b = a;
    if (a !== el.selectionStart || b !== el.selectionEnd) el.setSelectionRange(a, b, el.selectionDirection);
    selRef.current = { start: a, end: b };
    readQuery(doc);
  };

  const pick = (item: MentionItem) => {
    const el = textareaRef.current;
    const q = active;
    if (!el || !q || item.disabled) return;
    const label = cleanLabel(item.label);
    const display = q.trigger + label;
    const after = doc.text.charAt(q.end);
    const insert = display + (after === "" || !/\s/.test(after) ? " " : "");
    const mention = { trigger: q.trigger, id: item.id, label };
    el.focus();
    el.setSelectionRange(q.start, q.end);
    selRef.current = { start: q.start, end: q.end };
    pendingInsert.current = { mention, start: q.start };
    const expected = doc.text.slice(0, q.start) + insert + doc.text.slice(q.end);
    if (!execInsert(insert) || el.value !== expected) {
      pendingInsert.current = null;
      const shifted = shiftMentions(doc, expected, q.start);
      const end = q.start + display.length;
      commit({ text: expected, mentions: [...shifted, { ...mention, start: q.start, end }].sort((x, y) => x.start - y.start) });
      pendingCaret.current = q.start + insert.length;
    }
    setActive(null);
    setAnnouncement(`Inserted ${display}`);
  };

  const removeToken = (m: Mention) => {
    const el = textareaRef.current;
    if (!el) return;
    el.setSelectionRange(m.start, m.end);
    selRef.current = { start: m.start, end: m.end };
    const expected = doc.text.slice(0, m.start) + doc.text.slice(m.end);
    if (!execDelete() || el.value !== expected) {
      commit({ text: expected, mentions: shiftMentions(doc, expected, m.start) });
      pendingCaret.current = m.start;
    }
  };

  const submit = () => {
    if (!onSubmit) return;
    const result = onSubmit({ ...doc, value: serializeMentions(doc) });
    if (result !== false) commit({ text: "", mentions: [] });
  };

  const move = (step: 1 | -1) => {
    if (results.length === 0) return;
    let i = activeIndex;
    for (let n = 0; n < results.length; n++) {
      i = (i + step + results.length) % results.length;
      if (!results[i]?.disabled) break;
    }
    setActiveIndex(i);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    inputMode.current = "key";
    const el = event.currentTarget;
    selRef.current = { start: el.selectionStart, end: el.selectionEnd };
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (open && results.length > 0) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        move(event.key === "ArrowDown" ? 1 : -1);
        return;
      }
      if ((event.key === "Enter" || event.key === "Tab") && !event.shiftKey && current) {
        event.preventDefault();
        pick(current);
        return;
      }
    }
    const collapsed = el.selectionStart === el.selectionEnd;
    if (collapsed && !event.metaKey && (event.key === "Backspace" || event.key === "Delete")) {
      const at = el.selectionStart;
      const token = doc.mentions.find((m) => (event.key === "Backspace" ? m.end === at : m.start === at));
      if (token) {
        event.preventDefault();
        removeToken(token);
        return;
      }
    }
    if (event.key === "Enter" && onSubmit && !event.shiftKey && (submitOnEnter || event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      submit();
    }
  };

  // Painted layer: plain text, tinted tokens and a zero-width anchor at the trigger for the menu.
  const painted: React.ReactNode[] = [];
  const anchorAt = open && active ? active.start : -1;
  const pushText = (from: number, to: number) => {
    if (from >= to) return;
    if (anchorAt >= from && anchorAt < to) {
      painted.push(doc.text.slice(from, anchorAt));
      painted.push(<span key="anchor" ref={anchorRef} data-pui-mention-anchor="" className={cn(blockReset)} />);
      painted.push(doc.text.slice(anchorAt, to));
    } else {
      painted.push(doc.text.slice(from, to));
    }
  };
  let cursor = 0;
  for (const m of doc.mentions) {
    pushText(cursor, m.start);
    const tone = triggers[m.trigger]?.tone ?? "primary";
    painted.push(
      <span
        key={`m-${m.start}`}
        data-pui-mention={m.trigger}
        className={cn(
          blockReset,
          toneClasses[tone],
          "rounded-[4px] bg-(--pui-tone)/14 text-(--pui-tone-text) shadow-[0_0_0_2px_color-mix(in_oklab,var(--pui-tone)_14%,transparent)] [box-decoration-break:clone]",
        )}
      >
        {doc.text.slice(m.start, m.end)}
      </span>,
    );
    cursor = m.end;
  }
  pushText(cursor, doc.text.length);

  const groupLabel = trigger?.label;

  return (
    <div
      data-disabled={disabled ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      {...props}
      className={cn(
        blockReset,
        "relative flex w-full min-w-0 flex-col rounded-pui-md border border-pui-input bg-pui-background text-pui-foreground transition-[border-color,box-shadow] duration-(--pui-duration-base) ease-pui-out focus-within:border-pui-ring focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]",
        invalid && invalidClasses,
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <div className={cn(blockReset, "relative")}>
        <div ref={backdropRef} aria-hidden="true" className={cn(blockReset, textLayout, "pointer-events-none absolute inset-0 overflow-hidden text-pui-foreground")}>
          {painted}
          {"\u200b"}
        </div>
        <textarea
          ref={mergedRef}
          id={id}
          rows={minRows}
          value={doc.text}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={invalid || undefined}
          aria-autocomplete="list"
          aria-controls={open ? listId : undefined}
          aria-activedescendant={activeOptionId}
          onChange={handleChange}
          onSelect={handleSelect}
          onKeyDown={handleKeyDown}
          onPointerDown={() => {
            inputMode.current = "pointer";
          }}
          onScroll={(event) => {
            if (backdropRef.current) backdropRef.current.scrollTop = event.currentTarget.scrollTop;
          }}
          onBlur={() => setActive(null)}
          className={cn(
            controlReset,
            textLayout,
            "relative block w-full min-w-0 resize-none overflow-hidden bg-transparent text-transparent caret-pui-foreground outline-hidden placeholder:text-pui-muted-foreground disabled:cursor-not-allowed [&::selection]:bg-pui-primary/25 [&::selection]:text-transparent",
          )}
        />
      </div>
      {footer ? <div className={cn(blockReset, "flex min-w-0 items-center gap-2 px-2 pb-2")}>{footer}</div> : null}
      {name ? <input type="hidden" name={name} value={serializeMentions(doc)} /> : null}
      <span role="status" className={cn(blockReset, "sr-only")}>
        {announcement}
      </span>
      <ListboxPopup
        open={open}
        anchorRef={anchorRef}
        insideEls={() => [textareaRef.current]}
        onEscape={() => {
          if (active) setDismissed(active.start);
        }}
        onOutside={() => {
          if (active) setDismissed(active.start);
        }}
        side="bottom"
        align="start"
        sideOffset={8}
        matchWidth={false}
        animateHeight
        reduced={reduced}
        className="w-72"
        listProps={{ id: listId, role: "listbox", "aria-label": groupLabel ?? "Suggestions" }}
        header={
          groupLabel ? (
            <div className={cn(blockReset, groupLabelClasses, "flex items-center justify-between pt-2.5")}>
              <span className={cn(blockReset)}>{groupLabel}</span>
              {loading ? <LoadingGlyph className="size-3.5" /> : null}
            </div>
          ) : null
        }
        footer={
          <div className={cn(blockReset, "flex items-center gap-3 border-t border-pui-border px-2.5 py-1.5 text-[0.6875rem] text-pui-muted-foreground")}>
            <span className={cn(blockReset, "inline-flex items-center gap-1")}>
              <kbd className={kbdHint}>↑↓</kbd> choose
            </span>
            <span className={cn(blockReset, "inline-flex items-center gap-1")}>
              <kbd className={kbdHint}>↵</kbd> insert
            </span>
            <span className={cn(blockReset, "inline-flex items-center gap-1")}>
              <kbd className={kbdHint}>esc</kbd> close
            </span>
          </div>
        }
      >
        {results.length === 0 ? (
          <div className={cn(blockReset, "flex items-center gap-2 px-2.5 py-2 text-sm text-pui-muted-foreground")}>
            {loading ? (
              <>
                <LoadingGlyph /> Searching…
              </>
            ) : (
              (trigger?.emptyText ?? `No matches for “${active?.query ?? ""}”`)
            )}
          </div>
        ) : (
          results.map((item, index) => {
            const isActive = item === current;
            return (
              <motion.div
                key={item.id}
                id={optionId(listId, item.id)}
                role="option"
                aria-selected={isActive}
                aria-disabled={item.disabled || undefined}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: easings.out, delay: Math.min(index, 8) * 0.02 }}
                onPointerMove={() => {
                  if (!item.disabled && !isActive) setActiveIndex(index);
                }}
                onClick={() => pick(item)}
                className={cn(blockReset, optionClasses)}
              >
                {isActive ? <OptionHighlight layoutId={`${rootId}-hl`} reduced={reduced} /> : null}
                {item.icon ? (
                  <span aria-hidden="true" className={cn(blockReset, "inline-flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-pui-full text-pui-muted-foreground [&_svg]:size-4")}>
                    {item.icon}
                  </span>
                ) : null}
                <span className={cn(blockReset, "flex min-w-0 flex-1 flex-col")}>
                  <span className={cn(blockReset, "truncate")}>
                    <HighlightedText text={item.label} query={active?.query ?? ""} />
                  </span>
                  {item.description ? <span className={cn(blockReset, "truncate text-xs text-pui-muted-foreground")}>{item.description}</span> : null}
                </span>
              </motion.div>
            );
          })
        )}
      </ListboxPopup>
    </div>
  );
});
