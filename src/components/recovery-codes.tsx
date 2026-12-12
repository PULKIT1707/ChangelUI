"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard";
import { cn } from "../lib/cn";
import { CheckIcon, CopyIcon, RotateCcwIcon, ShieldIcon, TriangleAlertIcon } from "../lib/icons";
import { easings, springs } from "../lib/motion";
import { blockReset, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Checkbox } from "./checkbox";

export interface RecoveryCodesProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** The recovery codes, in order. */
  codes: string[];
  /** Codes that were already used: struck through and left out of copy and download. */
  usedCodes?: string[];
  /** Shows "Regenerate", which asks for confirmation first. May return a promise. */
  onRegenerate?: () => void | Promise<unknown>;
  /** Shows a Continue button that is enabled once the user confirms they saved the codes. */
  onContinue?: () => void;
  /** Blur the codes until "Reveal" is pressed (shoulder surfing). Default false. */
  concealed?: boolean;
  /** Account shown in the heading and the downloaded file, e.g. "ada@example.com". */
  account?: string;
  /** Downloaded file name. Default "recovery-codes.txt". */
  fileName?: string;
  /** Heading. Default "Save your recovery codes". */
  title?: string;
  /** Override any label. */
  labels?: Partial<Record<
    "description" | "copy" | "copied" | "download" | "reveal" | "remaining" | "regenerate" | "confirmRegenerate" | "cancel" | "acknowledge" | "continue" | "low",
    string
  >>;
}

const defaultLabels = {
  description: "Each code signs you in once if you lose your device. Keep them somewhere safe, like a password manager.",
  copy: "Copy",
  copied: "Copied",
  download: "Download",
  reveal: "Reveal codes",
  remaining: "{left} of {total} left",
  regenerate: "Regenerate",
  confirmRegenerate: "Old codes will stop working. Regenerate?",
  cancel: "Cancel",
  acknowledge: "I've saved these codes somewhere safe",
  continue: "Continue",
  low: "You're running low. Regenerate to get a fresh set.",
};

/**
 * Two-factor recovery codes, made easy to keep: a numbered monospace grid, copy all and download
 * as .txt (both skip used codes and tick the "I've saved these" box for you), optional blur until
 * revealed, used codes struck through with a codes-left count and a low warning, and a two-step
 * Regenerate that flips the new set in.
 */
