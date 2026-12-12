"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { blockReset, controlReset, disabledStyles, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useIsClient } from "../lib/use-is-client";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface KeycapButtonProps extends Omit<MotionSafeHTMLProps<HTMLButtonElement>, "children"> {
  /** Shortcut, "+"-separated: "mod+k", "shift+enter", "?". "mod" is Cmd on Apple devices and Ctrl elsewhere. */
  keys: string;
  /** Caption next to the keys, for example "Search". Without it the keys are the accessible name. */
  children?: React.ReactNode;
  /** Pressing the shortcut anywhere on the page presses and clicks the button. Default true. */
  bindShortcut?: boolean;
  /** Default "md". */
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}
export interface ParsedShortcut {
  key: string;
  mod: boolean;
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
}
const ALIASES: Record<string, string> = { esc: "escape", return: "enter", space: " ", spacebar: " ", up: "arrowup", down: "arrowdown", left: "arrowleft", right: "arrowright", plus: "+" };
/** Parse "mod+shift+k" into a key and modifiers. Exported for tests. */
export function parseShortcut(keys: string): ParsedShortcut {
  const parts = keys
    .split(/\+(?!$)/)
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  const out: ParsedShortcut = { key: "", mod: false, ctrl: false, shift: false, alt: false };
  for (const p of parts) {
    if (p === "mod" || p === "cmd" || p === "meta") out.mod = true;
    else if (p === "ctrl" || p === "control") out.ctrl = true;
    else if (p === "shift") out.shift = true;
    else if (p === "alt" || p === "option") out.alt = true;
    else out.key = ALIASES[p] ?? p;
  }
  return out;
}
/** Whether a keyboard event matches a parsed shortcut on this platform. Exported for tests. */
export function matchesShortcut(
  e: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey"> & { code?: string },
  s: ParsedShortcut,
  isMac: boolean,
): boolean {
  if (!s.key) return false;
  // Option on macOS changes e.key (Option+B gives "∫"), so letters and digits also match by physical code.
  const byCode = /^[a-z]$/.test(s.key) ? `Key${s.key.toUpperCase()}` : /^[0-9]$/.test(s.key) ? `Digit${s.key}` : null;
  if (e.key.toLowerCase() !== s.key && !(byCode && e.code === byCode)) return false;
  const wantMeta = s.mod && isMac;
  const wantCtrl = s.ctrl || (s.mod && !isMac);
  const symbol = s.key.length === 1 && !/[a-z0-9]/.test(s.key);
  return e.metaKey === wantMeta && e.ctrlKey === wantCtrl && e.altKey === s.alt && (symbol || e.shiftKey === s.shift);
}
const NAMES: Record<string, [mac: string, other: string, spoken: string]> = {
  escape: ["esc", "Esc", "Escape"],
  enter: ["↵", "Enter", "Enter"],
  " ": ["Space", "Space", "Space"],
  arrowup: ["↑", "↑", "Up arrow"],
  arrowdown: ["↓", "↓", "Down arrow"],
  arrowleft: ["←", "←", "Left arrow"],
  arrowright: ["→", "→", "Right arrow"],
  backspace: ["⌫", "Backspace", "Backspace"],
  tab: ["⇥", "Tab", "Tab"],
};
function capsOf(s: ParsedShortcut, isMac: boolean): { caps: string[]; spoken: string; aria: string } {
  const caps: string[] = [];
  const spoken: string[] = [];
  const aria: string[] = [];
  const add = (cap: string, say: string, name: string) => {
    caps.push(cap);
    spoken.push(say);
    aria.push(name);
  };
  if (s.ctrl) add(isMac ? "⌃" : "Ctrl", "Control", "Control");
  if (s.mod) add(isMac ? "⌘" : "Ctrl", isMac ? "Command" : "Control", isMac ? "Meta" : "Control");
  if (s.alt) add(isMac ? "⌥" : "Alt", isMac ? "Option" : "Alt", "Alt");
  if (s.shift) add(isMac ? "⇧" : "Shift", "Shift", "Shift");
  const named = NAMES[s.key];
  const key = named ? (isMac ? named[0] : named[1]) : s.key.toUpperCase();
  caps.push(key);
  spoken.push(named ? named[2] : s.key.toUpperCase());
  aria.push(s.key === " " ? "Space" : named ? named[2].replace(" arrow", "") : s.key.length === 1 ? s.key.toUpperCase() : s.key);
  return { caps, spoken: spoken.join(" "), aria: aria.join("+") };
}
function isEditable(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || typeof el.closest !== "function") return false;
  return Boolean(el.closest("input, textarea, select, [contenteditable=''], [contenteditable='true']"));
}
const capSizes = { sm: "h-6 min-w-6 px-1.5 text-[11px]", md: "h-8 min-w-8 px-2 text-xs", lg: "h-10 min-w-10 px-2.5 text-sm" } as const;
const rootSizes = { sm: "gap-2 text-xs", md: "gap-2.5 text-sm", lg: "gap-3 text-base" } as const;
/**
 * A button drawn as physical keycaps for its keyboard shortcut. The caps press down when you click
 * it or when you press the shortcut anywhere on the page, so the shortcut is learned by seeing it
 * work. Shows ⌘ on Apple devices and Ctrl elsewhere, and sets aria-keyshortcuts.
 */
