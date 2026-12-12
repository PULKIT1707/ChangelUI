"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { ChevronRightIcon, PlusIcon } from "../lib/icons";
import { easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PathFolder {
  name: string;
  children?: PathFolder[];
}

export interface PathInputProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Folder tree used for suggestions. */
  folders: PathFolder[];
  /** Segments, root first. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (segments: string[]) => void;
  /** Allow typing a folder that doesn't exist yet. Default true. */
  allowCreate?: boolean;
  /** Label of the root crumb. Default "Home". */
  rootLabel?: string;
  /** Accessible name of the field. Default "Folder path". */
  label?: string;
  /** Default "Type a folder…". */
  placeholder?: string;
  /** Submits the joined path ("a/b/c") with forms. */
  name?: string;
  /** Joins segments for the hidden input and paste splitting. Default "/". */
  separator?: string;
  disabled?: boolean;
  /** Override any label. */
  labels?: Partial<Record<"create" | "edit" | "noMatches" | "new", string>>;
}

const defaultLabels = {
  create: "Create “{name}”",
  edit: "Edit {name}",
  noMatches: "No folders here",
  new: "new",
};

function childrenAt(tree: PathFolder[], path: string[]): PathFolder[] | null {
  let level: PathFolder[] | undefined = tree;
  for (const seg of path) {
    const next: PathFolder | undefined = level?.find((f) => f.name.toLowerCase() === seg.toLowerCase());
    if (!next) return null;
    level = next.children ?? [];
  }
  return level ?? [];
}

type Option = { kind: "folder"; name: string; hasChildren: boolean } | { kind: "create"; name: string };

/**
 * Path field for moving and saving into nested folders: each segment is a chip you can click to
 * edit (the field reopens at that depth), and the trailing input autocompletes the folders inside
 * the current one. "/" or Enter accepts, Backspace on an empty field steps back up, pasting
 * "a/b/c" fills every segment, and folders that don't exist yet are marked new.
 */
