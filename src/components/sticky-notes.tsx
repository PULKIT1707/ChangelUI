"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { useDrag } from "../lib/drag";
import { GripVerticalIcon, PlusIcon, XIcon } from "../lib/icons";
import { djb2 } from "../lib/ids";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface StickyNote {
  id: string;
  text: string;
  /** Paper color. Default the first of `colors`. */
  color?: Tone;
  /** Position in px from the board's top-left corner. Default: laid out in a grid by index. */
  x?: number;
  y?: number;
}

export interface StickyNotesProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Controlled notes. */
  notes?: StickyNote[];
  /** Initial notes when uncontrolled. Default []. */
  defaultNotes?: StickyNote[];
  /** Called with the next notes after any add, edit, recolor, move or delete. */
  onNotesChange?: (notes: StickyNote[]) => void;
  /** Paper colors offered, in cycle order. Default warning, info, success, danger, primary. */
  colors?: Tone[];
  /** Board height in px. Default 420. */
  height?: number;
  /** Accessible name of the board. Default "Sticky notes". */
  label?: string;
  /** Text of the add button. Default "Add note". Pass null to hide it. */
  addLabel?: string | null;
  /** Placeholder of an empty note. Default "Write something…". */
  placeholder?: string;
  /** Makes ids for new notes. Default a counter-based id. */
  createId?: () => string;
}

const NOTE_W = 176;
const NOTE_H = 160;
const GAP = 16;
const COLOR_NAME: Record<Tone, string> = {
  warning: "yellow",
  info: "blue",
  success: "green",
  danger: "pink",
  primary: "violet",
  neutral: "gray",
};
const DEFAULT_COLORS: Tone[] = ["warning", "info", "success", "danger", "primary"];

function autoPosition(index: number): { x: number; y: number } {
  return { x: GAP + (index % 4) * (NOTE_W + GAP), y: GAP + Math.floor(index / 4) * (NOTE_H + GAP) };
}

let idCounter = 0;
const defaultCreateId = () => `note-${Date.now().toString(36)}-${(idCounter++).toString(36)}`;

interface NoteProps {
  note: StickyNote;
  index: number;
  pos: { x: number; y: number };
  color: Tone;
  active: boolean;
  reduced: boolean;
  placeholder: string;
  focusOnMount: boolean;
  hintId: string;
  clamp: (x: number, y: number) => { x: number; y: number };
  onActivate: () => void;
  onChange: (patch: Partial<StickyNote>) => void;
  onCycleColor: () => void;
  onDelete: () => void;
}

