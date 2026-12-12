"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon, PencilIcon, PlusIcon, RotateCcwIcon, TriangleAlertIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Checkbox } from "./checkbox";

export interface OptimisticItem {
  id: string;
  text: string;
  done?: boolean;
}

export interface OptimisticPatch {
  text?: string;
  done?: boolean;
}

export type OptimisticRowStatus = "idle" | "creating" | "updating" | "failed";

export interface OptimisticRowState {
  status: OptimisticRowStatus;
  /** What failed, for a failed row. */
  failedAction?: "create" | "update" | "delete";
  error?: string;
}

export interface OptimisticListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Confirmed (saved) items. Controlled with onItemsChange; or use defaultItems. */
  items?: readonly OptimisticItem[];
  defaultItems?: readonly OptimisticItem[];
  /** The confirmed list after a request succeeds. */
  onItemsChange?: (items: OptimisticItem[]) => void;
  /** Saves a new item and resolves with it (with its real id). Shows the composer. */
  onCreate?: (text: string) => Promise<OptimisticItem>;
  /** Saves a change; resolve with the saved item, or nothing to keep the patch. Enables edit and check. */
  onUpdate?: (item: OptimisticItem, patch: OptimisticPatch) => Promise<OptimisticItem | void>;
  /** Shows a delete button per row. */
  onDelete?: (item: OptimisticItem) => Promise<unknown>;
  /** List name and heading. Default "Items". */
  label?: string;
  /** Default "Add an item…". */
  placeholder?: string;
  /** Where new rows go. Default "end". */
  addPosition?: "start" | "end";
  /** Shown with no rows. */
  emptyText?: React.ReactNode;
  /** Error text for a rejected request. Default: the Error message, or "Couldn't save". */
  errorText?: (error: unknown, action: "create" | "update" | "delete") => string;
  /** Replaces the text of each row (state tells you saving / failed). */
  renderItem?: (item: OptimisticItem, state: OptimisticRowState) => React.ReactNode;
}

type Op =
  | { kind: "create"; key: string; text: string; failed: boolean; error?: string; seq: number }
  | { kind: "update"; key: string; id: string; patch: OptimisticPatch; failed: boolean; error?: string; seq: number }
  | { kind: "delete"; key: string; id: string; failed: boolean; error?: string; seq: number };

interface Row {
  key: string;
  item: OptimisticItem;
  /** Confirmed item, for rows that exist on the server. */
  saved?: OptimisticItem;
  op?: Op;
  state: OptimisticRowState;
}

const defaultError = (error: unknown) => (error instanceof Error && error.message ? error.message : "Couldn't save");

let tempCounter = 0;

function TrashGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props} className={cn(blockReset, "block shrink-0", props.className)}>
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
    </svg>
  );
}

function Spinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" className={cn(blockReset, "block size-3.5 shrink-0 animate-spin motion-reduce:animate-none", className)}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const iconAction = cn(
  controlReset,
  focusRing,
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3.5",
);

const textAction = cn(
  controlReset,
  focusRing,
  "inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-pui-md px-1.5 text-xs font-semibold transition-colors [&_svg]:size-3",
);

function EditField({ initial, onSave, onCancel }: { initial: string; onSave: (text: string) => void; onCancel: () => void }) {
  const [draft, setDraft] = React.useState(initial);
  const ref = React.useRef<HTMLInputElement | null>(null);
  const done = React.useRef(false);
  React.useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  const finish = (save: boolean) => {
    if (done.current) return;
    done.current = true;
    const text = draft.trim();
    if (save && text && text !== initial) onSave(text);
    else onCancel();
  };
  return (
    <input
      ref={ref}
      aria-label="Edit item"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          finish(true);
        } else if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          finish(false);
        }
      }}
      className={cn(
        controlReset,
        focusRing,
        "h-7 w-full min-w-0 flex-1 rounded-pui-md border border-pui-ring bg-pui-background px-2 text-sm text-pui-foreground shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_20%,transparent)] outline-hidden",
      )}
    />
  );
}

