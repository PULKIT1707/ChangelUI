"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface CommentPin {
  id: string;
  /** Position as a fraction of the canvas, 0..1 from the left. */
  x: number;
  /** Position as a fraction of the canvas, 0..1 from the top. */
  y: number;
  author: string;
  text: string;
  /** Short time label, for example "2h". */
  time?: string;
  resolved?: boolean;
}
export interface CommentPinsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onChange"> {
  /** The canvas: an image, a mockup, a chart. */
  children: React.ReactNode;
  /** Pins (controlled). */
  pins?: readonly CommentPin[];
  /** Initial pins when uncontrolled. */
  defaultPins?: readonly CommentPin[];
  onPinsChange?: (pins: CommentPin[]) => void;
  /** Drop mode (controlled): a click on the canvas places a new pin. */
  adding?: boolean;
  onAddingChange?: (adding: boolean) => void;
  /** Author name for new comments. Default "You". */
  currentUser?: string;
  /** Show resolved pins (faded). Default false. */
  showResolved?: boolean;
  /** Accessible name of the canvas. Default "Commentable canvas". */
  label?: string;
}
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("") || "?";
const clamp01 = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));
/**
 * Comment pins over any canvas, the way design tools do review: turn on drop mode, click to place
 * a pin, type and press Enter. Pins open a small thread card with Resolve and Delete; Escape
 * closes it and returns focus to the pin. Keyboard: Enter on the canvas drops a pin at its center.
 */
