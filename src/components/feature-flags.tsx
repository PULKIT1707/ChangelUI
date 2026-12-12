"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { LockIcon, TriangleAlertIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Slider } from "./slider";
import { Switch } from "./switch";

export interface FeatureFlagEnvironment {
  id: string;
  label: string;
  /** Changes here need an explicit confirm (for example production). */
  protected?: boolean;
}

export interface FeatureFlag {
  key: string;
  name: string;
  description?: string;
  /** On or off per environment id. */
  enabled: Record<string, boolean>;
  /** Share of users who get the flag where it is on, 0-100. Omit for a plain on/off flag. */
  rollout?: number;
}

export type FeatureFlagChange =
  | { type: "toggle"; key: string; environment: string; enabled: boolean }
  | { type: "rollout"; key: string; rollout: number };

export interface FeatureFlagsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  environments: FeatureFlagEnvironment[];
  flags?: FeatureFlag[];
  defaultFlags?: FeatureFlag[];
  /** Fires with the next flags and the change that caused it. */
  onFlagsChange?: (flags: FeatureFlag[], change: FeatureFlagChange) => void;
  /** Rollout slider step. Default 5. */
  rolloutStep?: number;
  disabled?: boolean;
}

const SEGMENTS = 20;

function RolloutBar({ value }: { value: number }) {
  const lit = Math.round((value / 100) * SEGMENTS);
  return (
    <span aria-hidden="true" className="flex gap-[2px]">
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-2.5 w-1 rounded-[1px] transition-colors duration-(--pui-duration-base)",
            i < lit ? "bg-pui-primary" : "bg-pui-muted",
          )}
          style={{ transitionDelay: `${i * 8}ms` }}
        />
      ))}
    </span>
  );
}

/**
 * Feature-flag table: a switch per flag and environment, a rollout slider with a segmented share
 * bar, and an inline confirm step before anything changes in a protected environment such as
 * production.
 */