/**
 * A list that saves to a server and feels instant: adds, edits, checks and deletes apply at once
 * while the request runs. New rows shimmer until saved and then keep their place when the real id
 * arrives; a failed request turns its row red with the reason, Retry and Discard (a failed delete
 * brings the row back where it was). Late responses from superseded edits are ignored. The ref
 * goes to the root.
 */
export const OptimisticList = React.forwardRef<HTMLDivElement, OptimisticListProps>(function OptimisticList(
  {
    items: itemsProp,
    defaultItems = [],
    onItemsChange,
    onCreate,
    onUpdate,
    onDelete,
    label = "Items",
    placeholder = "Add an item…",
    addPosition = "end",
    emptyText = "Nothing here yet.",
    errorText = defaultError,
    renderItem,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState<readonly OptimisticItem[]>(defaultItems);
  const items = itemsProp ?? inner;
  const itemsRef = useLatestRef(items);
  const [ops, setOps] = React.useState<readonly Op[]>([]);
  const opsRef = React.useRef<readonly Op[]>([]);
  const seqRef = React.useRef(0);
  /** Real id → the temp key its row was born with, so the row doesn't remount when saved. */
  const [aliases, setAliases] = React.useState<ReadonlyMap<string, string>>(() => new Map());
  const [justSaved, setJustSaved] = React.useState<ReadonlySet<string>>(() => new Set());
  const [editing, setEditing] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");
  const timers = React.useRef(new Set<ReturnType<typeof setTimeout>>());
  React.useEffect(() => {
    const set = timers.current;
    return () => {
      for (const t of set) clearTimeout(t);
    };
  }, []);

  const writeOps = (fn: (ops: readonly Op[]) => readonly Op[]) => {
    opsRef.current = fn(opsRef.current);
    setOps(opsRef.current);
  };
  const writeItems = (fn: (items: readonly OptimisticItem[]) => OptimisticItem[]) => {
    const next = fn(itemsRef.current);
    itemsRef.current = next;
    if (itemsProp === undefined) setInner(next);
    onItemsChange?.(next);
  };
  const isCurrent = (op: Op) => opsRef.current.some((o) => o.key === op.key && o.seq === op.seq);
  const flash = (key: string) => {
    setJustSaved((s) => new Set(s).add(key));
    const t = setTimeout(() => {
      timers.current.delete(t);
      setJustSaved((s) => {
        const next = new Set(s);
        next.delete(key);
        return next;
      });
    }, 1400);
    timers.current.add(t);
  };
  const fail = (op: Op, error: unknown, action: "create" | "update" | "delete", name: string) => {
    if (!isCurrent(op)) return;
    const message = errorText(error, action);
    writeOps((list) => list.map((o) => (o.key === op.key ? { ...o, failed: true, error: message } : o)));
    setAnnouncement(`Couldn't ${action === "create" ? "add" : action === "delete" ? "delete" : "save"} “${name}”. ${message}. Retry or discard.`);
  };

  const runCreate = (op: Extract<Op, { kind: "create" }>) => {
    if (!onCreate) return;
    setAnnouncement(`Adding “${op.text}”…`);
    onCreate(op.text).then(
      (saved) => {
        if (!isCurrent(op)) return;
        writeOps((list) => list.filter((o) => o.key !== op.key));
        setAliases((m) => new Map(m).set(saved.id, op.key));
        writeItems((list) => (addPosition === "start" ? [saved, ...list] : [...list, saved]));
        flash(op.key);
        setAnnouncement(`Added “${saved.text}”.`);
      },
      (error: unknown) => fail(op, error, "create", op.text),
    );
  };

  const runUpdate = (op: Extract<Op, { kind: "update" }>) => {
    const saved = itemsRef.current.find((i) => i.id === op.id);
    if (!onUpdate || !saved) return;
    onUpdate(saved, op.patch).then(
      (result) => {
        if (!isCurrent(op)) return;
        writeOps((list) => list.filter((o) => o.key !== op.key));
        writeItems((list) => list.map((i) => (i.id === op.id ? (result ?? { ...i, ...op.patch }) : i)));
        flash(op.key);
        setAnnouncement("Saved.");
      },
      (error: unknown) => fail(op, error, "update", saved.text),
    );
  };

  const runDelete = (op: Extract<Op, { kind: "delete" }>) => {
    const saved = itemsRef.current.find((i) => i.id === op.id);
    if (!onDelete || !saved) return;
    onDelete(saved).then(
      () => {
        if (!isCurrent(op)) return;
        writeOps((list) => list.filter((o) => o.key !== op.key));
        writeItems((list) => list.filter((i) => i.id !== op.id));
        setAnnouncement(`Deleted “${saved.text}”.`);
      },
      (error: unknown) => fail(op, error, "delete", saved.text),
    );
  };

  const create = (text: string) => {
    const op: Extract<Op, { kind: "create" }> = { kind: "create", key: `pui-tmp-${++tempCounter}`, text, failed: false, seq: ++seqRef.current };
    writeOps((list) => [...list, op]);
    runCreate(op);
  };

  const update = (row: Row, patch: OptimisticPatch) => {
    if (!row.saved) return;
    // A newer change folds into the pending one, so the server gets the whole intent.
    const prev = opsRef.current.find((o) => o.key === row.key);
    const merged = { ...(prev?.kind === "update" ? prev.patch : {}), ...patch };
    const op: Extract<Op, { kind: "update" }> = { kind: "update", key: row.key, id: row.saved.id, patch: merged, failed: false, seq: ++seqRef.current };
    writeOps((list) => [...list.filter((o) => o.key !== row.key), op]);
    runUpdate(op);
  };

  const remove = (row: Row) => {
    if (!row.saved) {
      // A draft that never saved: nothing to tell the server.
      writeOps((list) => list.filter((o) => o.key !== row.key));
      setAnnouncement(`Discarded “${row.item.text}”.`);
      return;
    }
    const op: Extract<Op, { kind: "delete" }> = { kind: "delete", key: row.key, id: row.saved.id, failed: false, seq: ++seqRef.current };
    writeOps((list) => [...list.filter((o) => o.key !== row.key), op]);
    setAnnouncement(`Deleting “${row.saved.text}”…`);
    runDelete(op);
  };

  const retry = (op: Op) => {
    const next = { ...op, failed: false, error: undefined, seq: ++seqRef.current } as Op;
    writeOps((list) => list.map((o) => (o.key === op.key ? next : o)));
    if (next.kind === "create") runCreate(next);
    else if (next.kind === "update") runUpdate(next);
    else runDelete(next);
  };

  const discard = (op: Op) => {
    writeOps((list) => list.filter((o) => o.key !== op.key));
    setAnnouncement(op.kind === "create" ? "Discarded." : op.kind === "update" ? "Change reverted." : "Kept the item.");
  };

  // Rows: confirmed items with their pending change applied, plus drafts that are saving.
  const byKey = new Map(ops.map((o) => [o.key, o]));
  const rows: Row[] = [];
  for (const saved of items) {
    const key = aliases.get(saved.id) ?? saved.id;
    const op = byKey.get(key);
    if (op?.kind === "delete" && !op.failed) continue;
    const item = op?.kind === "update" ? { ...saved, ...op.patch } : saved;
    const status: OptimisticRowStatus = op ? (op.failed ? "failed" : "updating") : "idle";
    rows.push({ key, item, saved, op, state: { status, failedAction: op?.failed ? op.kind : undefined, error: op?.error } });
  }
  const drafts: Row[] = ops.flatMap((op) =>
    op.kind === "create"
      ? [{ key: op.key, item: { id: op.key, text: op.text }, op, state: { status: op.failed ? "failed" : "creating", failedAction: op.failed ? "create" : undefined, error: op.error } }]
      : [],
  );
  const all = addPosition === "start" ? [...drafts.reverse(), ...rows] : [...rows, ...drafts];
  const saving = ops.filter((o) => !o.failed).length;
  const failed = ops.filter((o) => o.failed);

  const listId = `${id}-list`;
  const headingId = `${id}-label`;

  return (
    <div
      ref={ref}
      data-saving={saving > 0 ? "" : undefined}
      {...props}
      className={cn(blockReset, "flex w-full min-w-0 flex-col overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-sm", className)}
    >
      <div className={cn(blockReset, "flex items-center gap-2 border-b border-pui-border px-4 py-3")}>
        <h3 id={headingId} className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>
          {label}
        </h3>
        <span className={cn(blockReset, "rounded-pui-full bg-pui-muted px-1.5 text-xs leading-5 font-medium text-pui-muted-foreground tabular-nums")}>{all.length}</span>
        <span aria-hidden="true" className={cn(blockReset, "ms-auto inline-flex min-h-5 items-center gap-1.5 text-xs text-pui-muted-foreground")}>
          <AnimatePresence mode="popLayout" initial={false}>
            {saving > 0 ? (
              <motion.span key="saving" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={cn(blockReset, "inline-flex items-center gap-1.5")}>
                <Spinner /> Saving {saving}…
              </motion.span>
            ) : failed.length === 0 && items.length > 0 ? (
              <motion.span key="synced" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={cn(blockReset, "inline-flex items-center gap-1 text-pui-success-text")}>
                <CheckIcon className="size-3.5" /> All saved
              </motion.span>
            ) : null}
          </AnimatePresence>
        </span>
      </div>
      <ul id={listId} aria-labelledby={headingId} className={cn(listReset, "flex flex-col p-1.5")}>
        <AnimatePresence initial={false}>
          {all.map((row) => {
            const { status } = row.state;
            const isFailed = status === "failed";
            const isCreating = status === "creating";
            const isEditing = editing === row.key;
            const saved = justSaved.has(row.key);
            const canEdit = Boolean(onUpdate) && Boolean(row.saved) && !isCreating;
            return (
              <motion.li
                key={row.key}
                layout={reduced ? false : "position"}
                data-status={status}
                aria-busy={status === "creating" || status === "updating" || undefined}
                initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0, transition: { duration: durations.base, ease: easings.inQuint } }}
                transition={reduced ? { duration: durations.fast } : springs.smooth}
                className={cn(blockReset, "overflow-hidden")}
              >
                <div
                  className={cn(
                    blockReset,
                    "group/row relative my-0.5 flex min-h-10 items-start gap-2.5 overflow-hidden rounded-pui-lg border px-2.5 py-2 transition-colors",
                    isFailed ? "border-pui-danger/35 bg-pui-danger/6" : "border-transparent hover:bg-pui-muted/60",
                  )}
                >
                  {isCreating && !reduced ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        blockReset,
                        "pointer-events-none absolute inset-0 animate-pui-skeleton-shimmer bg-[linear-gradient(90deg,transparent,color-mix(in_oklab,var(--pui-foreground)_7%,transparent),transparent)] bg-size-[200%_100%]",
                      )}
                    />
                  ) : null}
                  {onUpdate ? (
                    <Checkbox
                      size="sm"
                      checked={row.item.done === true}
                      disabled={!canEdit}
                      aria-label={`Done: ${row.item.text}`}
                      onCheckedChange={(checked) => update(row, { done: checked })}
                      className="mt-1"
                    />
                  ) : null}
                  <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col gap-1")}>
                    {isEditing ? (
                      <EditField
                        initial={row.item.text}
                        onCancel={() => setEditing(null)}
                        onSave={(text) => {
                          setEditing(null);
                          update(row, { text });
                        }}
                      />
                    ) : (
                      <span
                        onDoubleClick={() => canEdit && setEditing(row.key)}
                        className={cn(
                          blockReset,
                          "min-w-0 py-0.5 text-sm leading-5 [overflow-wrap:anywhere]",
                          isCreating ? "text-pui-muted-foreground" : "text-pui-foreground",
                          row.item.done && "text-pui-muted-foreground line-through decoration-pui-muted-foreground/60",
                        )}
                      >
                        {renderItem ? renderItem(row.item, row.state) : row.item.text}
                      </span>
                    )}
                    {isFailed && row.op ? (
                      <div role="alert" className={cn(blockReset, "flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-pui-danger-text")}>
                        <TriangleAlertIcon className="size-3.5" />
                        <span className={cn(blockReset, "font-medium")}>
                          {row.state.failedAction === "delete" ? "Couldn't delete" : row.state.failedAction === "create" ? "Not added" : "Not saved"}: {row.state.error}
                        </span>
                        <span className={cn(blockReset, "ms-auto inline-flex gap-1")}>
                          <button type="button" onClick={() => row.op && retry(row.op)} className={cn(textAction, "text-pui-danger-text hover:bg-pui-danger/12")}>
                            <RotateCcwIcon />
                            Retry
                          </button>
                          <button type="button" onClick={() => row.op && discard(row.op)} className={cn(textAction, "text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}>
                            {row.state.failedAction === "delete" ? "Keep" : row.state.failedAction === "create" ? "Discard" : "Revert"}
                          </button>
                        </span>
                      </div>
                    ) : null}
                  </div>
                  <span className={cn(blockReset, "mt-0.5 inline-flex h-6 shrink-0 items-center gap-0.5")}>
                    <AnimatePresence mode="popLayout" initial={false}>
                      {isCreating || status === "updating" ? (
                        <motion.span key="spin" title="Saving…" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={cn(blockReset, "inline-flex size-6 items-center justify-center text-pui-muted-foreground")}>
                          <Spinner />
                        </motion.span>
                      ) : saved ? (
                        <motion.span
                          key="saved"
                          title="Saved"
                          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={reduced ? { duration: durations.fast } : springs.bouncy}
                          className={cn(blockReset, "inline-flex size-6 items-center justify-center text-pui-success-text")}
                        >
                          <CheckIcon className="size-3.5" />
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                    {canEdit && !isEditing ? (
                      <button
                        type="button"
                        aria-label={`Edit: ${row.item.text}`}
                        title="Edit"
                        onClick={() => setEditing(row.key)}
                        className={cn(iconAction, "sm:opacity-0 sm:group-focus-within/row:opacity-100 sm:group-hover/row:opacity-100")}
                      >
                        <PencilIcon />
                      </button>
                    ) : null}
                    {onDelete && row.saved && !(isFailed && row.state.failedAction === "delete") ? (
                      <button
                        type="button"
                        aria-label={`Delete: ${row.item.text}`}
                        title="Delete"
                        onClick={() => remove(row)}
                        className={cn(iconAction, "hover:text-pui-danger-text sm:opacity-0 sm:group-focus-within/row:opacity-100 sm:group-hover/row:opacity-100")}
                      >
                        <TrashGlyph />
                      </button>
                    ) : null}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
        {all.length === 0 ? <li className={cn(blockReset, "px-3 py-6 text-center text-sm text-pui-muted-foreground")}>{emptyText}</li> : null}
      </ul>
      {failed.length > 1 ? (
        <div className={cn(blockReset, "flex items-center gap-2 border-t border-pui-border bg-pui-danger/5 px-4 py-2 text-xs text-pui-danger-text")}>
          <TriangleAlertIcon className="size-3.5" />
          <span className={cn(blockReset, "font-medium")}>{failed.length} changes didn't save</span>
          <button type="button" onClick={() => failed.forEach(retry)} className={cn(textAction, "ms-auto text-pui-danger-text hover:bg-pui-danger/12")}>
            <RotateCcwIcon />
            Retry all
          </button>
        </div>
      ) : null}
      {onCreate ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = draft.trim();
            if (!text) return;
            create(text);
            setDraft("");
          }}
          className={cn(blockReset, "flex items-center gap-2 border-t border-pui-border p-2")}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder.replace(/…$/, "")}
            aria-controls={listId}
            className={cn(
              controlReset,
              focusRing,
              "h-9 min-w-0 flex-1 rounded-pui-md bg-transparent px-2.5 text-sm text-pui-foreground placeholder:text-pui-muted-foreground focus-visible:outline-offset-0",
            )}
          />
          <Button type="submit" size="sm" disabled={!draft.trim()} leadingIcon={<PlusIcon className="size-3.5" />}>
            Add
          </Button>
        </form>
      ) : null}
      <span role="status" className={cn(blockReset, "sr-only")}>
        {announcement}
      </span>
    </div>
  );
});