function Note({ note, index, pos, color, active, reduced, placeholder, focusOnMount, hintId, clamp, onActivate, onChange, onCycleColor, onDelete }: NoteProps) {
  const handleRef = React.useRef<HTMLButtonElement>(null);
  const textRef = React.useRef<HTMLTextAreaElement>(null);
  const [drag, setDrag] = React.useState<{ x: number; y: number } | null>(null);
  const origin = React.useRef(pos);
  const tilt = (djb2(note.id) % 7) - 3;
  const name = `Note ${index + 1}`;

  React.useEffect(() => {
    if (focusOnMount) textRef.current?.focus();
  }, [focusOnMount]);

  useDrag(handleRef, {
    onStart: () => {
      origin.current = pos;
      onActivate();
    },
    onMove: ({ dx, dy }) => setDrag(clamp(origin.current.x + dx, origin.current.y + dy)),
    onEnd: ({ dx, dy }) => {
      setDrag(null);
      const next = clamp(origin.current.x + dx, origin.current.y + dy);
      onChange({ x: next.x, y: next.y });
    },
  });

  const at = drag ?? pos;
  return (
    <motion.div
      role="group"
      aria-label={name}
      data-note=""
      data-dragging={drag ? "" : undefined}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: drag && !reduced ? 1.04 : 1, rotate: drag ? 0 : tilt }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
      transition={reduced ? { duration: 0 } : springs.bouncy}
      onFocusCapture={onActivate}
      style={{ left: at.x, top: at.y, width: NOTE_W, height: NOTE_H, zIndex: drag ? 30 : active ? 20 : 1 }}
      className={cn(
        blockReset,
        toneClasses[color],
        "absolute flex flex-col rounded-pui-sm bg-[color-mix(in_oklab,var(--pui-tone)_26%,var(--pui-surface))] text-pui-foreground",
        drag ? "shadow-pui-xl" : "shadow-pui-md",
      )}
    >
      <div className={cn(blockReset, "flex h-7 shrink-0 items-center gap-0.5 px-1")}>
        <button
          ref={handleRef}
          type="button"
          aria-label={`Move ${name.toLowerCase()}`}
          aria-describedby={hintId}
          onKeyDown={(e) => {
            const delta = e.shiftKey ? 48 : 12;
            const moves: Record<string, [number, number]> = { ArrowLeft: [-delta, 0], ArrowRight: [delta, 0], ArrowUp: [0, -delta], ArrowDown: [0, delta] };
            const m = moves[e.key];
            if (!m) return;
            e.preventDefault();
            const next = clamp(pos.x + m[0], pos.y + m[1]);
            onChange({ x: next.x, y: next.y });
          }}
          className={cn(
            controlReset,
            focusRing,
            "flex h-6 flex-1 cursor-grab touch-none items-center justify-center rounded-pui-sm text-pui-foreground/50 hover:bg-(--pui-tone)/15 active:cursor-grabbing",
          )}
        >
          <GripVerticalIcon className="size-3.5 rotate-90" />
        </button>
        <button
          type="button"
          aria-label={`Change color of ${name.toLowerCase()}, now ${COLOR_NAME[color]}`}
          onClick={onCycleColor}
          className={cn(controlReset, focusRing, "flex size-6 cursor-pointer items-center justify-center rounded-pui-sm hover:bg-(--pui-tone)/15")}
        >
          <span aria-hidden="true" className={cn(blockReset, "size-3 rounded-full bg-(--pui-tone) ring-2 ring-pui-surface")} />
        </button>
        <button
          type="button"
          aria-label={`Delete ${name.toLowerCase()}`}
          onClick={onDelete}
          className={cn(controlReset, focusRing, "flex size-6 cursor-pointer items-center justify-center rounded-pui-sm text-pui-foreground/60 hover:bg-(--pui-tone)/15 hover:text-pui-foreground")}
        >
          <XIcon className="size-3.5" />
        </button>
      </div>
      <textarea
        ref={textRef}
        aria-label={`${name} text`}
        value={note.text}
        placeholder={placeholder}
        onChange={(e) => onChange({ text: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === "Backspace" && note.text === "") {
            e.preventDefault();
            onDelete();
          }
        }}
        className={cn(
          controlReset,
          focusRing,
          "mx-1.5 mb-1.5 min-h-0 flex-1 resize-none rounded-pui-sm px-1.5 py-1 text-sm leading-snug font-medium text-pui-foreground placeholder:text-pui-foreground/40",
        )}
      />
    </motion.div>
  );
}

/**
 * A lightweight wall of sticky notes for retros, brainstorms and planning: add a note and start
 * typing, recolor it, drag it by its tape strip or move it with the arrow keys (Shift for bigger
 * steps), and delete it with its button or Backspace on an empty note. Notes keep a stable tilt,
 * straighten and lift while dragged, and stay inside the board. Adds, deletes and recolors are
 * announced; reduced motion drops the pop-in and the lift.
 */
