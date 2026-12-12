"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { RotateCwIcon } from "../lib/icons";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type ProgressiveImageState = "loading" | "loaded" | "error";

export interface ProgressiveImageProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onLoad" | "onError"> {
  /** Leave it out while the URL isn't known yet: the placeholder shows. */
  src?: string;
  /** Required. Use "" for a decorative image. */
  alt: string;
  srcSet?: string;
  sizes?: string;
  /** Width and height in px, used for the aspect ratio so the box never jumps. */
  width: number;
  height: number;
  /** A tiny preview (a 16-32 px data URL or thumbnail) shown blurred until the full image arrives. */
  placeholder?: string;
  /** A CSS color behind the placeholder, such as the image's dominant color. */
  color?: string;
  /** Default "cover". */
  fit?: "cover" | "contain";
  /** Default "lazy". Use "eager" for the image people see first. */
  loading?: "lazy" | "eager";
  /** Default "md". */
  radius?: "none" | "md" | "xl";
  /** Shows a caption over the bottom edge. */
  caption?: React.ReactNode;
  /** Retry label in the error state. Default "Retry". */
  retryLabel?: string;
  /** Error message. Default "Couldn't load image". */
  errorLabel?: string;
  onStateChange?: (state: ProgressiveImageState) => void;
}

const radii = { none: "rounded-none", md: "rounded-pui-md", xl: "rounded-pui-xl" } as const;
const fits = { cover: "object-cover", contain: "object-contain" } as const;

function BrokenImageGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn(blockReset, className)}>
      <path d="M21 12V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7" />
      <path d="m3 16 5-5 4 4" />
      <circle cx="15.5" cy="8.5" r="1.5" />
      <path d="m16 17 5 5M21 17l-5 5" />
    </svg>
  );
}

/**
 * An image that never pops in or collapses: the box keeps its aspect ratio, a blurred preview
 * (or a color) holds the space with a soft shimmer, the full image fades and sharpens in when it
 * has decoded, and a failed load shows a calm error with Retry instead of a broken icon.
 */
export const ProgressiveImage = React.forwardRef<HTMLDivElement, ProgressiveImageProps>(function ProgressiveImage(
  {
    src,
    alt,
    srcSet,
    sizes,
    width,
    height,
    placeholder,
    color,
    fit = "cover",
    loading = "lazy",
    radius = "md",
    caption,
    retryLabel = "Retry",
    errorLabel = "Couldn't load image",
    onStateChange,
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const imgRef = React.useRef<HTMLImageElement>(null);
  const [attempt, setAttempt] = React.useState(0);
  // State is tied to the src and attempt it was reported for, so a new src starts at "loading".
  const [result, setResult] = React.useState<{ key: string; state: ProgressiveImageState } | null>(null);
  const key = `${src ?? ""}#${attempt}`;
  const state: ProgressiveImageState = src && result?.key === key ? result.state : "loading";

  const report = React.useCallback(
    (next: ProgressiveImageState) => setResult((prev) => (prev?.key === key && prev.state === next ? prev : { key, state: next })),
    [key],
  );

  // An image that finished before hydration (cached, or server-rendered) never fires onLoad again.
  React.useEffect(() => {
    const img = imgRef.current;
    if (!img || !img.complete || !src) return;
    report(img.naturalWidth > 0 ? "loaded" : "error");
  }, [key, src, report]);

  const onStateChangeRef = useLatestRef(onStateChange);
  const firstState = React.useRef(true);
  React.useEffect(() => {
    if (firstState.current) {
      firstState.current = false;
      return;
    }
    onStateChangeRef.current?.(state);
  }, [state, onStateChangeRef]);

  const loaded = state === "loaded";
  const decorative = alt === "";

  return (
    <div
      ref={ref}
      data-state={state}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : alt}
      aria-busy={state === "loading" || undefined}
      {...props}
      style={{ aspectRatio: `${width} / ${height}`, backgroundColor: color, ...style }}
      className={cn(blockReset, "relative isolate w-full overflow-hidden bg-pui-muted", radii[radius], className)}
    >
      {placeholder ? (
        <img
          src={placeholder}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={cn(
            blockReset,
            "absolute inset-0 size-full scale-110 blur-xl transition-opacity duration-(--pui-duration-slow) select-none",
            fits[fit],
            loaded ? "opacity-0" : "opacity-100",
          )}
        />
      ) : null}
      {state === "loading" && !reduced ? (
        <span
          aria-hidden="true"
          className={cn(
            blockReset,
            "pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,var(--pui-skeleton-highlight)_50%,transparent_70%)] bg-[length:200%_100%] opacity-60 motion-safe:animate-pui-skeleton-shimmer",
          )}
        />
      ) : null}
      {src && state !== "error" ? (
        <img
          key={key}
          ref={imgRef}
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          width={width}
          height={height}
          alt=""
          aria-hidden="true"
          loading={loading}
          decoding="async"
          draggable={false}
          onLoad={() => report("loaded")}
          onError={() => report("error")}
          className={cn(
            blockReset,
            "absolute inset-0 size-full",
            fits[fit],
            reduced
              ? cn("transition-opacity duration-(--pui-duration-fast)", loaded ? "opacity-100" : "opacity-0")
              : cn(
                  "transition-[opacity,filter,transform] duration-(--pui-duration-page) ease-(--pui-ease-out)",
                  loaded ? "blur-0 scale-100 opacity-100" : "scale-[1.03] opacity-0 blur-md",
                ),
          )}
        />
      ) : null}
      {state === "error" ? (
        <div className={cn(blockReset, "absolute inset-0 flex flex-col items-center justify-center gap-2 bg-pui-muted/85 p-4 text-center text-pui-muted-foreground backdrop-blur-sm")}>
          <BrokenImageGlyph className="size-6" />
          <p role="alert" className={cn(blockReset, "text-sm font-medium text-pui-foreground")}>
            {errorLabel}
          </p>
          <button
            type="button"
            onClick={() => setAttempt((n) => n + 1)}
            className={cn(
              controlReset,
              focusRing,
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pui-md border border-pui-border bg-pui-surface px-2.5 text-xs font-medium text-pui-foreground shadow-pui-xs transition-colors hover:bg-pui-muted",
            )}
          >
            <RotateCwIcon className="size-3.5" aria-hidden="true" />
            {retryLabel}
          </button>
        </div>
      ) : null}
      {caption ? (
        <div
          className={cn(
            blockReset,
            "absolute inset-x-0 bottom-0 bg-linear-to-t from-pui-foreground/70 to-transparent px-3 pt-8 pb-2.5 text-sm font-medium text-pui-background",
          )}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
});
