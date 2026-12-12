"use client";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { CheckIcon, ChevronsUpDownIcon, SearchIcon } from "../lib/icons";
import { foldText } from "../lib/listbox";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { Avatar, type AvatarStatus } from "./avatar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface AssigneePerson {
  id: string;
  name: string;
  /** Shown under the name and searched, e.g. an email or a team. */
  detail?: string;
  avatarUrl?: string;
  status?: AvatarStatus;
}

export interface AssigneePickerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange"> {
  people: readonly AssigneePerson[];
  /** Selected person id, or null for unassigned. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  /** The signed-in user: adds "Assign to me" and a "(you)" tag. */
  currentUserId?: string;
  /** Shown first under "Suggested", e.g. recent or frequent assignees. */
  suggestedIds?: readonly string[];
  /** Offer "Unassigned" in the list. Default true. */
  allowUnassigned?: boolean;
  /** Field name used in the trigger's accessible name. Default "Assignee". */
  label?: string;
  /** Default "Unassigned". */
  placeholder?: string;
  /** Default "Search people". */
  searchPlaceholder?: string;
  /** Show only the avatar in the trigger (tables and cards). Default false. */
  compact?: boolean;
}

type Row =
  | { kind: "me"; key: string; person: AssigneePerson }
  | { kind: "none"; key: string }
  | { kind: "person"; key: string; person: AssigneePerson; group: string };

/**
 * The assignee control from issue trackers: a compact avatar trigger that opens a searchable list
 * with "Assign to me" on top, suggested people first, presence dots and full keyboard support.
 * Picking someone closes the list and returns focus to the trigger, whose name reads the new assignee.
 */
