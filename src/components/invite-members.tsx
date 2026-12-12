"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { fieldClasses } from "../lib/field-styles";
import { RotateCwIcon, TriangleAlertIcon, XIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";

export interface InviteRole {
  value: string;
  label: string;
}

export interface Invite {
  email: string;
  role: string;
  name?: string;
}

export interface PendingInvite extends Invite {
  /** Shown as "Sent …". */
  sentLabel?: string;
}

export interface ParsedAddress {
  email: string;
  name?: string;
}

export type InviteIssue = "invalid" | "member" | "invited" | "duplicate";

export interface InviteMembersProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit" | "defaultValue"> {
  /** Addresses to start with, in any format parseInviteList accepts (e.g. from a CSV import). */
  defaultValue?: string;
  /** Default Admin, Member and Viewer. */
  roles?: readonly InviteRole[];
  /** Role for new rows. Default the second role (or the first when there is one). */
  defaultRole?: string;
  /** Emails already on the team; they are flagged instead of invited again. */
  members?: readonly string[];
  /** Invites already sent. The component keeps its own list from here on. */
  defaultPending?: readonly PendingInvite[];
  /** Called with the valid rows when the user sends. */
  onInvite?: (invites: Invite[]) => void;
  onResend?: (invite: PendingInvite) => void;
  onRevoke?: (invite: PendingInvite) => void;
  /** Your organization's email domain. Addresses outside it get an "External" warning. */
  domain?: string;
  /** Default "Invite teammates". */
  label?: React.ReactNode;
  /** Default "Paste emails, separated by commas or new lines". */
  placeholder?: string;
}

const DEFAULT_ROLES: readonly InviteRole[] = [
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "viewer", label: "Viewer" },
];