export const KeycapButton = React.forwardRef<HTMLButtonElement, KeycapButtonProps>(function KeycapButton(
  { keys, children, bindShortcut = true, size = "md", disabled, type = "button", className, onPointerDown, onPointerUp, onPointerLeave, onKeyDown, onKeyUp, ...props },
  ref,
) {
  const localRef = React.useRef<HTMLButtonElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const reduced = usePrefersReducedMotion();
  const isClient = useIsClient();
  const isMac = isClient && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
  const parsed = React.useMemo(() => parseShortcut(keys), [keys]);
  const { caps, spoken, aria } = capsOf(parsed, isMac);
  const [pressed, setPressed] = React.useState(false);
  const live = useLatestRef({ parsed, isMac, disabled, bindShortcut });
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const { parsed: s, isMac: mac, disabled: off, bindShortcut: bound } = live.current;
      if (!bound || off || e.repeat || e.defaultPrevented || !matchesShortcut(e, s, mac)) return;
      if (!s.mod && !s.ctrl && isEditable(e.target)) return;
      e.preventDefault();
      setPressed(true);
      localRef.current?.click();
    };
    const up = () => setPressed(false);
    document.addEventListener("keydown", down);
    document.addEventListener("keyup", up);
    window.addEventListener("blur", up);
    return () => {
      document.removeEventListener("keydown", down);
      document.removeEventListener("keyup", up);
      window.removeEventListener("blur", up);
    };
  }, [live]);
  return (
    <button
      ref={mergedRef}
      type={type}
      disabled={disabled}
      data-pressed={pressed ? "" : undefined}
      data-size={size}
      aria-keyshortcuts={aria}
      {...props}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        setPressed(true);
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        setPressed(false);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setPressed(false);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.key === " " || e.key === "Enter") setPressed(true);
      }}
      onKeyUp={(e) => {
        onKeyUp?.(e);
        setPressed(false);
      }}
      className={cn(
        controlReset,
        focusRing,
        disabledStyles,
        "group/keycap inline-flex cursor-pointer select-none items-center rounded-pui-lg p-1 font-medium text-pui-foreground",
        rootSizes[size],
        className,
      )}
    >
      <span aria-hidden="true" className={cn(blockReset, "inline-flex items-center gap-1")}>
        {caps.map((cap, i) => (
          <motion.kbd
            key={`${i}-${cap}`}
            initial={false}
            animate={{ y: pressed ? 3 : 0 }}
            transition={reduced ? { duration: 0 } : springs.press}
            className={cn(
              blockReset,
              "inline-flex items-center justify-center rounded-pui-md border border-pui-border bg-pui-surface font-mono font-semibold text-pui-surface-foreground",
              "bg-linear-to-b from-pui-surface to-pui-muted transition-shadow duration-100",
              pressed ? "shadow-[0_0_0_var(--pui-border)]" : "shadow-[0_3px_0_var(--pui-border),0_4px_8px_-2px_var(--pui-border)]",
              capSizes[size],
            )}
          >
            {cap}
          </motion.kbd>
        ))}
      </span>
      {children ? <span className={cn(blockReset, "whitespace-nowrap")}>{children}</span> : <span className={cn(blockReset, "sr-only")}>{spoken}</span>}
    </button>
  );
});
