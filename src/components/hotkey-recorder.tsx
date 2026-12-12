"use client";
import { AnimatePresence, motion, useAnimate } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, RotateCcwIcon, TriangleAlertIcon, XIcon } from "../lib/icons";
import { durations, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useIsClient } from "../lib/use-is-client";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Kbd } from "./kbd";

export type HotkeyPlatform = "auto" | "mac" | "other";

export interface HotkeyBinding {
  id: string;
  /** Combo like "mod+shift+k" (the ShortcutSheet format); null when unbound. */
  keys: string | null;
  label: string;
}

export interface ReservedHotkey {
  keys: string;
  /** What the browser or OS does with it, e.g. "Close the tab". */
  label: string;
  /** "blocked": pages can't capture it, so it's refused. "warn": allowed with a note. */
  level: "blocked" | "warn";
}

export interface HotkeyRecorderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Combo like "mod+shift+k", or null when unbound. Controlled with onValueChange. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (keys: string | null) => void;
  /** The factory default. Shows a Reset button while the value differs. */
  resetValue?: string | null;
  /** Other bindings, checked for conflicts. */
  bindings?: readonly HotkeyBinding[];
  /** This binding's id in `bindings`, so it never conflicts with itself. */
  bindingId?: string;
  /** "Reassign" on a conflict: take the combo and unbind the other action (by its id). */
  onReassign?: (bindingId: string) => void;
  /** Browser and OS combos to refuse or warn about. false turns the check off. Default RESERVED_HOTKEYS. */
  reserved?: readonly ReservedHotkey[] | false;
  /** Need ⌘/Ctrl, Alt or Ctrl (F-keys are fine alone). Default true. */
  requireModifier?: boolean;
  /** Key symbols. "auto" detects Apple devices after mount. Default "auto". */
  platform?: HotkeyPlatform;
  /** The action this records for, used in labels. Default "Shortcut". */
  label?: string;
  /** Shown with no combo. Default "Not set". */
  placeholder?: string;
  disabled?: boolean;
  /** Default "md". */
  size?: "sm" | "md";
}

/** Combos browsers keep for themselves (blocked) or that users expect to keep working (warn). */
export const RESERVED_HOTKEYS: readonly ReservedHotkey[] = [
  { keys: "mod+w", label: "Close the tab", level: "blocked" },
  { keys: "mod+t", label: "Open a new tab", level: "blocked" },
  { keys: "mod+n", label: "Open a new window", level: "blocked" },
  { keys: "mod+shift+n", label: "Open a private window", level: "blocked" },
  { keys: "mod+shift+t", label: "Reopen a closed tab", level: "blocked" },
  { keys: "mod+shift+w", label: "Close the window", level: "blocked" },
  { keys: "mod+q", label: "Quit the browser", level: "blocked" },
  { keys: "ctrl+tab", label: "Switch tabs", level: "blocked" },
  { keys: "ctrl+shift+tab", label: "Switch tabs", level: "blocked" },
  { keys: "alt+f4", label: "Close the window", level: "blocked" },
  { keys: "mod+c", label: "Copy", level: "warn" },
  { keys: "mod+v", label: "Paste", level: "warn" },
  { keys: "mod+x", label: "Cut", level: "warn" },
  { keys: "mod+z", label: "Undo", level: "warn" },
  { keys: "mod+a", label: "Select all", level: "warn" },
  { keys: "mod+f", label: "Find in page", level: "warn" },
  { keys: "mod+l", label: "Focus the address bar", level: "warn" },
  { keys: "mod+r", label: "Reload the page", level: "warn" },
  { keys: "mod+p", label: "Print", level: "warn" },
  { keys: "mod+s", label: "Save the page", level: "warn" },
  { keys: "mod+d", label: "Bookmark the page", level: "warn" },
];

type Modifier = "mod" | "ctrl" | "alt" | "shift" | "meta";
const MOD_ORDER: Record<string, number> = { mod: 0, ctrl: 1, alt: 2, shift: 3, meta: 4 };