const EMAIL = /^[^\s@<>()[\]",;]+@[^\s@<>()[\]",;]+\.[^\s@<>()[\]",;]{2,}$/;

/**
 * Splits pasted text into addresses. Accepts commas, semicolons, spaces and new lines, and the
 * `Name <email>` form copied from mail clients. Invalid entries are kept so they can be shown.
 */
export function parseInviteList(text: string): ParsedAddress[] {
  const out: ParsedAddress[] = [];
  const named = /([^<>,;\n]*)<([^<>]+)>/g;
  const rest = text.replace(named, (_, name: string, email: string) => {
    const cleanName = name.trim().replace(/^["']|["']$/g, "").trim();
    out.push(cleanName ? { email: email.trim(), name: cleanName } : { email: email.trim() });
    return " ";
  });
  for (const token of rest.split(/[\s,;]+/)) {
    const email = token.trim().replace(/^mailto:/i, "");
    if (email) out.push({ email });
  }
  return out;
}

interface Row extends Invite {
  key: number;
}

const issueText: Record<InviteIssue, string> = {
  invalid: "Not a valid email",
  member: "Already a member",
  invited: "Already invited",
  duplicate: "Listed twice",
};

const lower = (s: string) => s.trim().toLowerCase();

/**
 * Invite teammates in bulk: paste a whole list (commas, new lines or `Name <email>`), see every
 * problem per address before sending (invalid, already a member, already invited, duplicate,
 * external domain), pick a role per person, and manage pending invites with resend and revoke.
 */
export const InviteMembers = React.forwardRef<HTMLDivElement, InviteMembersProps>(function InviteMembers(
  {
    defaultValue,
    roles = DEFAULT_ROLES,
    defaultRole,
    members = [],
    defaultPending = [],
    onInvite,
    onResend,
    onRevoke,
    domain,
    label = "Invite teammates",
    placeholder = "Paste emails, separated by commas or new lines",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const fallbackRole = defaultRole ?? roles[Math.min(1, roles.length - 1)]?.value ?? "member";
  const [text, setText] = React.useState("");
  const [rows, setRows] = React.useState<Row[]>(() => (defaultValue ? parseInviteList(defaultValue).map((p, i) => ({ ...p, role: fallbackRole, key: -(i + 1) })) : []));
  const [pending, setPending] = React.useState<PendingInvite[]>(() => [...defaultPending]);
  const [resent, setResent] = React.useState<string | null>(null);
  const [announce, setAnnounce] = React.useState("");
  const nextKey = React.useRef(1);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  const memberSet = React.useMemo(() => new Set(members.map(lower)), [members]);
  const pendingSet = new Set(pending.map((p) => lower(p.email)));
  const seen = new Set<string>();
  const checked = rows.map((row) => {
    const key = lower(row.email);
    let issue: InviteIssue | null = null;
    if (!EMAIL.test(row.email)) issue = "invalid";
    else if (memberSet.has(key)) issue = "member";
    else if (pendingSet.has(key)) issue = "invited";
    else if (seen.has(key)) issue = "duplicate";
    seen.add(key);
    const external = !issue && domain ? !key.endsWith(`@${lower(domain)}`) : false;
    return { row, issue, external };
  });
  const sendable = checked.filter((c) => !c.issue);
  const blocked = checked.length - sendable.length;
  const externalCount = sendable.filter((c) => c.external).length;

  const addFrom = (value: string) => {
    const parsed = parseInviteList(value);
    if (!parsed.length) return;
    setRows((prev) => [...prev, ...parsed.map((p) => ({ ...p, role: fallbackRole, key: nextKey.current++ }))]);
    setText("");
    setAnnounce(`${parsed.length} address${parsed.length === 1 ? "" : "es"} added`);
  };
  const removeRow = (key: number) => setRows((prev) => prev.filter((r) => r.key !== key));
  const removeBlocked = () => setRows(checked.filter((c) => !c.issue).map((c) => c.row));
  const send = () => {
    if (!sendable.length) return;
    const invites: Invite[] = sendable.map(({ row }) => (row.name ? { email: row.email.trim(), role: row.role, name: row.name } : { email: row.email.trim(), role: row.role }));
    onInvite?.(invites);
    setPending((prev) => [...invites.map((i) => ({ ...i, sentLabel: "Just now" })), ...prev]);
    setRows(checked.filter((c) => c.issue).map((c) => c.row));
    setAnnounce(`${invites.length} invite${invites.length === 1 ? "" : "s"} sent`);
    inputRef.current?.focus();
  };
  const roleLabel = (value: string) => roles.find((r) => r.value === value)?.label ?? value;

  const rowMotion = reduced
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0 } } }
    : {
        initial: { opacity: 0, y: -6, height: 0 },
        animate: { opacity: 1, y: 0, height: "auto" },
        exit: { opacity: 0, height: 0, transition: { duration: durations.fast, ease: easings.inQuint } },
        transition: springs.smooth,
      };

  return (
    <div ref={ref} {...props} className={cn(blockReset, "flex w-full flex-col gap-4 text-sm text-pui-foreground", className)}>
      <div className={cn(blockReset, "flex flex-col gap-2")}>
        <label htmlFor={`${id}-in`} className={cn(blockReset, "font-medium")}>
          {label}
        </label>
        <div className={cn(blockReset, "flex items-start gap-2")}>
          <textarea
            ref={inputRef}
            id={`${id}-in`}
            rows={1}
            value={text}
            placeholder={placeholder}
            aria-describedby={`${id}-hint`}
            onChange={(event) => {
              const value = event.target.value;
              if (/[\n,;]/.test(value)) addFrom(value);
              else setText(value);
            }}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text");
              if (!pasted) return;
              event.preventDefault();
              addFrom(`${text} ${pasted}`);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                addFrom(text);
              } else if (event.key === "Backspace" && !text && rows.length) {
                setRows((prev) => prev.slice(0, -1));
              }
            }}
            onBlur={() => addFrom(text)}
            className={cn(controlReset, fieldClasses, "min-h-9 flex-1 resize-none px-3 py-2 text-sm leading-5")}
          />
          <Button size="md" variant="outline" tone="neutral" onClick={() => addFrom(text)} disabled={!text.trim()}>
            Add
          </Button>
        </div>
        <p id={`${id}-hint`} className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
          Paste a list from a spreadsheet or mail client. Enter adds what you typed.
        </p>
      </div>

      {rows.length ? (
        <div className={cn(blockReset, "flex flex-col gap-2")}>
          <ul aria-label="Invites to send" className={cn(listReset, "overflow-hidden rounded-pui-lg border border-pui-border")}>
            <AnimatePresence initial={false}>
              {checked.map(({ row, issue, external }, index) => (
                <motion.li key={row.key} {...rowMotion} className={cn(blockReset, "overflow-hidden", index > 0 && "border-t border-pui-border")}>
                  <div className={cn(blockReset, "flex items-center gap-3 px-3 py-2", issue && "bg-pui-danger/6")}>
                    <span aria-hidden="true" className={cn(blockReset, "inline-flex size-7 shrink-0 items-center justify-center rounded-pui-full text-xs font-semibold uppercase", issue ? "bg-pui-danger/12 text-pui-danger-text" : "bg-pui-primary/12 text-pui-primary-text")}>
                      {(row.name ?? row.email).trim().charAt(0) || "?"}
                    </span>
                    <span className={cn(blockReset, "min-w-0 flex-1")}>
                      <span className={cn(blockReset, "block truncate", issue === "invalid" && "line-through decoration-pui-danger/60")}>{row.name ? `${row.name} ` : ""}<span className={cn(blockReset, row.name ? "text-pui-muted-foreground" : "")}>{row.name ? `<${row.email}>` : row.email}</span></span>
                      {issue ? (
                        <span className={cn(blockReset, "block text-xs text-pui-danger-text")}>{issueText[issue]}</span>
                      ) : external ? (
                        <span className={cn(blockReset, "flex items-center gap-1 text-xs text-pui-warning-text")}>
                          <TriangleAlertIcon className="size-3" aria-hidden="true" />
                          External: outside {domain}
                        </span>
                      ) : null}
                    </span>
                    {!issue ? (
                      <select
                        aria-label={`Role for ${row.email}`}
                        value={row.role}
                        onChange={(event) => {
                          const role = event.target.value;
                          setRows((prev) => prev.map((r) => (r.key === row.key ? { ...r, role } : r)));
                        }}
                        className={cn(controlReset, focusRing, "h-8 shrink-0 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-2 text-xs text-pui-foreground")}
                      >
                        {roles.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    ) : null}
                    <button
                      type="button"
                      aria-label={`Remove ${row.email}`}
                      onClick={() => removeRow(row.key)}
                      className={cn(controlReset, focusRing, "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground")}
                    >
                      <XIcon className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className={cn(blockReset, "flex flex-wrap items-center justify-between gap-2")}>
            <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
              {blocked ? (
                <>
                  {blocked} can&apos;t be sent ·{" "}
                  <button type="button" onClick={removeBlocked} className={cn(controlReset, focusRing, "cursor-pointer rounded-pui-sm font-medium text-pui-primary-text underline-offset-4 hover:underline")}>
                    Remove them
                  </button>
                </>
              ) : externalCount ? (
                `${externalCount} external · they'll see your workspace name`
              ) : (
                "Everyone gets an email with a link."
              )}
            </span>
            <Button size="sm" onClick={send} disabled={!sendable.length}>
              {sendable.length ? `Send ${sendable.length} invite${sendable.length === 1 ? "" : "s"}` : "Send invites"}
            </Button>
          </div>
        </div>
      ) : null}

      {pending.length ? (
        <section aria-labelledby={`${id}-p`} className={cn(blockReset, "flex flex-col gap-2")}>
          <h3 id={`${id}-p`} className={cn(blockReset, "text-xs font-semibold tracking-wide text-pui-muted-foreground uppercase")}>
            Pending · {pending.length}
          </h3>
          <ul className={cn(listReset, "overflow-hidden rounded-pui-lg border border-pui-border")}>
            <AnimatePresence initial={false}>
              {pending.map((invite, index) => (
                <motion.li key={lower(invite.email)} {...rowMotion} className={cn(blockReset, "overflow-hidden", index > 0 && "border-t border-pui-border")}>
                  <div className={cn(blockReset, "flex items-center gap-3 px-3 py-2")}>
                    <span className={cn(blockReset, "min-w-0 flex-1")}>
                      <span className={cn(blockReset, "block truncate")}>{invite.name ?? invite.email}</span>
                      <span className={cn(blockReset, "block truncate text-xs text-pui-muted-foreground")}>
                        {invite.name ? `${invite.email} · ` : ""}
                        {roleLabel(invite.role)}
                        {resent === lower(invite.email) ? " · Resent" : invite.sentLabel ? ` · Sent ${invite.sentLabel.toLowerCase()}` : ""}
                      </span>
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      tone="neutral"
                      aria-label={`Resend invite to ${invite.email}`}
                      leadingIcon={<RotateCwIcon className="size-3.5" aria-hidden="true" />}
                      onClick={() => {
                        setResent(lower(invite.email));
                        setAnnounce(`Invite resent to ${invite.email}`);
                        onResend?.(invite);
                      }}
                    >
                      Resend
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      tone="danger"
                      aria-label={`Revoke invite for ${invite.email}`}
                      onClick={() => {
                        setPending((prev) => prev.filter((p) => p !== invite));
                        setAnnounce(`Invite for ${invite.email} revoked`);
                        onRevoke?.(invite);
                      }}
                    >
                      Revoke
                    </Button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ) : null}
      <span role="status" aria-live="polite" className={cn(blockReset, "sr-only")}>
        {announce}
      </span>
    </div>
  );
});