export const RecoveryCodes = React.forwardRef<HTMLDivElement, RecoveryCodesProps>(function RecoveryCodes(
  {
    codes,
    usedCodes,
    onRegenerate,
    onContinue,
    concealed = false,
    account,
    fileName = "recovery-codes.txt",
    title = "Save your recovery codes",
    labels,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaultLabels, ...labels };
  const headingId = React.useId();
  const { copy, copied } = useCopyToClipboard();
  const [revealed, setRevealed] = React.useState(!concealed);
  const [saved, setSaved] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const used = React.useMemo(() => new Set(usedCodes ?? []), [usedCodes]);
  const left = codes.filter((c) => !used.has(c));
  const generation = codes.join("|");
  const low = codes.length > 0 && left.length <= Math.max(1, Math.floor(codes.length / 4));

  // A new set means the old acknowledgment no longer applies.
  const [seen, setSeen] = React.useState(generation);
  if (seen !== generation) {
    setSeen(generation);
    setSaved(false);
  }

  const fileText = () =>
    [`Recovery codes${account ? ` for ${account}` : ""}`, "Each code can be used once.", "", ...left].join("\n");
  const onCopy = async () => {
    if (await copy(left.join("\n"))) setSaved(true);
  };
  const onDownload = () => {
    const url = URL.createObjectURL(new Blob([fileText()], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    setSaved(true);
  };
  const regenerate = async () => {
    if (!onRegenerate) return;
    setBusy(true);
    try {
      await onRegenerate();
      setRevealed(true);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <div
      ref={ref}
      role="region"
      aria-labelledby={headingId}
      {...props}
      className={cn(
        blockReset,
        "flex w-full max-w-md flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-pui-sm",
        className,
      )}
    >
      <div className={cn(blockReset, "flex items-start gap-3")}>
        <span aria-hidden="true" className={cn(blockReset, "grid size-9 shrink-0 place-items-center rounded-pui-lg bg-pui-primary/12 text-pui-primary")}>
          <ShieldIcon aria-hidden="true" className="size-5" />
        </span>
        <div className={cn(blockReset, "min-w-0 flex-1")}>
          <h3 id={headingId} className={cn(blockReset, "text-base font-semibold text-pui-surface-foreground")}>
            {title}
          </h3>
          <p className={cn(blockReset, "mt-0.5 text-sm text-pui-muted-foreground")}>
            {account ? <span className={cn(blockReset, "font-medium text-pui-surface-foreground")}>{account}. </span> : null}
            {text.description}
          </p>
        </div>
      </div>

      <div className={cn(blockReset, "relative rounded-pui-lg border border-pui-border bg-pui-muted/50 p-3")}>
        <ol
          aria-label={title}
          data-revealed={revealed ? "" : undefined}
          className={cn(
            listReset,
            "grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-sm tabular-nums transition-[filter] duration-(--pui-duration-slow)",
            !revealed && "select-none blur-sm",
          )}
          aria-hidden={revealed ? undefined : true}
        >
          {codes.map((code, i) => {
            const isUsed = used.has(code);
            return (
              <motion.li
                key={`${generation}-${i}`}
                data-used={isUsed ? "" : undefined}
                initial={reduced ? false : { opacity: 0, rotateX: -90 }}
                animate={{ opacity: 1, rotateX: 0 }}
                transition={reduced ? { duration: 0 } : { ...springs.snappy, delay: i * 0.035 }}
                className={cn(blockReset, "flex items-baseline gap-2 [transform-origin:50%_50%_-6px]")}
              >
                <span aria-hidden="true" className={cn(blockReset, "w-5 text-end text-xs text-pui-muted-foreground")}>
                  {i + 1}
                </span>
                <span className={cn(blockReset, isUsed ? "text-pui-muted-foreground line-through" : "text-pui-foreground")}>
                  {code}
                  {isUsed ? <span className="sr-only"> (used)</span> : null}
                </span>
              </motion.li>
            );
          })}
        </ol>
        <AnimatePresence>
          {revealed ? null : (
            <motion.div
              key="veil"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: easings.out }}
              className={cn(blockReset, "absolute inset-0 grid place-items-center")}
            >
              <Button size="sm" variant="outline" tone="neutral" onClick={() => setRevealed(true)}>
                {text.reveal}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={cn(blockReset, "flex flex-wrap items-center gap-2")}>
        <Button
          size="sm"
          variant="outline"
          tone="neutral"
          disabled={!revealed || left.length === 0}
          onClick={() => void onCopy()}
          leadingIcon={copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
        >
          {copied ? text.copied : text.copy}
        </Button>
        <Button size="sm" variant="outline" tone="neutral" disabled={!revealed || left.length === 0} onClick={onDownload}>
          {text.download}
        </Button>
        <span className={cn(blockReset, "ms-auto text-xs tabular-nums", low ? "font-medium text-pui-warning-text" : "text-pui-muted-foreground")}>
          {text.remaining.replace("{left}", String(left.length)).replace("{total}", String(codes.length))}
        </span>
      </div>
      <span role="status" className="sr-only">
        {copied ? text.copied : ""}
      </span>

      {low ? (
        <p className={cn(blockReset, "flex items-center gap-2 rounded-pui-md bg-pui-warning/12 px-3 py-2 text-xs text-pui-warning-text")}>
          <TriangleAlertIcon aria-hidden="true" className="size-4 shrink-0" />
          {text.low}
        </p>
      ) : null}

      {onRegenerate ? (
        <div className={cn(blockReset, "flex min-h-8 flex-wrap items-center gap-2")}>
          <AnimatePresence mode="popLayout" initial={false}>
            {confirming ? (
              <motion.div
                key="confirm"
                role="group"
                aria-label={text.regenerate}
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: easings.out }}
                className={cn(blockReset, "flex flex-wrap items-center gap-2")}
              >
                <span className={cn(blockReset, "text-sm text-pui-danger-text")}>{text.confirmRegenerate}</span>
                <Button size="sm" tone="danger" disabled={busy} onClick={() => void regenerate()}>
                  {text.regenerate}
                </Button>
                <Button size="sm" variant="ghost" tone="neutral" disabled={busy} onClick={() => setConfirming(false)}>
                  {text.cancel}
                </Button>
              </motion.div>
            ) : (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                <Button
                  size="sm"
                  variant="ghost"
                  tone="neutral"
                  onClick={() => setConfirming(true)}
                  leadingIcon={<RotateCcwIcon aria-hidden="true" />}
                >
                  {text.regenerate}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : null}

      {onContinue ? (
        <div className={cn(blockReset, "flex flex-wrap items-center justify-between gap-3 border-t border-pui-border pt-4")}>
          <label className={cn(blockReset, "inline-flex cursor-pointer items-center gap-2 text-sm text-pui-surface-foreground")}>
            <Checkbox checked={saved} onCheckedChange={setSaved} />
            {text.acknowledge}
          </label>
          <Button size="sm" disabled={!saved} onClick={onContinue}>
            {text.continue}
          </Button>
        </div>
      ) : null}
    </div>
  );
});
