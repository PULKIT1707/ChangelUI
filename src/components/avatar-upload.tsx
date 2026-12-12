"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface AvatarUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Current photo URL (controlled). null shows the initials. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with the accepted file, or null when the photo is removed. */
  onFileChange?: (file: File | null) => void;
  /** Initials source and part of the accessible names. */
  name?: string;
  /** Default "image/png,image/jpeg,image/webp,image/gif". */
  accept?: string;
  /** Largest accepted file in megabytes. Default 5. */
  maxSizeMb?: number;
  /** 64 / 96 / 128 px. Default "md". */
  size?: "sm" | "md" | "lg";
  /** Heading. Default "Profile photo". */
  label?: string;
  /** Help line. Default: the accepted types and size. */
  hint?: React.ReactNode;
  /** Shows a progress ring while saving; with `progress` (0 to 1) it fills. */
  uploading?: boolean;
  progress?: number;
  /** An error from your upload, shown under the hint. */
  error?: string;
  disabled?: boolean;
}

const px = { sm: 64, md: 96, lg: 128 } as const;
const box = { sm: "size-16 text-lg", md: "size-24 text-2xl", lg: "size-32 text-3xl" } as const;

function initials(name?: string) {
  return (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function CameraGlyph({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={cn(blockReset, className)}>
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

/**
 * Profile photo picker: click the avatar, drop an image on it or paste one, see it right away, and
 * get a clear message when the type or size is wrong. Shows a progress ring while you save and
 * falls back to initials when the photo is removed.
 */
export const AvatarUpload = React.forwardRef<HTMLDivElement, AvatarUploadProps>(function AvatarUpload(
  {
    value: valueProp,
    defaultValue = null,
    onFileChange,
    name,
    accept = "image/png,image/jpeg,image/webp,image/gif",
    maxSizeMb = 5,
    size = "md",
    label = "Profile photo",
    hint,
    uploading = false,
    progress,
    error: errorProp,
    disabled = false,
    className,
    onPaste,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [inner, setInner] = React.useState<string | null>(defaultValue);
  const [localError, setLocalError] = React.useState<string | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const src = preview ?? (valueProp !== undefined ? valueProp : inner);
  const error = localError ?? errorProp ?? null;

  React.useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const types = accept.split(",").map((t) => t.trim()).filter(Boolean);
  const typeNames = types.map((t) => t.replace(/^image\//, "").replace("jpeg", "JPG").toUpperCase()).join(", ");

  const take = (file: File | undefined | null) => {
    if (!file || disabled) return;
    const okType = types.some((t) => (t.endsWith("/*") ? file.type.startsWith(t.slice(0, -1)) : file.type === t));
    if (!okType) {
      setLocalError(`That file type isn't supported. Use ${typeNames}.`);
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setLocalError(`That image is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is ${maxSizeMb} MB.`);
      return;
    }
    setLocalError(null);
    setPreview(URL.createObjectURL(file));
    onFileChange?.(file);
  };

  const remove = () => {
    setPreview(null);
    setInner(null);
    setLocalError(null);
    if (inputRef.current) inputRef.current.value = "";
    onFileChange?.(null);
  };

  const ring = 2 * Math.PI * 48;
  const fill = progress === undefined ? 0.25 : Math.min(1, Math.max(0, progress));
  const who = name ? ` for ${name}` : "";

  return (
    <div
      ref={ref}
      data-size={size}
      data-dragging={dragging ? "" : undefined}
      aria-busy={uploading || undefined}
      {...props}
      onPaste={(event) => {
        onPaste?.(event);
        const file = Array.from(event.clipboardData.files).find((f) => f.type.startsWith("image/"));
        if (file) {
          event.preventDefault();
          take(file);
        }
      }}
      className={cn(blockReset, "flex items-center gap-4 text-sm text-pui-foreground", className)}
    >
      <div className={cn(blockReset, "relative shrink-0")}>
        <button
          type="button"
          disabled={disabled}
          aria-label={src ? `Change ${label.toLowerCase()}${who}` : `Upload ${label.toLowerCase()}${who}`}
          aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            if (disabled) return;
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            take(e.dataTransfer.files[0]);
          }}
          className={cn(
            controlReset,
            focusRing,
            "group relative grid cursor-pointer place-items-center overflow-hidden rounded-pui-full bg-pui-muted font-semibold text-pui-muted-foreground transition-[box-shadow,transform] duration-(--pui-duration-base) disabled:cursor-not-allowed disabled:opacity-60",
            box[size],
            dragging ? "scale-105 shadow-[0_0_0_3px_var(--pui-ring)]" : "shadow-[0_0_0_1px_var(--pui-border)]",
          )}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {src ? (
              <motion.img
                key={src}
                src={src}
                alt=""
                initial={reduced ? false : { opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: durations.slow, ease: easings.out }}
                className={cn(blockReset, "absolute inset-0 size-full object-cover")}
              />
            ) : (
              <motion.span
                key="initials"
                aria-hidden="true"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={cn(blockReset, "select-none")}
              >
                {initials(name) || <CameraGlyph className="size-1/3" />}
              </motion.span>
            )}
          </AnimatePresence>
          <span
            aria-hidden="true"
            className={cn(
              blockReset,
              "absolute inset-0 grid place-items-center bg-pui-overlay text-pui-background opacity-0 transition-opacity duration-(--pui-duration-fast) group-hover:opacity-100 group-focus-visible:opacity-100",
              dragging && "opacity-100",
            )}
          >
            <CameraGlyph className="size-1/3" />
          </span>
        </button>
        {uploading ? (
          <svg aria-hidden="true" viewBox="0 0 100 100" width={px[size] + 10} height={px[size] + 10} className={cn(blockReset, "pointer-events-none absolute -inset-[5px] -rotate-90", progress === undefined && !reduced && "animate-spin")}>
            <circle cx="50" cy="50" r="48" fill="none" stroke="var(--pui-border)" strokeWidth={2.5} />
            <circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke="var(--pui-primary)"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeDasharray={ring}
              strokeDashoffset={ring * (1 - fill)}
              style={{ transition: "stroke-dashoffset 200ms ease-out" }}
            />
          </svg>
        ) : null}
      </div>
      <div className={cn(blockReset, "flex min-w-0 flex-col gap-1.5")}>
        <p className={cn(blockReset, "font-medium")}>{label}</p>
        <p id={`${id}-hint`} className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
          {hint ?? `${typeNames} up to ${maxSizeMb} MB. Drop or paste an image.`}
        </p>
        {error ? (
          <p id={`${id}-error`} role="alert" className={cn(blockReset, "text-xs font-medium text-pui-danger-text")}>
            {error}
          </p>
        ) : null}
        <div className={cn(blockReset, "mt-1 flex flex-wrap gap-2")}>
          <button
            type="button"
            disabled={disabled || uploading}
            onClick={() => inputRef.current?.click()}
            className={cn(
              controlReset,
              focusRing,
              "h-8 cursor-pointer rounded-pui-md border border-pui-border bg-pui-surface px-3 text-xs font-medium shadow-pui-xs hover:bg-pui-muted disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            {uploading ? (progress === undefined ? "Uploading…" : `Uploading ${Math.round(fill * 100)}%`) : src ? "Change" : "Upload"}
          </button>
          {src && !uploading ? (
            <button
              type="button"
              disabled={disabled}
              onClick={remove}
              className={cn(controlReset, focusRing, "h-8 cursor-pointer rounded-pui-md px-3 text-xs font-medium text-pui-danger-text hover:bg-pui-danger/10 disabled:opacity-50")}
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        onChange={(e) => take(e.target.files?.[0])}
        className={cn(controlReset, "sr-only")}
      />
    </div>
  );
});