export const StickyNotes = React.forwardRef<HTMLDivElement, StickyNotesProps>(function StickyNotes(
  {
    notes: notesProp,
    defaultNotes = [],
    onNotesChange,
    colors = DEFAULT_COLORS,
    height = 420,
    label = "Sticky notes",
    addLabel = "Add note",
    placeholder = "Write something…",
    createId = defaultCreateId,
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [notes, setNotes] = useControllableState({ value: notesProp, defaultValue: defaultNotes, onChange: onNotesChange, name: "notes" });
  const boardRef = React.useRef<HTMLDivElement>(null);
  const addRef = React.useRef<HTMLButtonElement>(null);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [focusId, setFocusId] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState("");
  const hintId = `${React.useId()}-hint`;
  const palette = colors.length > 0 ? colors : DEFAULT_COLORS;

  const clamp = React.useCallback(
    (x: number, y: number) => {
      const width = boardRef.current?.clientWidth || NOTE_W + GAP * 2;
      return {
        x: Math.round(Math.min(Math.max(0, x), Math.max(0, width - NOTE_W))),
        y: Math.round(Math.min(Math.max(0, y), Math.max(0, height - NOTE_H))),
      };
    },
    [height],
  );

  const update = (id: string, patch: Partial<StickyNote>) => setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));

  const add = () => {
    const id = createId();
    const spot = clamp(autoPosition(notes.length).x, autoPosition(notes.length).y);
    setNotes((prev) => [...prev, { id, text: "", color: palette[prev.length % palette.length], ...spot }]);
    setFocusId(id);
    setActiveId(id);
    setMessage(`Note ${notes.length + 1} added`);
  };

  const remove = (id: string, index: number) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setMessage(`Note ${index + 1} deleted`);
    addRef.current?.focus();
  };

  return (
    <div ref={ref} {...props} style={style} className={cn(blockReset, "flex flex-col gap-3", className)}>
      {addLabel !== null ? (
        <div className={cn(blockReset, "flex items-center justify-between gap-3")}>
          <span className={cn(blockReset, "text-sm text-pui-muted-foreground")}>
            {notes.length} {notes.length === 1 ? "note" : "notes"}
          </span>
          <button
            ref={addRef}
            type="button"
            onClick={add}
            className={cn(
              controlReset,
              focusRing,
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-md border border-pui-border bg-pui-surface px-3 text-sm font-medium text-pui-foreground shadow-pui-xs hover:bg-pui-muted",
            )}
          >
            <PlusIcon className="size-4" />
            {addLabel}
          </button>
        </div>
      ) : null}
      <div
        ref={boardRef}
        role="region"
        aria-label={label}
        className={cn(
          blockReset,
          "relative w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-muted/40 bg-[radial-gradient(var(--pui-border)_1px,transparent_1px)] bg-size-[18px_18px]",
        )}
        style={{ height }}
      >
        <AnimatePresence initial={false}>
          {notes.map((note, index) => {
            const color = note.color ?? palette[0] ?? "warning";
            return (
              <Note
                key={note.id}
                note={note}
                index={index}
                pos={note.x !== undefined && note.y !== undefined ? { x: note.x, y: note.y } : autoPosition(index)}
                color={color}
                active={activeId === note.id}
                reduced={reduced}
                placeholder={placeholder}
                focusOnMount={focusId === note.id}
                hintId={hintId}
                clamp={clamp}
                onActivate={() => setActiveId(note.id)}
                onChange={(patch) => update(note.id, patch)}
                onCycleColor={() => {
                  const next = palette[(palette.indexOf(color) + 1) % palette.length] ?? color;
                  update(note.id, { color: next });
                  setMessage(`Note ${index + 1} is now ${COLOR_NAME[next]}`);
                }}
                onDelete={() => remove(note.id, index)}
              />
            );
          })}
        </AnimatePresence>
        {notes.length === 0 ? (
          <p className={cn(blockReset, "absolute inset-0 flex items-center justify-center text-sm text-pui-muted-foreground")}>
            No notes yet.
          </p>
        ) : null}
      </div>
      <span id={hintId} className="sr-only">
        Drag, or use the arrow keys to move. Hold Shift to move faster.
      </span>
      <span role="status" className="sr-only">
        {message}
      </span>
    </div>
  );
});
