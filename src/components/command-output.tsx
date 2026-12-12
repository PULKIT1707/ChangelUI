"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronRightIcon, CircleXIcon, CopyIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type AnsiColor = "black" | "red" | "green" | "yellow" | "blue" | "magenta" | "cyan" | "white";

export interface AnsiSegment {
  text: string;
  fg?: AnsiColor;
  bg?: AnsiColor;
  bold?: boolean;
  dim?: boolean;
  italic?: boolean;
  underline?: boolean;
}

export interface CommandBlock {
  id?: string;
  command: string;
  /** Raw output; ANSI color codes are parsed, other escape sequences are dropped. */
  output?: string;
  /** null or undefined while unknown. */
  exitCode?: number | null;
  durationMs?: number;
  /** Shows a spinner and keeps the block open. */
  running?: boolean;
  /** Working directory shown before the prompt. */
  cwd?: string;
}

export interface CommandOutputProps extends React.HTMLAttributes<HTMLDivElement> {
  blocks: readonly CommandBlock[];
  /** Window title. Default "Terminal". */
  title?: string;
  /** Default "$". */
  prompt?: string;
  /** Long outputs show only their last N lines until expanded. Default 12. */
  maxLines?: number;
  /** Start blocks that exited with 0 folded. Default false. */
  collapseSucceeded?: boolean;
  /** Keep scrolled to the newest output while the user is at the bottom. Default true. */
  stickToBottom?: boolean;
  /** Max height of the scroll area (CSS length). Default "28rem". */
  maxHeight?: string;
}

const COLORS: AnsiColor[] = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];

const fgClass: Record<AnsiColor, string> = {
  black: "text-pui-muted-foreground",
  red: "text-pui-danger-text",
  green: "text-pui-success-text",
  yellow: "text-pui-warning-text",
  blue: "text-pui-info-text",
  magenta: "text-pui-primary-text",
  cyan: "text-pui-info-text",
  white: "text-pui-foreground",
};
const bgClass: Record<AnsiColor, string> = {
  black: "bg-pui-muted",
  red: "bg-pui-danger/20",
  green: "bg-pui-success/20",
  yellow: "bg-pui-warning/20",
  blue: "bg-pui-info/20",
  magenta: "bg-pui-primary/20",
  cyan: "bg-pui-info/15",
  white: "bg-pui-muted",
};

// CSI (colors, cursor moves), OSC (titles, links) and two-byte escapes. Built from char codes so
// no raw control character sits in the source.
const ESC = String.fromCharCode(27);
const SEQUENCE = new RegExp(`${ESC}\\[([0-9;?]*)([A-Za-z])|${ESC}\\][^${String.fromCharCode(7)}${ESC}]*(?:${String.fromCharCode(7)}|${ESC}\\\\)|${ESC}[@-_]`, "g");

/** Splits text with ANSI SGR codes into styled segments. 256-color and RGB codes are ignored. */
export function parseAnsi(input: string): AnsiSegment[] {
  const out: AnsiSegment[] = [];
  let style: Omit<AnsiSegment, "text"> = {};
  let last = 0;
  const push = (text: string) => {
    if (!text) return;
    const prev = out[out.length - 1];
    const same = prev && prev.fg === style.fg && prev.bg === style.bg && !!prev.bold === !!style.bold && !!prev.dim === !!style.dim && !!prev.italic === !!style.italic && !!prev.underline === !!style.underline;
    if (same) prev.text += text;
    else out.push({ text, ...style });
  };
  SEQUENCE.lastIndex = 0;
  for (let m = SEQUENCE.exec(input); m; m = SEQUENCE.exec(input)) {
    push(input.slice(last, m.index));
    last = m.index + m[0].length;
    if (m[2] !== "m") continue;
    const codes = (m[1] ?? "").split(";").map((c) => (c === "" ? 0 : Number(c)));
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i]!;
      if (c === 0) style = {};
      else if (c === 1) style = { ...style, bold: true };
      else if (c === 2) style = { ...style, dim: true };
      else if (c === 3) style = { ...style, italic: true };
      else if (c === 4) style = { ...style, underline: true };
      else if (c === 22) style = { ...style, bold: false, dim: false };
      else if (c === 23) style = { ...style, italic: false };
      else if (c === 24) style = { ...style, underline: false };
      else if ((c >= 30 && c <= 37) || (c >= 90 && c <= 97)) style = { ...style, fg: COLORS[c % 10]! };
      else if (c === 39) style = { ...style, fg: undefined };
      else if ((c >= 40 && c <= 47) || (c >= 100 && c <= 107)) style = { ...style, bg: COLORS[c % 10]! };
      else if (c === 49) style = { ...style, bg: undefined };
      else if (c === 38 || c === 48) i += codes[i + 1] === 5 ? 2 : codes[i + 1] === 2 ? 4 : 0;
    }
  }
  push(input.slice(last));
  return out;
}

