"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { fieldClasses } from "../lib/field-styles";
import { ChevronDownIcon, ChevronUpIcon, PlusIcon, XIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type QueryFieldType = "text" | "number" | "select" | "date";

export interface QueryField {
  name: string;
  label: string;
  /** Default "text". */
  type?: QueryFieldType;
  /** Choices for type "select". */
  options?: { value: string; label: string }[];
}

export interface QueryRule {
  id: string;
  field: string;
  operator: string;
  value: string;
}

export interface QueryGroup {
  id: string;
  combinator: "and" | "or";
  rules: (QueryRule | QueryGroup)[];
}

export interface QueryBuilderProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "defaultValue"> {
  fields: QueryField[];
  value?: QueryGroup;
  defaultValue?: QueryGroup;
  onValueChange?: (value: QueryGroup) => void;
  /** Deepest nesting level for groups (the root is 0). Default 2. */
  maxDepth?: number;
  /** Show the plain-English read-back. Default true. */
  showSummary?: boolean;
  /** Words before the read-back. Default "Showing rows where". */
  summaryPrefix?: string;
  disabled?: boolean;
}

const operators: Record<QueryFieldType, { value: string; label: string; noValue?: boolean }[]> = {
  text: [
    { value: "contains", label: "contains" },
    { value: "not_contains", label: "does not contain" },
    { value: "eq", label: "is" },
    { value: "neq", label: "is not" },
    { value: "starts", label: "starts with" },
    { value: "empty", label: "is empty", noValue: true },
  ],
  number: [
    { value: "eq", label: "equals" },
    { value: "neq", label: "does not equal" },
    { value: "gt", label: "is greater than" },
    { value: "gte", label: "is at least" },
    { value: "lt", label: "is less than" },
    { value: "lte", label: "is at most" },
  ],
  select: [
    { value: "eq", label: "is" },
    { value: "neq", label: "is not" },
  ],
  date: [
    { value: "before", label: "is before" },
    { value: "after", label: "is after" },
    { value: "on", label: "is on" },
  ],
};

/** Operators offered for a field type (exported so servers can validate the same set). */
export function queryOperators(type: QueryFieldType = "text") {
  return operators[type];
}

const isGroup = (r: QueryRule | QueryGroup): r is QueryGroup => "rules" in r;

function ruleText(rule: QueryRule, fields: QueryField[]) {
  const field = fields.find((f) => f.name === rule.field);
  const type = field?.type ?? "text";
  const op = operators[type].find((o) => o.value === rule.operator);
  const name = field?.label ?? rule.field;
  if (op?.noValue) return `${name} ${op.label}`;
  const raw = type === "select" ? (field?.options?.find((o) => o.value === rule.value)?.label ?? rule.value) : rule.value;
  const val = raw === "" ? "…" : type === "text" ? `“${raw}”` : raw;
  return `${name} ${op?.label ?? rule.operator} ${val}`;
}

/** Reads a query back as one plain-English sentence, with parentheses around nested groups. */
export function formatQuery(group: QueryGroup, fields: QueryField[]): string {
  const walk = (g: QueryGroup, nested: boolean): string => {
    const parts = g.rules.map((r) => (isGroup(r) ? walk(r, true) : ruleText(r, fields))).filter(Boolean);
    if (!parts.length) return "";
    const text = parts.join(g.combinator === "and" ? " and " : " or ");
    return nested && parts.length > 1 ? `(${text})` : text;
  };
  return walk(group, false);
}

let seq = 0;
const newId = (prefix: string) => `${prefix}-${(seq += 1).toString(36)}`;

function update(group: QueryGroup, id: string, fn: (g: QueryGroup) => QueryGroup): QueryGroup {
  if (group.id === id) return fn(group);
  return { ...group, rules: group.rules.map((r) => (isGroup(r) ? update(r, id, fn) : r)) };
}

const selectClass = cn(
  controlReset,
  fieldClasses,
  "h-9 cursor-pointer appearance-none bg-pui-surface pl-2.5 pr-7 text-sm",
  "bg-[length:14px] bg-[right_0.5rem_center] bg-no-repeat",
  "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
);
const iconBtn = cn(
  controlReset,
  focusRing,
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground disabled:cursor-not-allowed disabled:opacity-30 [&_svg]:size-4",
);
const addBtn = cn(
  controlReset,
  focusRing,
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-md px-2.5 text-xs font-medium text-pui-primary transition-colors hover:bg-pui-primary/10 disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-3.5",
);

/**
 * Nested filter builder: groups of field / operator / value rows joined by AND or OR, sub-groups up
 * to maxDepth, move up / down buttons instead of drag, and a live plain-English read-back of the
 * whole query so people can trust what they built.
 */
export const QueryBuilder = React.forwardRef<HTMLDivElement, QueryBuilderProps>(function QueryBuilder(
  {
    fields,
    value,
    defaultValue,
    onValueChange,
    maxDepth = 2,
    showSummary = true,
    summaryPrefix = "Showing rows where",
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const baseId = React.useId();
  const [query, setQuery] = useControllableState<QueryGroup>({
    value,
    defaultValue: defaultValue ?? { id: "root", combinator: "and", rules: [] },
    onChange: onValueChange,
  });
  const edit = (id: string, fn: (g: QueryGroup) => QueryGroup) => setQuery(update(query, id, fn));
  const blankRule = (): QueryRule => {
    const f = fields[0];
    return { id: newId(baseId), field: f?.name ?? "", operator: operators[f?.type ?? "text"][0]?.value ?? "", value: "" };
  };
  const setRule = (groupId: string, ruleId: string, patch: Partial<QueryRule>) =>
    edit(groupId, (g) => ({ ...g, rules: g.rules.map((r) => (r.id === ruleId && !isGroup(r) ? { ...r, ...patch } : r)) }));
  const moveRule = (groupId: string, index: number, by: -1 | 1) =>
    edit(groupId, (g) => {
      const rules = [...g.rules];
      const [item] = rules.splice(index, 1);
      if (item) rules.splice(index + by, 0, item);
      return { ...g, rules };
    });
  const remove = (groupId: string, id: string) => edit(groupId, (g) => ({ ...g, rules: g.rules.filter((r) => r.id !== id) }));

  const motionProps = {
    layout: reduced ? false : ("position" as const),
    initial: reduced ? false : { opacity: 0, y: -6 },
    animate: { opacity: 1, y: 0 },
    exit: reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.97 },
    transition: springs.snappy,
  };

  const renderRule = (rule: QueryRule, group: QueryGroup, index: number, n: string) => {
    const field = fields.find((f) => f.name === rule.field);
    const type = field?.type ?? "text";
    const ops = operators[type];
    const op = ops.find((o) => o.value === rule.operator);
    return (
      <div role="group" aria-label={`Rule ${n}`} className={cn(blockReset, "flex flex-wrap items-center gap-1.5")}>
        <select
          aria-label={`Field for rule ${n}`}
          value={rule.field}
          disabled={disabled}
          onChange={(e) => {
            const next = fields.find((f) => f.name === e.target.value);
            setRule(group.id, rule.id, { field: e.target.value, operator: operators[next?.type ?? "text"][0]?.value ?? "", value: "" });
          }}
          className={cn(selectClass, "w-36")}
        >
          {fields.map((f) => (
            <option key={f.name} value={f.name}>
              {f.label}
            </option>
          ))}
        </select>
        <select
          aria-label={`Operator for rule ${n}`}
          value={rule.operator}
          disabled={disabled}
          onChange={(e) => setRule(group.id, rule.id, { operator: e.target.value })}
          className={cn(selectClass, "w-40")}
        >
          {ops.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {op?.noValue ? null : type === "select" ? (
          <select
            aria-label={`Value for rule ${n}`}
            value={rule.value}
            disabled={disabled}
            onChange={(e) => setRule(group.id, rule.id, { value: e.target.value })}
            className={cn(selectClass, "w-36")}
          >
            <option value="">Choose…</option>
            {field?.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            aria-label={`Value for rule ${n}`}
            type={type === "number" ? "number" : type === "date" ? "date" : "text"}
            value={rule.value}
            disabled={disabled}
            placeholder={type === "number" ? "0" : "Value"}
            onChange={(e) => setRule(group.id, rule.id, { value: e.target.value })}
            className={cn(controlReset, fieldClasses, "h-9 w-36 bg-pui-surface px-2.5 text-sm")}
          />
        )}
        <span className={cn(blockReset, "ml-auto flex items-center")}>{rowTools(group, index, `rule ${n}`, rule.id)}</span>
      </div>
    );
  };

  const rowTools = (group: QueryGroup, index: number, what: string, id: string) => (
    <>
      <button type="button" aria-label={`Move ${what} up`} disabled={disabled || index === 0} onClick={() => moveRule(group.id, index, -1)} className={iconBtn}>
        <ChevronUpIcon aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`Move ${what} down`}
        disabled={disabled || index === group.rules.length - 1}
        onClick={() => moveRule(group.id, index, 1)}
        className={iconBtn}
      >
        <ChevronDownIcon aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`Remove ${what}`}
        disabled={disabled}
        onClick={() => remove(group.id, id)}
        className={cn(iconBtn, "hover:bg-pui-danger/10 hover:text-pui-danger")}
      >
        <XIcon aria-hidden="true" />
      </button>
    </>
  );

  const renderGroup = (group: QueryGroup, depth: number, path: string, parent?: { group: QueryGroup; index: number }): React.ReactNode => {
    const label = depth === 0 ? "Query" : `Group ${path}`;
    return (
      <div
        role="group"
        aria-label={label}
        className={cn(
          blockReset,
          "flex flex-col gap-2 rounded-pui-lg border p-3",
          depth === 0 ? "border-pui-border bg-pui-surface" : "border-pui-primary/25 bg-pui-primary/[0.04]",
        )}
      >
        <div className={cn(blockReset, "flex flex-wrap items-center gap-2 text-sm text-pui-muted-foreground")}>
          <span>Match</span>
          <div role="radiogroup" aria-label={`${label} combinator`} className={cn(blockReset, "inline-flex rounded-pui-md bg-pui-muted p-0.5")}>
            {(["and", "or"] as const).map((c) => {
              const on = group.combinator === c;
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={disabled}
                  onClick={() => edit(group.id, (g) => ({ ...g, combinator: c }))}
                  className={cn(
                    controlReset,
                    focusRing,
                    "relative h-7 cursor-pointer rounded-[calc(var(--pui-radius-md)-2px)] px-2.5 text-xs font-medium transition-colors",
                    on ? "text-pui-foreground" : "text-pui-muted-foreground hover:text-pui-foreground",
                  )}
                >
                  {on ? (
                    <motion.span
                      layoutId={reduced ? undefined : `${baseId}-${group.id}-comb`}
                      transition={springs.snappy}
                      className="absolute inset-0 rounded-[inherit] bg-pui-surface shadow-pui-xs"
                    />
                  ) : null}
                  <span className="relative">{c === "and" ? "all" : "any"}</span>
                </button>
              );
            })}
          </div>
          <span>of the following</span>
          {parent ? <span className={cn(blockReset, "ml-auto flex items-center")}>{rowTools(parent.group, parent.index, `group ${path}`, group.id)}</span> : null}
        </div>
        <ul className={cn(listReset, "flex flex-col gap-2")}>
          <AnimatePresence initial={false} mode="popLayout">
            {group.rules.map((r, i) => {
              const n = path ? `${path}.${i + 1}` : `${i + 1}`;
              return (
                <motion.li key={r.id} {...motionProps} className={cn(blockReset, "flex gap-2")}>
                  <span
                    aria-hidden="true"
                    className={cn(
                      blockReset,
                      "mt-2 w-9 shrink-0 text-right text-[0.65rem] font-semibold uppercase tracking-wide",
                      i === 0 ? "text-pui-muted-foreground" : "text-pui-primary",
                    )}
                  >
                    {i === 0 ? "where" : group.combinator}
                  </span>
                  <div className={cn(blockReset, "min-w-0 flex-1")}>
                    {isGroup(r) ? renderGroup(r, depth + 1, n, { group, index: i }) : renderRule(r, group, i, n)}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
          {group.rules.length === 0 ? (
            <li className={cn(blockReset, "rounded-pui-md border border-dashed border-pui-border px-3 py-2 text-xs text-pui-muted-foreground")}>
              No conditions yet. Everything matches.
            </li>
          ) : null}
        </ul>
        <div className={cn(blockReset, "flex flex-wrap gap-1 pl-9")}>
          <button
            type="button"
            disabled={disabled || fields.length === 0}
            onClick={() => edit(group.id, (g) => ({ ...g, rules: [...g.rules, blankRule()] }))}
            className={addBtn}
          >
            <PlusIcon aria-hidden="true" />
            {depth === 0 ? "Add rule" : `Add rule to group ${path}`}
          </button>
          {depth < maxDepth ? (
            <button
              type="button"
              disabled={disabled || fields.length === 0}
              onClick={() =>
                edit(group.id, (g) => ({
                  ...g,
                  rules: [...g.rules, { id: newId(baseId), combinator: g.combinator === "and" ? "or" : "and", rules: [blankRule()] }],
                }))
              }
              className={addBtn}
            >
              <PlusIcon aria-hidden="true" />
              Add group
            </button>
          ) : null}
        </div>
      </div>
    );
  };

  const sentence = formatQuery(query, fields);
  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full max-w-3xl flex-col gap-3", className)}>
      {renderGroup(query, 0, "")}
      {showSummary ? (
        <p
          aria-live="polite"
          className={cn(blockReset, "rounded-pui-md bg-pui-muted/60 px-3 py-2 text-sm leading-relaxed text-pui-muted-foreground")}
        >
          {summaryPrefix} <span className="font-medium text-pui-foreground">{sentence || "anything (no filters)"}</span>
        </p>
      ) : null}
    </div>
  );
});