export const PathInput = React.forwardRef<HTMLDivElement, PathInputProps>(function PathInput(
  {
    folders,
    value: valueProp,
    defaultValue,
    onValueChange,
    allowCreate = true,
    rootLabel = "Home",
    label = "Folder path",
    placeholder = "Type a folder…",
    name,
    separator = "/",
    disabled = false,
    labels,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaultLabels, ...labels };
  const id = React.useId();
  const listId = `${id}-list`;
  const [segments, setSegments] = useControllableState<string[]>({
    value: valueProp,
    defaultValue: defaultValue ?? [],
    onChange: onValueChange,
  });
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const level = childrenAt(folders, segments);
  const q = query.trim().toLowerCase();
  const options: Option[] = React.useMemo(() => {
    const list: Option[] = (level ?? [])
      .filter((f) => !q || f.name.toLowerCase().includes(q))
      .sort((a, b) => Number(!a.name.toLowerCase().startsWith(q)) - Number(!b.name.toLowerCase().startsWith(q)))
      .map((f) => ({ kind: "folder", name: f.name, hasChildren: !!f.children?.length }));
    if (allowCreate && q && !list.some((o) => o.name.toLowerCase() === q)) list.push({ kind: "create", name: query.trim() });
    return list;
  }, [level, q, query, allowCreate]);
  const activeIndex = Math.min(active, Math.max(0, options.length - 1));
  const expanded = open && !disabled && (options.length > 0 || !!q);

  const isNew = (index: number) => childrenAt(folders, segments.slice(0, index + 1)) === null;

  const push = (seg: string) => {
    const clean = seg.trim();
    if (!clean) return;
    setSegments([...segments, clean]);
    setQuery("");
    setActive(0);
    setOpen(true);
  };
  const accept = (option?: Option) => {
    const pick = option ?? options[activeIndex];
    if (pick) push(pick.name);
    else if (allowCreate && q) push(query);
  };
  const editAt = (index: number) => {
    if (disabled) return;
    setQuery(segments[index] ?? "");
    setSegments(segments.slice(0, index));
    setActive(0);
    setOpen(true);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (options.length ? (Math.min(i, options.length - 1) + 1) % options.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (options.length ? (Math.min(i, options.length - 1) - 1 + options.length) % options.length : 0));
    } else if (e.key === "Enter" || e.key === separator || (e.key === "Tab" && expanded && q)) {
      if (!q && e.key !== separator && !(e.key === "Enter" && expanded && options.length)) return;
      e.preventDefault();
      accept();
    } else if (e.key === "Backspace" && !query && segments.length) {
      e.preventDefault();
      editAt(segments.length - 1);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    }
  };

  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    if (!pasted.includes(separator)) return;
    e.preventDefault();
    const parts = pasted.split(separator).map((p) => p.trim()).filter(Boolean);
    const last = pasted.trim().endsWith(separator) ? "" : (parts.pop() ?? "");
    setSegments([...segments, ...parts]);
    setQuery(last);
    setOpen(true);
  };

  const chip = cn(
    controlReset,
    focusRing,
    "inline-flex h-7 max-w-40 items-center gap-1 rounded-pui-md px-2 text-sm font-medium text-pui-foreground transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted disabled:cursor-not-allowed",
  );
  const enter = reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85, x: -6 };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      data-disabled={disabled ? "" : undefined}
      {...props}
      className={cn(
        blockReset,
        "relative flex min-h-10 w-full flex-wrap items-center gap-0.5 rounded-pui-lg border border-pui-input bg-pui-background px-1.5 py-1 transition-[border-color,box-shadow] duration-(--pui-duration-base) focus-within:border-pui-ring focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--pui-ring)_25%,transparent)]",
        disabled && "opacity-50",
        className,
      )}
    >
      {name ? <input type="hidden" name={name} value={segments.join(separator)} /> : null}
      <ol aria-label={label} className={cn(listReset, "flex min-w-0 flex-wrap items-center gap-0.5")}>
        <li className={cn(blockReset, "flex items-center")}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setSegments([]);
              setQuery("");
              setOpen(true);
              inputRef.current?.focus();
            }}
            className={cn(chip, "text-pui-muted-foreground")}
          >
            {rootLabel}
          </button>
        </li>
        <AnimatePresence initial={false}>
          {segments.map((seg, i) => (
            <motion.li
              key={`${i}-${seg}`}
              layout={reduced ? false : "position"}
              initial={enter}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
              transition={reduced ? { duration: 0.1 } : springs.snappy}
              className={cn(blockReset, "flex items-center")}
            >
              <ChevronRightIcon aria-hidden="true" className="size-3.5 shrink-0 text-pui-muted-foreground" />
              <button
                type="button"
                disabled={disabled}
                aria-label={text.edit.replace("{name}", seg)}
                aria-current={i === segments.length - 1 && !query ? "location" : undefined}
                onClick={() => editAt(i)}
                data-new={isNew(i) ? "" : undefined}
                className={cn(chip)}
              >
                <span className={cn(blockReset, "truncate")}>{seg}</span>
                {isNew(i) ? (
                  <span className={cn(blockReset, "rounded-pui-full bg-pui-primary/12 px-1.5 text-[0.65rem] font-semibold uppercase leading-4 text-pui-primary")}>
                    {text.new}
                  </span>
                ) : null}
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
      <span className={cn(blockReset, "flex min-w-32 flex-1 items-center")}>
        {segments.length ? <ChevronRightIcon aria-hidden="true" className="size-3.5 shrink-0 text-pui-muted-foreground" /> : null}
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={label}
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={expanded && options.length ? `${id}-opt-${activeIndex}` : undefined}
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          value={query}
          placeholder={segments.length ? "" : placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          className={cn(controlReset, "h-7 min-w-0 flex-1 px-1.5 text-sm text-pui-foreground outline-hidden placeholder:text-pui-muted-foreground")}
        />
      </span>
      <AnimatePresence>
        {expanded ? (
          <motion.ul
            key="list"
            id={listId}
            role="listbox"
            aria-label={label}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.16, ease: easings.out }}
            className={cn(
              listReset,
              "absolute inset-x-0 top-[calc(100%+0.375rem)] z-20 max-h-60 origin-top overflow-auto rounded-pui-lg border border-pui-border bg-pui-surface p-1 text-pui-surface-foreground shadow-pui-lg",
            )}
          >
            {options.length === 0 ? (
              <li role="presentation" className={cn(blockReset, "px-2.5 py-2 text-sm text-pui-muted-foreground")}>
                {text.noMatches}
              </li>
            ) : (
              options.map((o, i) => (
                // Keyboard selection runs through the combobox input (aria-activedescendant).
                // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                <li
                  key={`${o.kind}-${o.name}`}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => accept(o)}
                  onMouseMove={() => setActive(i)}
                  className={cn(
                    blockReset,
                    "flex cursor-pointer items-center gap-2 rounded-pui-md px-2.5 py-1.5 text-sm",
                    i === activeIndex ? "bg-pui-muted text-pui-foreground" : "text-pui-surface-foreground",
                  )}
                >
                  {o.kind === "create" ? (
                    <PlusIcon aria-hidden="true" className="size-4 shrink-0 text-pui-primary" />
                  ) : (
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" className="size-4 shrink-0 text-pui-muted-foreground">
                      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v8.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
                    </svg>
                  )}
                  <span className={cn(blockReset, "min-w-0 flex-1 truncate")}>
                    {o.kind === "create" ? text.create.replace("{name}", o.name) : o.name}
                  </span>
                  {o.kind === "folder" && o.hasChildren ? (
                    <ChevronRightIcon aria-hidden="true" className="size-3.5 shrink-0 text-pui-muted-foreground" />
                  ) : null}
                </li>
              ))
            )}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