const CODE_KEYS: Record<string, string> = {
  Space: "space",
  Enter: "enter",
  NumpadEnter: "enter",
  Escape: "escape",
  Backspace: "backspace",
  Delete: "delete",
  Tab: "tab",
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Home: "home",
  End: "end",
  PageUp: "pageup",
  PageDown: "pagedown",
  Insert: "insert",
  Minus: "-",
  Equal: "=",
  BracketLeft: "[",
  BracketRight: "]",
  Backslash: "\\",
  Semicolon: ";",
  Quote: "'",
  Comma: ",",
  Period: ".",
  Slash: "/",
  Backquote: "`",
};

const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta", "OS", "AltGraph", "CapsLock", "Fn", "FnLock", "Hyper", "Super"]);

const MAC_LABELS: Record<string, string> = { mod: "⌘", meta: "⌘", ctrl: "⌃", alt: "⌥", shift: "⇧" };
const OTHER_LABELS: Record<string, string> = { mod: "Ctrl", meta: "Win", ctrl: "Ctrl", alt: "Alt", shift: "Shift" };
const KEY_LABELS: Record<string, string> = {
  enter: "↵",
  escape: "Esc",
  backspace: "⌫",
  delete: "Del",
  tab: "Tab",
  space: "Space",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
  pageup: "PgUp",
  pagedown: "PgDn",
  home: "Home",
  end: "End",
  insert: "Ins",
  plus: "+",
};
const SPOKEN: Record<string, string> = {
  shift: "Shift",
  up: "Up arrow",
  down: "Down arrow",
  left: "Left arrow",
  right: "Right arrow",
  enter: "Enter",
  backspace: "Backspace",
  "/": "Slash",
  ".": "Period",
  ",": "Comma",
};

function detectMac(): boolean {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform ?? nav.platform ?? "");
}

/** "mod+Shift+K" -> ["mod", "shift", "k"] with modifiers first in a fixed order. A literal + is "plus". */
function tokens(keys: string): string[] {
  const parts = keys
    .toLowerCase()
    .split("+")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => (p === "cmd" || p === "command" ? "mod" : p === "control" ? "ctrl" : p === "option" ? "alt" : p === "esc" ? "escape" : p));
  const mods = Array.from(new Set(parts.filter((p) => p in MOD_ORDER))).sort((a, b) => (MOD_ORDER[a] ?? 0) - (MOD_ORDER[b] ?? 0));
  const key = parts.filter((p) => !(p in MOD_ORDER)).pop();
  return key ? [...mods, key] : mods;
}

/** Same combo on this platform? "mod" is ⌘ on Apple devices and Ctrl elsewhere. */
function resolved(keys: string, mac: boolean): string {
  const t = tokens(keys).map((k) => (k === "mod" ? (mac ? "meta" : "ctrl") : k));
  const key = t.filter((k) => !(k in MOD_ORDER));
  return [...Array.from(new Set(t.filter((k) => k in MOD_ORDER))).sort(), ...key].join("+");
}

/** Key caps for a combo, e.g. ["⌘", "⇧", "K"] on a Mac and ["Ctrl", "Shift", "K"] elsewhere. */
export function hotkeyParts(keys: string, platform: "mac" | "other" = "other"): string[] {
  const labels = platform === "mac" ? MAC_LABELS : OTHER_LABELS;
  return tokens(keys).map((k) => labels[k] ?? KEY_LABELS[k] ?? (k.length === 1 ? k.toUpperCase() : k.charAt(0).toUpperCase() + k.slice(1)));
}

/** A combo as text: "⌘⇧K" on a Mac, "Ctrl+Shift+K" elsewhere. */
export function formatHotkey(keys: string, platform: "mac" | "other" = "other"): string {
  return hotkeyParts(keys, platform).join(platform === "mac" ? "" : "+");
}

function spoken(keys: string, mac: boolean): string {
  return tokens(keys)
    .map((k) => {
      if (k === "mod") return mac ? "Command" : "Control";
      if (k === "meta") return mac ? "Command" : "Windows";
      if (k === "ctrl") return "Control";
      if (k === "alt") return mac ? "Option" : "Alt";
      return SPOKEN[k] ?? hotkeyParts(k)[0] ?? k;
    })
    .join(" ");
}

