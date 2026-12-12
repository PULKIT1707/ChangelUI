"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronDownIcon, RotateCwIcon, TriangleAlertIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type IntegrationStatus = "disconnected" | "connecting" | "connected" | "disconnecting" | "error";

export interface IntegrationCardProps extends React.HTMLAttributes<HTMLElement> {
  name: string;
  description?: React.ReactNode;
  /** Logo or icon, about 40px. */
  logo?: React.ReactNode;
  status?: IntegrationStatus;
  defaultStatus?: IntegrationStatus;
  onStatusChange?: (status: IntegrationStatus) => void;
  /** Runs the connect flow. A rejection shows the error state with a retry. */
  onConnect?: () => void | Promise<unknown>;
  onDisconnect?: () => void | Promise<unknown>;
  /** Shown while connected, for example "acme-team.slack.com". */
  account?: string;
  /** What the integration can access, listed in a disclosure before connecting. */
  scopes?: string[];
  /** Link to the integration's settings, shown while connected. */
  settingsHref?: string;
  /** Default "Couldn't connect". */
  errorMessage?: string;
  /** Ask before disconnecting. Default true. */
  confirmDisconnect?: boolean;
}

/**
 * An app-marketplace tile that owns the whole connect lifecycle: a permissions disclosure before
 * you connect, a busy state while the OAuth round-trip runs, "connected as" once it works, an
 * inline "Disconnect?" check instead of a modal, and an error state with a one-click retry.
 */