export const CommentPins = React.forwardRef<HTMLDivElement, CommentPinsProps>(function CommentPins(
  {
    children,
    pins: pinsProp,
    defaultPins = [],
    onPinsChange,
    adding: addingProp,
    onAddingChange,
    currentUser = "You",
    showResolved = false,
    label = "Commentable canvas",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const uid = React.useId();
  const [ownPins, setOwnPins] = React.useState<CommentPin[]>(() => [...defaultPins]);
  const pins = pinsProp ?? ownPins;
  const [ownAdding, setOwnAdding] = React.useState(false);
  const adding = addingProp ?? ownAdding;
  const [open, setOpen] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<{ x: number; y: number } | null>(null);
  const [text, setText] = React.useState("");
  const [said, setSaid] = React.useState("");
  const pinRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const seq = React.useRef(0);
  const cardFocusRef = React.useRef<HTMLButtonElement>(null);
  const draftRef = React.useRef<HTMLTextAreaElement>(null);
  // Move focus into the thread card or the composer when it opens.
  React.useEffect(() => {
    if (open) cardFocusRef.current?.focus();
  }, [open]);
  const drafting = draft !== null;
  React.useEffect(() => {
    if (drafting) draftRef.current?.focus();
  }, [drafting]);
  const commit = (next: CommentPin[]) => {
    if (pinsProp === undefined) setOwnPins(next);
    onPinsChange?.(next);
  };
  const setAdding = (v: boolean) => {
    if (addingProp === undefined) setOwnAdding(v);
    onAddingChange?.(v);
  };
  const visible = pins.filter((p) => showResolved || !p.resolved);
  const numberOf = (id: string) => pins.findIndex((p) => p.id === id) + 1;
  const drop = (x: number, y: number) => {
    setOpen(null);
    setText("");
    setDraft({ x: clamp01(x), y: clamp01(y) });
  };
  const onCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!adding || draft) return;
    const r = e.currentTarget.getBoundingClientRect();
    drop((e.clientX - r.left) / Math.max(1, r.width), (e.clientY - r.top) / Math.max(1, r.height));
  };
  const submit = () => {
    if (!draft || !text.trim()) return;
    const pin: CommentPin = { id: `${uid}-${++seq.current}-${pins.length}`, x: draft.x, y: draft.y, author: currentUser, text: text.trim(), time: "now" };
    commit([...pins, pin]);
    setDraft(null);
    setText("");
    setAdding(false);
    setSaid(`Comment ${pins.length + 1} added`);
    requestAnimationFrame(() => pinRefs.current.get(pin.id)?.focus());
  };
  const closeCard = (id: string) => {
    setOpen(null);
    requestAnimationFrame(() => pinRefs.current.get(id)?.focus());
  };
  const resolve = (id: string) => {
    const pin = pins.find((p) => p.id === id);
    commit(pins.map((p) => (p.id === id ? { ...p, resolved: !p.resolved } : p)));
    setSaid(pin?.resolved ? "Comment reopened" : "Comment resolved");
    if (!pin?.resolved && !showResolved) setOpen(null);
  };
  const remove = (id: string) => {
    commit(pins.filter((p) => p.id !== id));
    setOpen(null);
    setSaid("Comment deleted");
  };
  const side = (p: { x: number; y: number }) => ({ flipX: p.x > 0.6, flipY: p.y > 0.6 });
  /* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- in drop mode the canvas is the keyboard surface: Enter places a pin at its center */
  return (
    <div ref={ref} data-adding={adding || undefined} {...props} className={cn(blockReset, "relative inline-block", className)}>
      <div
        role="group"
        aria-label={adding ? `${label}. Click to place a comment, or press Enter for the center.` : label}
        tabIndex={adding ? 0 : undefined}
        onClick={onCanvasClick}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (adding && !draft && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            drop(0.5, 0.5);
          } else if (e.key === "Escape" && adding) setAdding(false);
        }}
        className={cn(blockReset, focusRing, "relative block rounded-pui-lg", adding ? "cursor-crosshair" : "")}
      >
        {children}
      </div>
      <AnimatePresence>
        {visible.map((p) => {
          const n = numberOf(p.id);
          const isOpen = open === p.id;
          const { flipX, flipY } = side(p);
          return (
            <motion.div
              key={p.id}
              className={cn(blockReset, "absolute z-10", isOpen ? "z-20" : "")}
              style={{ left: `${clamp01(p.x) * 100}%`, top: `${clamp01(p.y) * 100}%` }}
              initial={reduced ? false : { scale: 0, y: -14, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { scale: 0, opacity: 0 }}
              transition={reduced ? { duration: 0 } : springs.bouncy}
            >
              <button
                ref={(el) => {
                  if (el) pinRefs.current.set(p.id, el);
                  else pinRefs.current.delete(p.id);
                }}
                type="button"
                aria-label={`Comment ${n} by ${p.author}${p.resolved ? ", resolved" : ""}: ${p.text}`}
                aria-expanded={isOpen}
                aria-controls={isOpen ? `${uid}-card-${p.id}` : undefined}
                onClick={() => {
                  if (isOpen) closeCard(p.id);
                  else {
                    setDraft(null);
                    setOpen(p.id);
                  }
                }}
                className={cn(
                  controlReset,
                  focusRing,
                  "-ml-1 -mt-8 grid size-8 cursor-pointer place-items-center rounded-pui-full rounded-bl-[3px] border-2 border-pui-background text-[11px] font-bold shadow-md transition-transform hover:scale-110",
                  p.resolved ? "bg-pui-muted text-pui-muted-foreground opacity-70" : "bg-pui-primary text-pui-primary-foreground",
                )}
              >
                {p.resolved ? "✓" : initials(p.author)}
              </button>
              {isOpen ? (
                <motion.div
                  id={`${uid}-card-${p.id}`}
                  role="dialog"
                  aria-label={`Comment ${n}`}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.stopPropagation();
                      closeCard(p.id);
                    }
                  }}
                  className={cn(
                    blockReset,
                    "absolute w-64 rounded-pui-lg border border-pui-border bg-pui-surface p-3 text-left text-pui-foreground shadow-lg",
                    flipX ? "right-2" : "left-6",
                    flipY ? "bottom-2" : "-top-8",
                  )}
                  initial={reduced ? false : { opacity: 0, y: 4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={reduced ? { duration: 0 } : springs.snappy}
                >
                  <div className={cn(blockReset, "flex items-center gap-2")}>
                    <span aria-hidden="true" className={cn(blockReset, "grid size-6 place-items-center rounded-pui-full bg-pui-muted text-[10px] font-bold")}>
                      {initials(p.author)}
                    </span>
                    <span className={cn(blockReset, "text-sm font-semibold")}>{p.author}</span>
                    {p.time ? <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{p.time}</span> : null}
                    <span className={cn(blockReset, "ml-auto text-xs tabular-nums text-pui-muted-foreground")}>#{n}</span>
                  </div>
                  <p className={cn(blockReset, "mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed")}>{p.text}</p>
                  <div className={cn(blockReset, "mt-3 flex gap-1.5")}>
                    <button
                      ref={cardFocusRef}
                      type="button"
                      onClick={() => resolve(p.id)}
                      className={cn(controlReset, focusRing, "h-7 cursor-pointer rounded-pui-md bg-pui-muted px-2.5 text-xs font-medium hover:bg-pui-border")}
                    >
                      {p.resolved ? "Reopen" : "Resolve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(p.id)}
                      className={cn(controlReset, focusRing, "h-7 cursor-pointer rounded-pui-md px-2.5 text-xs font-medium text-pui-danger hover:bg-pui-muted")}
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => closeCard(p.id)}
                      className={cn(controlReset, focusRing, "ml-auto h-7 cursor-pointer rounded-pui-md px-2.5 text-xs text-pui-muted-foreground hover:bg-pui-muted")}
                    >
                      Close
                    </button>
                  </div>
                </motion.div>
              ) : null}
            </motion.div>
          );
        })}
      </AnimatePresence>
      {draft ? (
        <div className={cn(blockReset, "absolute z-30")} style={{ left: `${draft.x * 100}%`, top: `${draft.y * 100}%` }}>
          <span aria-hidden="true" className={cn(blockReset, "-ml-1 -mt-8 grid size-8 place-items-center rounded-pui-full rounded-bl-[3px] border-2 border-pui-background bg-pui-primary text-[11px] font-bold text-pui-primary-foreground shadow-md")}>
            {initials(currentUser)}
          </span>
          <motion.form
            aria-label="New comment"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className={cn(
              blockReset,
              "absolute flex w-64 flex-col gap-2 rounded-pui-lg border border-pui-border bg-pui-surface p-2 shadow-lg",
              side(draft).flipX ? "right-2" : "left-6",
              side(draft).flipY ? "bottom-2" : "-top-8",
            )}
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduced ? { duration: 0 } : springs.snappy}
          >
            <textarea
              ref={draftRef}
              rows={2}
              value={text}
              aria-label="Comment"
              placeholder="Add a comment"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setDraft(null);
                }
              }}
              className={cn(controlReset, focusRing, "w-full resize-none rounded-pui-md bg-pui-background px-2 py-1.5 text-sm text-pui-foreground placeholder:text-pui-muted-foreground")}
            />
            <div className={cn(blockReset, "flex items-center justify-between gap-2")}>
              <span className={cn(blockReset, "text-[11px] text-pui-muted-foreground")}>Enter to post · Shift+Enter new line</span>
              <button
                type="submit"
                disabled={!text.trim()}
                className={cn(controlReset, focusRing, "h-7 cursor-pointer rounded-pui-md bg-pui-primary px-2.5 text-xs font-semibold text-pui-primary-foreground disabled:cursor-not-allowed disabled:opacity-50")}
              >
                Post
              </button>
            </div>
          </motion.form>
        </div>
      ) : null}
      <span role="status" aria-live="polite" className={cn(blockReset, "sr-only")}>
        {said}
      </span>
    </div>
  );
});