function eventModifiers(event: KeyboardEvent | React.KeyboardEvent, mac: boolean): Modifier[] {
  const mods: Modifier[] = [];
  if (mac ? event.metaKey : event.ctrlKey) mods.push("mod");
  if (mac && event.ctrlKey) mods.push("ctrl");
  if (event.altKey) mods.push("alt");
  if (event.shiftKey) mods.push("shift");
  if (!mac && event.metaKey) mods.push("meta");
  return mods;
}

/** The main key of an event by physical position (so ⌥K stays "k", not "˚"); null for modifiers. */
function eventKey(event: KeyboardEvent | React.KeyboardEvent): string | null {
  if (MODIFIER_KEYS.has(event.key)) return null;
  const { code } = event;
  if (/^Key[A-Z]$/.test(code)) return code.slice(3).toLowerCase();
  if (/^Digit[0-9]$/.test(code)) return code.slice(5);
  if (/^Numpad[0-9]$/.test(code)) return code.slice(6);
  if (/^F([1-9]|1[0-9]|2[0-4])$/.test(code)) return code.toLowerCase();
  if (CODE_KEYS[code]) return CODE_KEYS[code] ?? null;
  const k = event.key.toLowerCase();
  if (k === " " || k === "spacebar") return "space";
  if (k.startsWith("arrow")) return k.slice(5);
  return k === "+" ? "plus" : k || null;
}

/** The combo string for a keydown ("mod+shift+k"), or null when only modifiers are down. */
export function hotkeyFromEvent(event: KeyboardEvent | React.KeyboardEvent, platform: "mac" | "other" = "other"): string | null {
  const key = eventKey(event);
  return key ? [...eventModifiers(event, platform === "mac"), key].join("+") : null;
}

/** Does this keydown match the combo? Use it to bind what the recorder saved. */
export function matchesHotkey(event: KeyboardEvent | React.KeyboardEvent, keys: string, platform: "mac" | "other" = "other"): boolean {
  const combo = hotkeyFromEvent(event, platform);
  return combo !== null && resolved(combo, platform === "mac") === resolved(keys, platform === "mac");
}

const isFKey = (key: string) => /^f([1-9]|1[0-9]|2[0-4])$/.test(key);

type Notice =
  | { kind: "conflict"; keys: string; binding: HotkeyBinding }
  | { kind: "blocked"; keys: string; reserved: ReservedHotkey }
  | { kind: "warn"; keys: string; reserved: ReservedHotkey }
  | { kind: "modifier" }
  | { kind: "saved"; keys: string };

const sizes = {
  sm: { field: "h-8 min-w-36 gap-1 px-2 text-xs", kbd: "sm" as const, action: "size-8" },
  md: { field: "h-9 min-w-44 gap-1.5 px-2.5 text-sm", kbd: "md" as const, action: "size-9" },
};

const sideButton = cn(
  controlReset,
  focusRing,
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground [&_svg]:size-3.5",
);

const textButton = cn(
  controlReset,
  focusRing,
  "inline-flex h-6 shrink-0 cursor-pointer items-center rounded-pui-md px-2 text-xs font-semibold transition-colors",
);

function Caps({ keys, mac, size, reduced }: { keys: string; mac: boolean; size: "sm" | "md"; reduced: boolean }) {
  return (
    <span aria-hidden="true" className={cn(blockReset, "inline-flex items-center gap-1")}>
      {hotkeyParts(keys, mac ? "mac" : "other").map((part, i) => (
        <motion.span
          key={`${i}-${part}`}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={reduced ? { duration: durations.fast } : { ...springs.bouncy, delay: i * 0.03 }}
          className={cn(blockReset, "inline-flex")}
        >
          <Kbd size={sizes[size].kbd} className="font-sans text-pui-foreground">
            {part}
          </Kbd>
        </motion.span>
      ))}
    </span>
  );
}