export const IntegrationCard = React.forwardRef<HTMLElement, IntegrationCardProps>(function IntegrationCard(
  {
    name,
    description,
    logo,
    status: statusProp,
    defaultStatus = "disconnected",
    onStatusChange,
    onConnect,
    onDisconnect,
    account,
    scopes,
    settingsHref,
    errorMessage = "Couldn't connect",
    confirmDisconnect = true,
    className,
    ...props
  },
  ref,
) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [status, setStatus] = useControllableState<IntegrationStatus>({
    value: statusProp,
    defaultValue: defaultStatus,
    onChange: onStatusChange,
    name: "IntegrationCard",
  });
  const [confirming, setConfirming] = React.useState(false);
  const [showScopes, setShowScopes] = React.useState(false);
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const mainRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  const run = async (kind: "connect" | "disconnect") => {
    setConfirming(false);
    setStatus(kind === "connect" ? "connecting" : "disconnecting");
    try {
      await (kind === "connect" ? onConnect?.() : onDisconnect?.());
      setStatus(kind === "connect" ? "connected" : "disconnected");
    } catch {
      setStatus(kind === "connect" ? "error" : "connected");
    }
  };

  const busy = status === "connecting" || status === "disconnecting";
  const connected = status === "connected" || status === "disconnecting";
  const statusText =
    status === "connected"
      ? account
        ? `Connected as ${account}`
        : "Connected"
      : status === "connecting"
        ? "Connecting…"
        : status === "disconnecting"
          ? "Disconnecting…"
          : status === "error"
            ? errorMessage
            : null;

  const btn = cn(
    focusRing,
    "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-pui-md px-3 text-sm font-medium transition-colors aria-busy:cursor-progress",
  );

  return (
    <article
      ref={ref}
      data-status={status}
      aria-labelledby={`${id}-name`}
      {...props}
      className={cn(
        blockReset,
        "flex flex-col gap-4 rounded-pui-xl border bg-pui-surface p-4 text-pui-surface-foreground transition-colors",
        connected ? "border-pui-success/40" : status === "error" ? "border-pui-danger/40" : "border-pui-border",
        className,
      )}
    >
      <div className={cn(blockReset, "flex items-start gap-3")}>
        {logo ? (
          <span
            aria-hidden="true"
            className={cn(
              blockReset,
              "inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-pui-lg border border-pui-border bg-pui-background [&_svg]:size-6",
            )}
          >
            {logo}
          </span>
        ) : null}
        <div className={cn(blockReset, "min-w-0 flex-1")}>
          <h3 id={`${id}-name`} className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>
            {name}
          </h3>
          {description ? <p className={cn(blockReset, "mt-0.5 text-sm text-pui-muted-foreground")}>{description}</p> : null}
        </div>
      </div>

      <div aria-live="polite" className={cn(blockReset, "min-h-5 text-xs")}>
        {statusText ? (
          <span
            className={cn(
              blockReset,
              "inline-flex max-w-full items-center gap-1.5",
              status === "error" ? "text-pui-danger-text" : connected ? "text-pui-success-text" : "text-pui-muted-foreground",
            )}
          >
            {status === "error" ? (
              <TriangleAlertIcon aria-hidden="true" className="size-3.5 shrink-0" />
            ) : connected ? (
              <motion.span
                aria-hidden="true"
                initial={reduced ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                className={cn(blockReset, "inline-flex size-3.5 shrink-0 items-center justify-center rounded-pui-full bg-pui-success text-pui-success-foreground")}
              >
                <CheckIcon className="size-2.5" />
              </motion.span>
            ) : (
              <span aria-hidden="true" className={cn(blockReset, "size-2 shrink-0 animate-pulse rounded-pui-full bg-pui-primary")} />
            )}
            <span className={cn(blockReset, "truncate")}>{statusText}</span>
          </span>
        ) : scopes?.length ? (
          <button
            type="button"
            aria-expanded={showScopes}
            aria-controls={`${id}-scopes`}
            onClick={() => setShowScopes(!showScopes)}
            className={cn(controlReset, focusRing, "inline-flex cursor-pointer items-center gap-1 rounded-pui-sm text-pui-muted-foreground hover:text-pui-foreground")}
          >
            What {name} can access
            <ChevronDownIcon aria-hidden="true" className={cn("size-3.5 transition-transform", showScopes && "rotate-180")} />
          </button>
        ) : (
          <span className={cn(blockReset, "text-pui-muted-foreground")}>Not connected</span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {showScopes && !connected && scopes?.length ? (
          <motion.ul
            key="scopes"
            id={`${id}-scopes`}
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            transition={{ duration: durations.base, ease: easings.out }}
            className={cn(listReset, "-mt-2 flex flex-col gap-1 overflow-hidden text-xs text-pui-muted-foreground")}
          >
            {scopes.map((scope) => (
              <li key={scope} className={cn(blockReset, "flex items-start gap-1.5")}>
                <CheckIcon aria-hidden="true" className="mt-0.5 size-3 shrink-0 text-pui-success-text" />
                {scope}
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>

      <div className={cn(blockReset, "mt-auto flex flex-wrap items-center gap-2")}>
        {confirming ? (
          <div role="group" aria-label={`Disconnect ${name}?`} className={cn(blockReset, "flex flex-wrap items-center gap-2")}>
            <span className={cn(blockReset, "text-sm text-pui-foreground")}>Disconnect?</span>
            <button
              type="button"
              onClick={() => void run("disconnect")}
              className={cn(controlReset, btn, "bg-pui-danger text-pui-danger-foreground hover:bg-pui-danger/90")}
            >
              Disconnect
            </button>
            <button
              ref={cancelRef}
              type="button"
              onClick={() => {
                setConfirming(false);
                mainRef.current?.focus();
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") setConfirming(false);
              }}
              className={cn(controlReset, btn, "border border-pui-border text-pui-foreground hover:bg-pui-muted")}
            >
              Keep
            </button>
          </div>
        ) : (
          <>
            <button
              ref={mainRef}
              type="button"
              aria-busy={busy || undefined}
              aria-label={connected ? `Disconnect ${name}` : status === "error" ? `Retry connecting ${name}` : `Connect ${name}`}
              onClick={() => {
                if (busy) return;
                if (connected) {
                  if (confirmDisconnect) setConfirming(true);
                  else void run("disconnect");
                } else void run("connect");
              }}
              className={cn(
                controlReset,
                btn,
                connected
                  ? "border border-pui-border text-pui-foreground hover:border-pui-danger/50 hover:text-pui-danger-text"
                  : "bg-pui-primary text-pui-primary-foreground hover:bg-pui-primary/90",
              )}
            >
              {busy ? (
                <motion.span
                  aria-hidden="true"
                  className={cn(blockReset, "inline-flex")}
                  animate={reduced ? undefined : { rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
                >
                  <RotateCwIcon className="size-3.5" />
                </motion.span>
              ) : status === "error" ? (
                <RotateCwIcon aria-hidden="true" className="size-3.5" />
              ) : null}
              {connected ? "Disconnect" : status === "error" ? "Retry" : status === "connecting" ? "Connecting" : "Connect"}
            </button>
            {connected && settingsHref ? (
              <a href={settingsHref} className={cn(blockReset, btn, "text-pui-primary-text no-underline hover:bg-pui-primary/10")}>
                Settings
              </a>
            ) : null}
          </>
        )}
      </div>
    </article>
  );
});
