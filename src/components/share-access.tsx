"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard";
import { cn } from "../lib/cn";
import { CheckIcon, GlobeIcon, LinkIcon, LockIcon } from "../lib/icons";
import { easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
export type ShareAccessLevel = "restricted" | "organization" | "anyone";
export type ShareLinkRole = "viewer" | "commenter" | "editor";
export interface ShareAccessProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "defaultValue"> {
  value?: ShareAccessLevel;
  defaultValue?: ShareAccessLevel;
  onValueChange?: (value: ShareAccessLevel) => void;
  /** What people who open the link can do. Hidden while access is restricted. */
  role?: ShareLinkRole;
  defaultRole?: ShareLinkRole;
  onRoleChange?: (role: ShareLinkRole) => void;
  /** Link expiry choices, e.g. [{ value: "never", label: "Never" }, { value: "7d", label: "7 days" }]. Omit to hide expiry. */
  expiryOptions?: { value: string; label: string }[];
  expiry?: string;
  defaultExpiry?: string;
  onExpiryChange?: (expiry: string) => void;
  /** The share link that Copy link puts on the clipboard. */
  link?: string;
  /** Organization name used in the "organization" option. Default "your organization". */
  organization?: string;
  /** Leave out the organization option (personal workspaces). Default false. */
  hideOrganization?: boolean;
  /** Heading. Default "General access". */
  title?: string;
  disabled?: boolean;
}
const roleText: Record<ShareLinkRole, { label: string; verb: string }> = {
  viewer: { label: "Viewer", verb: "view" },
  commenter: { label: "Commenter", verb: "view and comment" },
  editor: { label: "Editor", verb: "view and edit" },
};
function BuildingIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M9 21v-4h6v4M8 7h.01M12 7h.01M16 7h.01M8 11h.01M12 11h.01M16 11h.01" />
    </svg>
  );
}
const selectClass = cn(
  controlReset,
  focusRing,
  "h-8 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-2 text-sm text-pui-surface-foreground disabled:cursor-not-allowed disabled:opacity-50",
);
/**
 * General access for a share link: restricted, organization or anyone with the link, each with a
 * plain-language line that says exactly who can open it and what they can do, plus the link role,
 * an optional expiry and a Copy link that repeats the consequence when it confirms.
 */
