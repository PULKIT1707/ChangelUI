"use client";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { useFocusTrap } from "../hooks/use-focus-trap";
import { cn } from "../lib/cn";
import { XIcon } from "../lib/icons";
import { useLayer } from "../lib/layers";
import { easings, springs } from "../lib/motion";
import { Portal } from "../lib/portal";
import { useScrollLock } from "../lib/scroll-lock";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface HeroVideoDialogProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Video file (.mp4, .webm, .ogg, .mov) or an embed URL for an iframe player. Mounted only while open. */
  src: string;
  /** Accessible title, shown on the thumbnail and used for the dialog and iframe names. */
  title: string;
  /** Thumbnail image URL. Without one, a theme gradient stands in. */
  poster?: string;
  /** Alt text for the poster. Default "" (decorative: the button already names the video). */
  posterAlt?: string;
  /** Short line under the title, such as a duration ("2:14") or a speaker. */
  caption?: React.ReactNode;
  /** WebVTT captions URL for the native player, added as a captions track. */
  captions?: string;
  /** Language of `captions`. Default "en". */
  captionsLang?: string;
  /** "video" uses a native player, "iframe" an embed. Default "auto" (decides from the file extension). */
  kind?: "auto" | "video" | "iframe";
  /** Width-to-height ratio of the thumbnail and the player. Default 16 / 9. */
  aspectRatio?: number;
  /** Play button style: a solid disc or a frosted glass disc. Default "solid". */
  playStyle?: "solid" | "glass";
  /** Accessible name of the play button. Default "Play video: {title}". */
  playLabel?: string;
  /** Accessible name of the close button. Default "Close video". */
  closeLabel?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const VIDEO_FILE = /\.(mp4|webm|ogg|ogv|mov|m4v)(\?|#|$)/i;

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ms-0.5 size-[42%]" fill="currentColor">
      <path d="M8 5.6v12.8a1 1 0 0 0 1.52.85l10.2-6.4a1 1 0 0 0 0-1.7L9.52 4.75A1 1 0 0 0 8 5.6Z" />
    </svg>
  );
}

interface PanelProps {
  id: string;
  title: string;
  src: string;
  isVideo: boolean;
  captions: string | undefined;
  captionsLang: string;
  aspectRatio: number;
  reduced: boolean;
  closeLabel: string;
  onClose: () => void;
}