export const AssigneePicker = React.forwardRef<HTMLButtonElement, AssigneePickerProps>(function AssigneePicker(
  {
    people,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    currentUserId,
    suggestedIds,
    allowUnassigned = true,
    label = "Assignee",
    placeholder = "Unassigned",
    searchPlaceholder = "Search people",
    compact = false,
    disabled,
    className,
    ...props
  },
  ref,
) {
  const id = React.useId();
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
    name: "AssigneePicker",
  });
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const merged = React.useMemo(() => mergeRefs(triggerRef, ref), [ref]);

  const selected = people.find((p) => p.id === value) ?? null;
  const me = currentUserId ? people.find((p) => p.id === currentUserId) : undefined;
  const q = foldText(query.trim());

  const rows = React.useMemo<Row[]>(() => {
    const match = (p: AssigneePerson) => !q || foldText(`${p.name} ${p.detail ?? ""}`).includes(q);
    const list: Row[] = [];
    if (me && value !== me.id && !q) list.push({ kind: "me", key: "me", person: me });
    if (allowUnassigned && (!q || foldText(placeholder).includes(q))) list.push({ kind: "none", key: "none" });
    const suggested = new Set(suggestedIds ?? []);
    for (const p of people) if (suggested.has(p.id) && match(p)) list.push({ kind: "person", key: p.id, person: p, group: "Suggested" });
    for (const p of people) if (!suggested.has(p.id) && match(p)) list.push({ kind: "person", key: p.id, person: p, group: suggested.size ? "Everyone" : "" });
    return list;
  }, [people, q, me, value, allowUnassigned, placeholder, suggestedIds]);

  const index = Math.min(active, Math.max(0, rows.length - 1));
  const optionId = (i: number) => `${id}-opt-${i}`;

  React.useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [index]);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      setQuery("");
      setActive(0);
    }
  };

  const choose = (row: Row | undefined) => {
    if (!row) return;
    const next = row.kind === "none" ? null : row.person.id;
    setValue(next);
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const n = Math.max(rows.length, 1);
    if (event.key === "ArrowDown") setActive((index + 1) % n);
    else if (event.key === "ArrowUp") setActive((index - 1 + n) % n);
    else if (event.key === "Home") setActive(0);
    else if (event.key === "End") setActive(n - 1);
    else if (event.key === "Enter") choose(rows[index]);
    else return;
    event.preventDefault();
  };

  const name = selected ? `${selected.name}${selected.id === currentUserId ? " (you)" : ""}` : placeholder;

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger
          ref={merged}
          disabled={disabled}
          aria-label={`${label}: ${name}`}
          {...props}
          className={cn(
            focusRing,
            "inline-flex max-w-full cursor-pointer items-center gap-2 rounded-pui-md text-sm text-pui-foreground transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:bg-pui-muted",
            compact ? "p-0.5 rounded-pui-full" : "h-9 py-1 pr-2 pl-1",
            className,
          )}
        >
          {selected ? (
            <Avatar size="xs" name={selected.name} src={selected.avatarUrl} alt="" aria-hidden="true" />
          ) : (
            <span
              aria-hidden="true"
              className={cn(blockReset, "inline-block size-6 shrink-0 rounded-pui-full border border-dashed border-pui-input")}
            />
          )}
          {compact ? null : (
            <>
              <span className={cn(blockReset, "truncate", !selected && "text-pui-muted-foreground")}>{name}</span>
              <ChevronsUpDownIcon aria-hidden="true" className="size-3.5 shrink-0 text-pui-muted-foreground" />
            </>
          )}
        </PopoverTrigger>
        <PopoverContent align="start" sideOffset={6} aria-label={`Choose ${label.toLowerCase()}`} className="w-72 p-1.5">
          <div className={cn(blockReset, "relative")}>
            <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-pui-muted-foreground" />
            <input
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-autocomplete="list"
              aria-activedescendant={rows.length ? optionId(index) : undefined}
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              autoComplete="off"
              spellCheck={false}
              className={cn(
                controlReset,
                "h-9 w-full rounded-pui-md bg-transparent pr-2.5 pl-8 text-sm outline-hidden placeholder:text-pui-muted-foreground",
              )}
            />
          </div>
          <div className={cn(blockReset, "-mx-1.5 my-1 h-px bg-pui-border")} />
          <div
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label="People"
            className={cn(blockReset, "flex max-h-64 flex-col gap-px overflow-y-auto")}
          >
            {rows.map((row, i) => {
              const prev = rows[i - 1];
              const heading =
                row.kind === "person" && row.group && (prev?.kind !== "person" || prev.group !== row.group) ? row.group : null;
              const isSelected = row.kind === "none" ? value === null : row.kind === "person" && row.person.id === value;
              return (
                <React.Fragment key={row.key}>
                  {heading ? (
                    <div role="presentation" className={cn(blockReset, "px-2 pt-2 pb-1 text-xs font-medium text-pui-muted-foreground")}>
                      {heading}
                    </div>
                  ) : null}
                  <div
                    id={optionId(i)}
                    role="option"
                    aria-selected={isSelected}
                    data-index={i}
                    data-active={i === index ? "" : undefined}
                    onPointerMove={() => i !== index && setActive(i)}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => choose(row)}
                    tabIndex={-1}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" && e.key !== " ") return;
                      e.preventDefault();
                      choose(row);
                    }}
                    className={cn(blockReset, "flex cursor-pointer items-center gap-2.5 rounded-pui-md px-2 py-1.5 data-active:bg-pui-muted")}
                  >
                    {row.kind === "none" ? (
                      <span aria-hidden="true" className={cn(blockReset, "inline-block size-6 shrink-0 rounded-pui-full border border-dashed border-pui-input")} />
                    ) : (
                      <Avatar size="xs" name={row.person.name} src={row.person.avatarUrl} status={row.person.status} alt="" aria-hidden="true" />
                    )}
                    <span className={cn(blockReset, "flex min-w-0 flex-1 flex-col")}>
                      <span className={cn(blockReset, "truncate font-medium", row.kind === "me" && "text-pui-primary-text")}>
                        {row.kind === "me" ? "Assign to me" : row.kind === "none" ? placeholder : row.person.name}
                        {row.kind === "person" && row.person.id === currentUserId ? (
                          <span className={cn(blockReset, "font-normal text-pui-muted-foreground")}> (you)</span>
                        ) : null}
                      </span>
                      {row.kind === "person" && row.person.detail ? (
                        <span className={cn(blockReset, "truncate text-xs text-pui-muted-foreground")}>{row.person.detail}</span>
                      ) : null}
                    </span>
                    {isSelected ? <CheckIcon aria-hidden="true" className="size-4 shrink-0 text-pui-primary-text" /> : null}
                  </div>
                </React.Fragment>
              );
            })}
            {rows.length === 0 ? (
              <p className={cn(blockReset, "px-2 py-6 text-center text-xs text-pui-muted-foreground")}>No one matches “{query.trim()}”</p>
            ) : null}
          </div>
        </PopoverContent>
    </Popover>
  );
});