/**
 * A field that records a keyboard shortcut. Focus it and press Enter (or click), then press the
 * combo: held modifiers show as key caps while you press, a combo without a modifier is refused,
 * combos the browser keeps (⌘W, ⌘T…) are refused with the reason, ones users rely on (⌘C, ⌘F…)
 * save with a note, and a combo another action already uses asks to Reassign or Cancel. Escape
 * cancels, Backspace clears. Symbols follow the platform (⌘ on Apple devices, Ctrl elsewhere) and
 * the value uses the ShortcutSheet format ("mod+shift+k"). The ref goes to the root.
 */
export const HotkeyRecorder = React.forwardRef<HTMLDivElement, HotkeyRecorderProps>(function HotkeyRecorder(
  {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    resetValue,
    bindings = [],
    bindingId,
    onReassign,
    reserved = RESERVED_HOTKEYS,
    requireModifier = true,
    platform = "auto",
    label = "Shortcut",
    placeholder = "Not set",
    disabled = false,
    size = "md",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const isClient = useIsClient();
  const mac = platform === "mac" || (platform === "auto" && isClient && detectMac());
  const id = React.useId();
  const [value, setValue] = useControllableState<string | null>({ value: valueProp, defaultValue, onChange: onValueChange });
  const [recording, setRecording] = React.useState(false);
  const [held, setHeld] = React.useState<Modifier[]>([]);
  const [notice, setNotice] = React.useState<Notice | null>(null);
  const [shakeScope, animate] = useAnimate<HTMLSpanElement>();
  const fieldRef = React.useRef<HTMLButtonElement | null>(null);
  /** A key the recorder consumed; its keyboard "click" (Space/Enter activation) must not toggle recording. */
  const consumed = React.useRef(false);
  const savedTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(savedTimer.current), []);

  const stop = React.useCallback(() => {
    setRecording(false);
    setHeld([]);
  }, []);

  // Leaving the window mid-recording (⌘Tab) would leave modifiers stuck: cancel instead.
  React.useEffect(() => {
    if (!recording) return;
    const onBlur = () => stop();
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [recording, stop]);

  const save = (keys: string | null, note: Notice | null) => {
    setValue(keys);
    clearTimeout(savedTimer.current);
    setNotice(note);
    if (note?.kind === "saved") savedTimer.current = setTimeout(() => setNotice((n) => (n?.kind === "saved" ? null : n)), 1600);
  };

  const conflictOf = (keys: string) =>
    bindings.find((b) => b.id !== bindingId && b.keys && resolved(b.keys, mac) === resolved(keys, mac));
  const reservedOf = (keys: string) => (reserved ? reserved.find((r) => resolved(r.keys, mac) === resolved(keys, mac)) : undefined);

  const capture = (keys: string) => {
    stop();
    const conflict = conflictOf(keys);
    if (conflict) {
      setNotice({ kind: "conflict", keys, binding: conflict });
      return;
    }
    const r = reservedOf(keys);
    save(keys, r ? { kind: "warn", keys, reserved: r } : { kind: "saved", keys });
  };

  const reject = (next: Notice) => {
    setNotice(next);
    if (!reduced && shakeScope.current) void animate(shakeScope.current, { x: [0, -5, 5, -3, 3, 0] }, { duration: 0.32, ease: "easeOut" });
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!recording) {
      consumed.current = false;
      if (notice?.kind === "conflict" && event.key === "Escape") {
        event.preventDefault();
        setNotice(null);
      } else if (notice?.kind === "conflict" && event.key === "Enter") {
        event.preventDefault();
        reassign();
      } else if ((event.key === "Backspace" || event.key === "Delete") && value) {
        event.preventDefault();
        save(null, null);
      }
      return;
    }
    const mods = eventModifiers(event, mac);
    const key = eventKey(event);
    consumed.current = true;
    // Plain Tab still moves focus, so the recorder never traps the keyboard.
    if (key === "tab" && mods.length === 0) {
      stop();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (!key) {
      setHeld(mods);
      return;
    }
    if (mods.length === 0 && key === "escape") {
      stop();
      setNotice(null);
      return;
    }
    if (mods.length === 0 && (key === "backspace" || key === "delete")) {
      stop();
      save(null, null);
      return;
    }
    const keys = [...mods, key].join("+");
    const r = reservedOf(keys);
    if (r?.level === "blocked") {
      reject({ kind: "blocked", keys, reserved: r });
      setHeld([]);
      return;
    }
    const hasModifier = mods.some((m) => m !== "shift");
    if (requireModifier && !hasModifier && !isFKey(key)) {
      reject({ kind: "modifier" });
      setHeld([]);
      return;
    }
    capture(keys);
  };

  const reassign = () => {
    if (notice?.kind !== "conflict") return;
    onReassign?.(notice.binding.id);
    save(notice.keys, { kind: "saved", keys: notice.keys });
    fieldRef.current?.focus();
  };

  const start = () => {
    if (disabled) return;
    setNotice(null);
    setHeld([]);
    setRecording(true);
    // Safari doesn't focus buttons on click; the keys must reach this one.
    fieldRef.current?.focus();
  };

  const showReset = resetValue !== undefined && value !== resetValue && !(value && resetValue && resolved(value, mac) === resolved(resetValue, mac));
  const s = sizes[size];
  const modName = mac ? "⌘, ⌥ or ⌃" : "Ctrl or Alt";
  const fmt = (keys: string) => formatHotkey(keys, mac ? "mac" : "other");

  let message: React.ReactNode = null;
  let tone: "danger" | "warning" | "success" | "muted" = "muted";
  if (notice?.kind === "conflict") {
    tone = "warning";
    message = (
      <>
        <span className={cn(blockReset, "min-w-0")}>
          <b className={cn(blockReset, "font-semibold")}>{fmt(notice.keys)}</b> is used by “{notice.binding.label}”.
        </span>
        <span className={cn(blockReset, "ms-auto inline-flex gap-1")}>
          <button type="button" onClick={reassign} className={cn(textButton, "bg-pui-warning/15 text-pui-warning-text hover:bg-pui-warning/25")}>
            Reassign
          </button>
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              fieldRef.current?.focus();
            }}
            className={cn(textButton, "text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
          >
            Cancel
          </button>
        </span>
      </>
    );
  } else if (notice?.kind === "blocked") {
    tone = "danger";
    message = (
      <span>
        <b className={cn(blockReset, "font-semibold")}>{fmt(notice.keys)}</b> is taken by the browser ({notice.reserved.label.toLowerCase()}). Try another.
      </span>
    );
  } else if (notice?.kind === "modifier") {
    tone = "danger";
    message = <span>Add {modName} so typing doesn't trigger it.</span>;
  } else if (notice?.kind === "warn") {
    tone = "warning";
    message = (
      <span>
        Saved. <b className={cn(blockReset, "font-semibold")}>{fmt(notice.keys)}</b> usually means “{notice.reserved.label}”, which this replaces here.
      </span>
    );
  } else if (notice?.kind === "saved") {
    tone = "success";
    message = <span>Saved {fmt(notice.keys)}.</span>;
  }

  const fieldLabel = `${label}: ${value ? spoken(value, mac) : placeholder}`;
  const recordingHint = "Recording. Press the new shortcut. Escape cancels, Backspace clears.";

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      data-recording={recording ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      {...props}
      className={cn(blockReset, "inline-flex min-w-0 flex-col gap-1.5", className)}
    >
      <div className={cn(blockReset, "flex items-center gap-1")}>
        <span ref={shakeScope} className={cn(blockReset, "inline-flex min-w-0")}>
        <button
          ref={fieldRef}
          type="button"
          disabled={disabled}
          aria-label={fieldLabel}
          aria-describedby={`${id}-hint`}
          aria-pressed={recording}
          onClick={(e) => {
            const swallow = consumed.current && e.detail === 0;
            consumed.current = false;
            if (swallow) return;
            if (recording) stop();
            else start();
          }}
          onKeyDown={onKeyDown}
          onKeyUp={(e) => {
            if (consumed.current && (e.key === " " || e.key === "Enter")) e.preventDefault();
            if (recording) setHeld(eventModifiers(e, mac));
          }}
          onBlur={() => {
            if (recording) stop();
          }}
          className={cn(
            controlReset,
            focusRing,
            "group/field relative inline-flex cursor-pointer items-center rounded-pui-md border bg-pui-background text-start transition-[border-color,box-shadow] duration-(--pui-duration-base) disabled:cursor-not-allowed disabled:opacity-50",
            s.field,
            recording
              ? "border-pui-ring shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_22%,transparent)]"
              : notice?.kind === "conflict"
                ? "border-pui-warning/60"
                : "border-pui-input hover:border-pui-muted-foreground/50",
          )}
        >
          {recording ? (
            <span className={cn(blockReset, "inline-flex min-w-0 flex-1 items-center gap-1.5")}>
              <span aria-hidden="true" className={cn(blockReset, "relative inline-flex size-2 shrink-0")}>
                <span className={cn(blockReset, "absolute inset-0 rounded-full bg-pui-danger opacity-60 motion-safe:animate-ping")} />
                <span className={cn(blockReset, "relative size-2 rounded-full bg-pui-danger")} />
              </span>
              {held.length > 0 ? (
                <Caps keys={held.join("+")} mac={mac} size={size} reduced={reduced} />
              ) : (
                <span className={cn(blockReset, "truncate text-pui-muted-foreground")}>Press keys…</span>
              )}
            </span>
          ) : value ? (
            <span className={cn(blockReset, "inline-flex min-w-0 flex-1 items-center")}>
              <Caps keys={value} mac={mac} size={size} reduced={reduced} />
            </span>
          ) : (
            <span className={cn(blockReset, "min-w-0 flex-1 truncate text-pui-muted-foreground")}>{placeholder}</span>
          )}
          <span aria-hidden="true" className={cn(blockReset, "ms-auto shrink-0 ps-2 text-[0.6875rem] font-medium text-pui-muted-foreground")}>
            {recording ? "Esc" : <span className={cn(blockReset, "opacity-0 transition-opacity group-hover/field:opacity-100 group-focus-visible/field:opacity-100")}>Record</span>}
          </span>
        </button>
        </span>
        {showReset ? (
          <button type="button" disabled={disabled} aria-label={`Reset ${label} to ${resetValue ? spoken(resetValue, mac) : "none"}`} title={resetValue ? `Reset to ${fmt(resetValue)}` : "Reset"} onClick={() => save(resetValue ?? null, null)} className={cn(sideButton, s.action)}>
            <RotateCcwIcon />
          </button>
        ) : null}
        {value && !recording ? (
          <button type="button" disabled={disabled} aria-label={`Clear ${label}`} title="Clear" onClick={() => save(null, null)} className={cn(sideButton, s.action)}>
            <XIcon />
          </button>
        ) : null}
      </div>
      <span id={`${id}-hint`} className={cn(blockReset, "sr-only")}>
        {recording ? recordingHint : "Press Enter to record a new shortcut, Backspace to clear."}
      </span>
      <AnimatePresence initial={false}>
        {message ? (
          <motion.div
            key="notice"
            initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduced ? { duration: durations.fast } : springs.smooth}
            // w-0 + min-w-full: as wide as the field row, so a long notice wraps instead of widening it.
            className={cn(blockReset, "w-0 min-w-full overflow-hidden")}
          >
            <div
              className={cn(
                blockReset,
                "flex items-start gap-1.5 rounded-pui-md px-2 py-1 text-xs leading-4",
                tone === "danger" && "bg-pui-danger/8 text-pui-danger-text",
                tone === "warning" && "bg-pui-warning/10 text-pui-warning-text",
                tone === "success" && "text-pui-success-text",
              )}
            >
              {tone === "success" ? <CheckIcon className="mt-px size-3.5" /> : <TriangleAlertIcon className="mt-px size-3.5" />}
              <span className={cn(blockReset, "flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1")}>{message}</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {notice?.kind === "blocked"
          ? `${spoken(notice.keys, mac)} is taken by the browser. Try another.`
          : notice?.kind === "modifier"
            ? "Add a modifier key."
            : recording
              ? "Recording."
              : notice?.kind === "conflict"
                ? `${spoken(notice.keys, mac)} is used by ${notice.binding.label}. Press Enter to reassign it, Escape to cancel.`
                : notice?.kind === "saved" || notice?.kind === "warn"
                  ? `Saved ${spoken(notice.keys, mac)}.`
                  : ""}
      </span>
    </div>
  );
});