export const FeatureFlags = React.forwardRef<HTMLDivElement, FeatureFlagsProps>(function FeatureFlags(
  { environments, flags, defaultFlags, onFlagsChange, rolloutStep = 5, disabled = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [list, setList] = useControllableState<FeatureFlag[]>({ value: flags, defaultValue: defaultFlags ?? [] });
  const [pending, setPending] = React.useState<{ key: string; environment: string; enabled: boolean } | null>(null);
  const [flash, setFlash] = React.useState<string | null>(null);
  const confirmRef = React.useRef<HTMLButtonElement | null>(null);
  const returnFocus = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (pending) confirmRef.current?.focus();
  }, [pending]);
  React.useEffect(() => {
    if (!flash) return undefined;
    const t = window.setTimeout(() => setFlash(null), 900);
    return () => window.clearTimeout(t);
  }, [flash]);

  const apply = (change: FeatureFlagChange) => {
    const next = list.map((f) => {
      if (f.key !== change.key) return f;
      return change.type === "toggle" ? { ...f, enabled: { ...f.enabled, [change.environment]: change.enabled } } : { ...f, rollout: change.rollout };
    });
    setList(next);
    onFlagsChange?.(next, change);
  };
  const toggle = (flag: FeatureFlag, env: FeatureFlagEnvironment, enabled: boolean) => {
    if (env.protected) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setPending({ key: flag.key, environment: env.id, enabled });
      return;
    }
    apply({ type: "toggle", key: flag.key, environment: env.id, enabled });
    setFlash(`${flag.key}:${env.id}`);
  };
  const close = (commit: boolean) => {
    if (pending && commit) {
      apply({ type: "toggle", ...pending });
      setFlash(`${pending.key}:${pending.environment}`);
    }
    setPending(null);
    returnFocus.current?.focus();
  };

  const onEscape = (ev: React.KeyboardEvent) => {
    if (ev.key !== "Escape") return;
    ev.preventDefault();
    close(false);
  };

  const cols = `minmax(12rem,1.6fr) repeat(${environments.length}, minmax(5.5rem,0.6fr)) minmax(13rem,1fr)`;
  const cell = cn(blockReset, "flex items-center px-3 py-3");
  return (
    <div
      ref={ref}
      {...props}
      className={cn(blockReset, "w-full overflow-x-auto rounded-pui-lg border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-sm", className)}
    >
      <div role="table" aria-label="Feature flags" className={cn(blockReset, "min-w-max")}>
        <div role="rowgroup">
          <div
            role="row"
            className={cn(blockReset, "grid border-b border-pui-border bg-pui-muted/40 text-xs font-medium text-pui-muted-foreground")}
            style={{ gridTemplateColumns: cols }}
          >
            <span role="columnheader" className={cn(cell, "py-2")}>
              Flag
            </span>
            {environments.map((env) => (
              <span key={env.id} role="columnheader" className={cn(cell, "justify-center gap-1 py-2")}>
                {env.protected ? <LockIcon aria-hidden="true" className="size-3" /> : null}
                {env.label}
              </span>
            ))}
            <span role="columnheader" className={cn(cell, "py-2")}>
              Rollout
            </span>
          </div>
        </div>
        <div role="rowgroup">
          {list.map((flag) => {
            const confirming = pending?.key === flag.key ? pending : null;
            const env = confirming ? environments.find((e) => e.id === confirming.environment) : undefined;
            const anyOn = environments.some((e) => flag.enabled[e.id]);
            return (
              <div key={flag.key} role="none" className={cn(blockReset, "border-b border-pui-border last:border-b-0")}>
                <div role="row" className={cn(blockReset, "grid")} style={{ gridTemplateColumns: cols }}>
                  <div role="cell" className={cn(cell, "flex-col items-start gap-0.5")}>
                    <span className={cn(blockReset, "flex items-center gap-2 text-sm font-medium text-pui-foreground")}>
                      <span
                        aria-hidden="true"
                        className={cn("size-1.5 rounded-full transition-colors", anyOn ? "bg-pui-success" : "bg-pui-muted-foreground/40")}
                      />
                      {flag.name}
                    </span>
                    <code className={cn(blockReset, "font-mono text-[0.7rem] text-pui-muted-foreground")}>{flag.key}</code>
                    {flag.description ? <span className={cn(blockReset, "max-w-xs text-xs text-pui-muted-foreground")}>{flag.description}</span> : null}
                  </div>
                  {environments.map((e) => {
                    const on = Boolean(flag.enabled[e.id]);
                    const lit = flash === `${flag.key}:${e.id}`;
                    return (
                      <div key={e.id} role="cell" className={cn(cell, "justify-center")}>
                        <span
                          className={cn(
                            "rounded-full p-1 transition-shadow duration-(--pui-duration-slow)",
                            lit && !reduced && "shadow-[0_0_0_4px_color-mix(in_oklab,var(--pui-success)_25%,transparent)]",
                          )}
                        >
                          <Switch
                            size="sm"
                            checked={confirming?.environment === e.id ? confirming.enabled : on}
                            disabled={disabled}
                            aria-label={`${flag.name} in ${e.label}`}
                            onCheckedChange={(v) => toggle(flag, e, v)}
                          />
                        </span>
                      </div>
                    );
                  })}
                  <div role="cell" className={cn(cell, "gap-3")}>
                    {flag.rollout === undefined ? (
                      <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>Everyone</span>
                    ) : (
                      <>
                        <Slider
                          size="sm"
                          min={0}
                          max={100}
                          step={rolloutStep}
                          value={flag.rollout}
                          disabled={disabled}
                          aria-label={`${flag.name} rollout`}
                          formatValue={(v) => `${v}% of users`}
                          showValue="never"
                          onValueChange={(v) => apply({ type: "rollout", key: flag.key, rollout: v })}
                          className="w-24"
                        />
                        <span className={cn(blockReset, "flex flex-col gap-1")}>
                          <RolloutBar value={flag.rollout} />
                          <span className={cn(blockReset, "text-[0.7rem] tabular-nums text-pui-muted-foreground")}>{flag.rollout}% of users</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {confirming && env ? (
                    <motion.div
                      key="confirm"
                      initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                      exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                      transition={{ duration: durations.base, ease: easings.out }}
                      className="overflow-hidden"
                    >
                      <div
                        role="alertdialog"
                        aria-label={`Confirm change in ${env.label}`}
                        aria-describedby={`${flag.key}-confirm`}
                        className={cn(blockReset, "mx-3 mb-3 flex flex-wrap items-center gap-3 rounded-pui-md border border-pui-warning/40 bg-pui-warning/10 px-3 py-2 text-sm")}
                      >
                        <TriangleAlertIcon aria-hidden="true" className="size-4 shrink-0 text-pui-warning" />
                        <span id={`${flag.key}-confirm`} className={cn(blockReset, "min-w-0 flex-1 text-pui-foreground")}>
                          Turn <strong>{confirming.enabled ? "on" : "off"}</strong> <code className="font-mono text-xs">{flag.key}</code> in{" "}
                          <strong>{env.label}</strong>?{" "}
                          {confirming.enabled && flag.rollout !== undefined ? `${flag.rollout}% of live users will get it.` : "This affects live users right away."}
                        </span>
                        <span className={cn(blockReset, "flex gap-2")}>
                          <button
                            type="button"
                            onKeyDown={onEscape}
                            onClick={() => close(false)}
                            className={cn(controlReset, focusRing, "h-8 cursor-pointer rounded-pui-md px-3 text-xs font-medium text-pui-foreground hover:bg-pui-muted")}
                          >
                            Cancel
                          </button>
                          <button
                            ref={confirmRef}
                            type="button"
                            onKeyDown={onEscape}
                            onClick={() => close(true)}
                            className={cn(
                              controlReset,
                              focusRing,
                              "h-8 cursor-pointer rounded-pui-md bg-pui-warning px-3 text-xs font-semibold text-pui-warning-foreground hover:opacity-90",
                            )}
                          >
                            Turn {confirming.enabled ? "on" : "off"} in {env.label}
                          </button>
                        </span>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