/** Removes every escape sequence, e.g. for copying. */
export const stripAnsi = (input: string) => input.replace(SEQUENCE, "");

const formatMs = (ms: number) => (ms >= 60000 ? `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s` : ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`);

function Line({ text }: { text: string }) {
  const segments = React.useMemo(() => parseAnsi(text), [text]);
  return (
    <span className={cn(blockReset, "block min-h-[1.25em]")}>
      {segments.map((seg, i) => (
        <span
          key={i}
          className={cn(seg.fg && fgClass[seg.fg], seg.bg && bgClass[seg.bg], seg.bold && "font-semibold", seg.dim && "opacity-60", seg.italic && "italic", seg.underline && "underline")}
        >
          {seg.text}
        </span>
      ))}
    </span>
  );
}

function Block({ block, prompt, maxLines, defaultOpen }: { block: CommandBlock; prompt: string; maxLines: number; defaultOpen: boolean }) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [open, setOpen] = React.useState(defaultOpen);
  const [full, setFull] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const lines = React.useMemo(() => (block.output ? block.output.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n").map((l) => l.slice(l.lastIndexOf("\r") + 1)) : []),
    [block.output],
  );
  const failed = block.exitCode != null && block.exitCode !== 0;
  const isOpen = open || !!block.running;
  const hidden = full ? 0 : Math.max(lines.length - maxLines, 0);

  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = () => {
    const text = `${prompt} ${block.command}${lines.length ? `\n${stripAnsi(lines.join("\n"))}` : ""}`;
    void navigator.clipboard?.writeText(text).then(() => setCopied(true), () => undefined);
  };

  const status = block.running ? (
    <span className={cn(blockReset, "inline-flex items-center gap-1.5 text-pui-info-text")}>
      <span aria-hidden="true" className={cn(blockReset, "size-3 rounded-pui-full border-2 border-current border-t-transparent", !reduced && "animate-spin")} />
      Running
    </span>
  ) : block.exitCode == null ? null : failed ? (
    <span className={cn(blockReset, "inline-flex items-center gap-1 font-medium text-pui-danger-text")}>
      <CircleXIcon className="size-3.5" aria-hidden="true" />
      Exit {block.exitCode}
    </span>
  ) : (
    <span className={cn(blockReset, "inline-flex items-center gap-1 text-pui-success-text")}>
      <CheckIcon className="size-3.5" aria-hidden="true" />
      <span className="sr-only">Exit 0</span>
    </span>
  );

  return (
    <li className={cn(blockReset, "group/block border-l-2 py-1", failed ? "border-pui-danger" : block.running ? "border-pui-info" : "border-transparent")}>
      <div className={cn(blockReset, "flex items-center gap-2 pr-2")}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={`${id}-o`}
          disabled={!lines.length || block.running}
          onClick={() => setOpen((o) => !o)}
          className={cn(controlReset, focusRing, "flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-pui-sm py-1 pl-2 text-left disabled:cursor-default")}
        >
          <ChevronRightIcon aria-hidden="true" className={cn("size-3 shrink-0 text-pui-muted-foreground transition-transform", isOpen && "rotate-90", !lines.length && "invisible")} />
          {block.cwd ? <span className={cn(blockReset, "shrink-0 text-pui-info-text")}>{block.cwd}</span> : null}
          <span aria-hidden="true" className={cn(blockReset, "shrink-0 text-pui-success-text")}>
            {prompt}
          </span>
          <span className={cn(blockReset, "min-w-0 truncate font-semibold text-pui-foreground")}>
            <span className="sr-only">Command: </span>
            {block.command}
          </span>
        </button>
        <span className={cn(blockReset, "flex shrink-0 items-center gap-2 text-[11px] tabular-nums")}>
          {status}
          {block.durationMs != null && !block.running ? <span className="text-pui-muted-foreground">{formatMs(block.durationMs)}</span> : null}
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? "Copied" : `Copy ${block.command} and its output`}
            className={cn(
              controlReset,
              focusRing,
              "grid size-6 cursor-pointer place-items-center rounded-pui-sm text-pui-muted-foreground opacity-0 transition-opacity group-hover/block:opacity-100 hover:bg-pui-muted hover:text-pui-foreground focus-visible:opacity-100",
              copied && "opacity-100",
            )}
          >
            {copied ? <CheckIcon className="size-3.5 text-pui-success-text" aria-hidden="true" /> : <CopyIcon className="size-3.5" aria-hidden="true" />}
          </button>
        </span>
      </div>
      <AnimatePresence initial={false}>
        {isOpen && lines.length ? (
          <motion.div
            key="out"
            id={`${id}-o`}
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : durations.base, ease: easings.out }}
            className={cn(blockReset, "overflow-hidden")}
          >
            {hidden ? (
              <button
                type="button"
                onClick={() => setFull(true)}
                className={cn(controlReset, focusRing, "ml-7 cursor-pointer rounded-pui-sm px-1.5 py-0.5 text-[11px] text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
              >
                Show {hidden} earlier {hidden === 1 ? "line" : "lines"}
              </button>
            ) : null}
            <pre className={cn(blockReset, "m-0 overflow-x-auto pr-3 pb-1 pl-7 font-mono whitespace-pre text-pui-foreground/85")}>
              {lines.slice(hidden).map((line, i) => (
                <Line key={hidden + i} text={line} />
              ))}
            </pre>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

/**
 * Command output for agents and CI: ANSI colors parsed into theme colors, output grouped per
 * command with prompt, duration and exit code, long output folded to its last lines, one-click
 * copy of a single command, and sticky scrolling while it streams.
 */
export const CommandOutput = React.forwardRef<HTMLDivElement, CommandOutputProps>(function CommandOutput(
  { blocks, title = "Terminal", prompt = "$", maxLines = 12, collapseSucceeded = false, stickToBottom = true, maxHeight = "28rem", className, ...props },
  ref,
) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const atBottom = React.useRef(true);
  const failed = blocks.filter((b) => b.exitCode != null && b.exitCode !== 0).length;
  const running = blocks.some((b) => b.running);
  const signature = blocks.map((b) => `${b.output?.length ?? 0}:${b.running ? 1 : 0}`).join(",");

  React.useEffect(() => {
    const el = scrollRef.current;
    if (stickToBottom && el && atBottom.current) el.scrollTop = el.scrollHeight;
  }, [signature, stickToBottom]);

  return (
    <div ref={ref} {...props} className={cn(blockReset, "w-full overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface font-mono text-xs text-pui-surface-foreground shadow-pui-sm", className)}>
      <div className={cn(blockReset, "flex items-center gap-2 border-b border-pui-border bg-pui-muted/50 px-3 py-2 font-sans")}>
        <span aria-hidden="true" className={cn(blockReset, "flex gap-1.5")}>
          <span className={cn(blockReset, "size-2.5 rounded-pui-full bg-pui-danger/70")} />
          <span className={cn(blockReset, "size-2.5 rounded-pui-full bg-pui-warning/70")} />
          <span className={cn(blockReset, "size-2.5 rounded-pui-full bg-pui-success/70")} />
        </span>
        <span className={cn(blockReset, "ml-1 font-medium text-pui-foreground")}>{title}</span>
        <span className={cn(blockReset, "ml-auto text-[11px] text-pui-muted-foreground tabular-nums")} aria-live="polite">
          {running ? "Running…" : failed ? <span className="text-pui-danger-text">{failed} failed</span> : `${blocks.length} ${blocks.length === 1 ? "command" : "commands"}`}
        </span>
      </div>
      <div
        ref={scrollRef}
        role="log"
        aria-label={title}
        aria-live="off"
        tabIndex={blocks.length > 0 ? 0 : undefined}
        onScroll={(event) => {
          const el = event.currentTarget;
          atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
        className={cn(blockReset, focusRing, "overflow-y-auto py-2 leading-5 outline-hidden")}
        style={{ maxHeight }}
      >
        <ol className={cn(listReset, "flex flex-col gap-1")}>
          {blocks.map((block, i) => (
            <Block key={block.id ?? i} block={block} prompt={prompt} maxLines={maxLines} defaultOpen={!(collapseSucceeded && block.exitCode === 0)} />
          ))}
        </ol>
      </div>
    </div>
  );
});