function HeroVideoPanel({ id, title, src, isVideo, captions, captionsLang, aspectRatio, reduced, closeLabel, onClose }: PanelProps) {
  const isPresent = useIsPresent();
  const panelRef = React.useRef<HTMLDivElement>(null);
  const { isTopFocusLayer } = useLayer(isPresent, {
    kind: "modal",
    onEscape: onClose,
    contentEls: () => [panelRef.current],
  });
  useFocusTrap(panelRef, { active: isPresent && isTopFocusLayer, initialFocus: "container", returnFocus: !isPresent });
  useScrollLock(isPresent);
  return (
    <div className={cn(blockReset, "pointer-events-none fixed inset-0 z-(--pui-z-overlay) flex items-center justify-center p-4 sm:p-8")}>
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        data-state={isPresent ? "open" : "closed"}
        layoutId={reduced ? undefined : `${id}-frame`}
        transition={reduced ? { duration: 0.15 } : springs.layout}
        initial={reduced ? { opacity: 0 } : undefined}
        animate={reduced ? { opacity: 1 } : undefined}
        exit={reduced ? { opacity: 0 } : undefined}
        style={{ borderRadius: 20, aspectRatio: String(aspectRatio) }}
        className={cn(
          blockReset,
          "pointer-events-auto relative w-full max-w-5xl overflow-hidden bg-pui-foreground shadow-pui-xl outline-hidden",
        )}
      >
        {isVideo ? (
          <video
            src={src}
            title={title}
            autoPlay
            controls
            playsInline
            className={cn(blockReset, "block size-full bg-pui-foreground object-contain")}
          >
            <track kind="captions" src={captions} srcLang={captionsLang} label="Captions" default className={blockReset} />
          </video>
        ) : (
          <iframe
            src={src}
            title={title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            className={cn(blockReset, "block size-full border-0")}
          />
        )}
        <motion.button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          initial={reduced ? false : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1, transition: { delay: reduced ? 0 : 0.2, ...springs.snappy } }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          className={cn(
            controlReset,
            "absolute end-3 top-3 grid size-9 cursor-pointer place-items-center rounded-full border border-pui-border bg-pui-surface/90 text-pui-surface-foreground shadow-pui-md backdrop-blur-sm transition-colors hover:bg-pui-surface",
            focusRing,
          )}
        >
          <XIcon className="size-4" />
        </motion.button>
      </motion.div>
    </div>
  );
}

/**
 * A video thumbnail with an animated play button that grows into a full player dialog. The video or
 * embed mounts only once opened, so the page pays nothing for it until someone presses play.
 */
export const HeroVideoDialog = React.forwardRef<HTMLDivElement, HeroVideoDialogProps>(function HeroVideoDialog(
  {
    src,
    title,
    poster,
    posterAlt = "",
    caption,
    captions,
    captionsLang = "en",
    kind = "auto",
    aspectRatio = 16 / 9,
    playStyle = "solid",
    playLabel,
    closeLabel = "Close video",
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    className,
    style,
    ...props
  },
  ref,
) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const close = React.useCallback(() => setOpen(false), [setOpen]);
  const isVideo = kind === "video" || (kind === "auto" && VIDEO_FILE.test(src));
  return (
    <div
      ref={ref}
      data-state={open ? "open" : "closed"}
      {...props}
      style={{ aspectRatio: String(aspectRatio), ...style }}
      className={cn(blockReset, "relative w-full", className)}
    >
      <motion.button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={playLabel ?? `Play video: ${title}`}
        onClick={() => setOpen(true)}
        layoutId={reduced ? undefined : `${id}-frame`}
        transition={springs.layout}
        style={{ borderRadius: 20 }}
        whileHover={reduced ? undefined : "hover"}
        whileTap={reduced ? undefined : "tap"}
        className={cn(
          controlReset,
          "group relative block size-full cursor-pointer overflow-hidden border border-pui-border bg-pui-muted text-start shadow-pui-lg",
          focusRing,
        )}
      >
        {poster ? (
          <motion.img
            src={poster}
            alt={posterAlt}
            draggable={false}
            variants={{ hover: { scale: 1.04 } }}
            transition={{ duration: 0.6, ease: easings.out }}
            className={cn(blockReset, "absolute inset-0 size-full object-cover")}
          />
        ) : (
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_10%,var(--pui-chart-2),transparent_60%),radial-gradient(90%_80%_at_90%_90%,var(--pui-chart-4),transparent_60%),linear-gradient(135deg,var(--pui-primary),var(--pui-chart-5))]"
          />
        )}
        <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-pui-foreground/70 via-pui-foreground/10 to-transparent" />
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
          <span className="relative grid size-[clamp(3.5rem,14%,6rem)] place-items-center">
            {reduced ? null : (
              <>
                <motion.span
                  className="absolute inset-0 rounded-full bg-pui-background/40"
                  animate={{ scale: [1, 1.6], opacity: [0.6, 0] }}
                  transition={{ duration: 2, ease: easings.out, repeat: Infinity }}
                />
                <motion.span
                  className="absolute inset-0 rounded-full bg-pui-background/30"
                  animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
                  transition={{ duration: 2, ease: easings.out, repeat: Infinity, delay: 1 }}
                />
              </>
            )}
            <motion.span
              variants={{ hover: { scale: 1.1 }, tap: { scale: 0.94 } }}
              transition={springs.snappy}
              className={cn(
                "relative grid size-full place-items-center rounded-full shadow-pui-xl",
                playStyle === "glass"
                  ? "border border-pui-background/50 bg-pui-background/25 text-pui-background backdrop-blur-md"
                  : "bg-pui-primary text-pui-primary-foreground",
              )}
            >
              <PlayGlyph />
            </motion.span>
          </span>
        </span>
        <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-4 sm:p-5">
          <span className="text-sm font-semibold text-pui-background sm:text-base">{title}</span>
          {caption ? <span className="text-xs text-pui-background/80 tabular-nums">{caption}</span> : null}
        </span>
      </motion.button>
      <Portal>
        <AnimatePresence>
          {open ? (
            <motion.div
              key="overlay"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.2, ease: easings.out } }}
              exit={{ opacity: 0, transition: { duration: 0.2, ease: easings.out } }}
              onClick={close}
              className={cn(blockReset, "fixed inset-0 z-(--pui-z-overlay) bg-pui-overlay backdrop-blur-(--pui-overlay-blur)")}
            />
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {open ? (
            <HeroVideoPanel
              key="panel"
              id={id}
              title={title}
              src={src}
              isVideo={isVideo}
              captions={captions}
              captionsLang={captionsLang}
              aspectRatio={aspectRatio}
              reduced={reduced}
              closeLabel={closeLabel}
              onClose={close}
            />
          ) : null}
        </AnimatePresence>
      </Portal>
    </div>
  );
});