export const ShareAccess = React.forwardRef<HTMLDivElement, ShareAccessProps>(function ShareAccess(
  {
    value,
    defaultValue = "restricted",
    onValueChange,
    role,
    defaultRole = "viewer",
    onRoleChange,
    expiryOptions,
    expiry,
    defaultExpiry,
    onExpiryChange,
    link,
    organization = "your organization",
    hideOrganization = false,
    title = "General access",
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [level, setLevel] = useControllableState<ShareAccessLevel>({ value, defaultValue, onChange: onValueChange });
  const [linkRole, setLinkRole] = useControllableState<ShareLinkRole>({ value: role, defaultValue: defaultRole, onChange: onRoleChange });
  const [exp, setExp] = useControllableState<string>({
    value: expiry,
    defaultValue: defaultExpiry ?? expiryOptions?.[0]?.value ?? "",
    onChange: onExpiryChange,
  });
  const { copy, copied } = useCopyToClipboard();
  const optionRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const options: { value: ShareAccessLevel; label: string; icon: React.ReactNode; tint: string }[] = [
    { value: "restricted", label: "Restricted", icon: <LockIcon />, tint: "bg-pui-muted text-pui-muted-foreground" },
    ...(hideOrganization
      ? []
      : [{ value: "organization" as const, label: organization.replace(/^your /, "").replace(/^./, (c) => c.toUpperCase()), icon: <BuildingIcon />, tint: "bg-pui-info/14 text-pui-info-text" }]),
    { value: "anyone", label: "Anyone with the link", icon: <GlobeIcon />, tint: "bg-pui-success/14 text-pui-success-text" },
  ];
  const verb = roleText[linkRole].verb;
  const consequence =
    level === "restricted"
      ? "Only people you invite can open this."
      : level === "organization"
        ? `Anyone in ${organization} with the link can ${verb}.`
        : `Anyone on the internet with the link can ${verb}. No sign-in needed.`;
  const expiryLabel = expiryOptions?.find((o) => o.value === exp)?.label;
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = options.length;
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n : -1;
    if (next < 0) return;
    e.preventDefault();
    const o = options[next];
    if (!o) return;
    setLevel(o.value);
    optionRefs.current[next]?.focus();
  };
  const activeOption = options.find((o) => o.value === level) ?? options[0];
  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={`${id}-title`}
      {...props}
      className={cn(
        blockReset,
        "flex w-full max-w-md flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground shadow-pui-sm",
        className,
      )}
    >
      <p id={`${id}-title`} className={cn(blockReset, "text-sm font-semibold")}>
        {title}
      </p>
      <div role="radiogroup" aria-labelledby={`${id}-title`} aria-describedby={`${id}-consequence`} className={cn(blockReset, "flex flex-col gap-1")}>
        {options.map((o, i) => {
          const checked = o.value === level;
          return (
            <button
              key={o.value}
              ref={(el) => {
                optionRefs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              disabled={disabled}
              onClick={() => setLevel(o.value)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                controlReset,
                focusRing,
                "relative flex cursor-pointer items-center gap-3 rounded-pui-lg px-2.5 py-2 text-start text-sm transition-colors duration-(--pui-duration-fast) disabled:cursor-not-allowed disabled:opacity-50",
                checked ? "font-medium text-pui-foreground" : "text-pui-muted-foreground hover:bg-pui-muted/60",
              )}
            >
              {checked ? (
                <motion.span
                  layoutId={reduced ? undefined : `${id}-active`}
                  transition={springs.snappy}
                  aria-hidden="true"
                  className={cn(blockReset, "absolute inset-0 rounded-pui-lg border border-pui-border bg-pui-muted/70")}
                />
              ) : null}
              <span aria-hidden="true" className={cn(blockReset, "relative grid size-8 shrink-0 place-items-center rounded-pui-full [&>svg]:size-4", o.tint)}>
                {o.icon}
              </span>
              <span className="relative flex-1">{o.label}</span>
              {checked ? <CheckIcon aria-hidden="true" className="relative size-4 text-pui-primary" /> : null}
            </button>
          );
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={consequence}
          id={`${id}-consequence`}
          aria-live="polite"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: easings.out }}
          className={cn(blockReset, "flex items-start gap-2 rounded-pui-md px-1 text-sm text-pui-muted-foreground")}
        >
          <span aria-hidden="true" className={cn(blockReset, "mt-0.5 grid size-4 shrink-0 place-items-center rounded-pui-full [&>svg]:size-3", activeOption?.tint)}>
            {activeOption?.icon}
          </span>
          <span>
            {consequence}
            {level !== "restricted" && expiryLabel && exp !== "never" ? ` The link stops working after ${expiryLabel.toLowerCase()}.` : ""}
          </span>
        </motion.p>
      </AnimatePresence>
      {level !== "restricted" || expiryOptions ? (
        <div className={cn(blockReset, "flex flex-wrap items-center gap-x-4 gap-y-2 text-sm")}>
          {level !== "restricted" ? (
            <label className={cn(blockReset, "inline-flex items-center gap-2 text-pui-muted-foreground")}>
              Link role
              <select
                value={linkRole}
                disabled={disabled}
                onChange={(e) => setLinkRole(e.target.value as ShareLinkRole)}
                className={selectClass}
              >
                {(Object.keys(roleText) as ShareLinkRole[]).map((r) => (
                  <option key={r} value={r}>
                    {roleText[r].label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {expiryOptions && level !== "restricted" ? (
            <label className={cn(blockReset, "inline-flex items-center gap-2 text-pui-muted-foreground")}>
              Expires
              <select value={exp} disabled={disabled} onChange={(e) => setExp(e.target.value)} className={selectClass}>
                {expiryOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      ) : null}
      {link ? (
        <div className={cn(blockReset, "flex items-center gap-2 border-t border-pui-border pt-3")}>
          <span className={cn(blockReset, "min-w-0 flex-1 truncate font-mono text-xs text-pui-muted-foreground")} title={link}>
            {link}
          </span>
          <Button
            size="sm"
            variant={copied ? "soft" : "outline"}
            tone={copied ? "success" : "neutral"}
            disabled={disabled}
            onClick={() => void copy(link)}
            leadingIcon={copied ? <CheckIcon aria-hidden="true" /> : <LinkIcon aria-hidden="true" />}
          >
            {copied ? "Copied" : "Copy link"}
          </Button>
          <span role="status" className="sr-only">
            {copied ? `Link copied. ${consequence}` : ""}
          </span>
        </div>
      ) : null}
    </div>
  );
});
