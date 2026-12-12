"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Tone } from "../lib/types";

export interface FileTypeIconProps extends Omit<React.SVGProps<SVGSVGElement>, "type" | "ref"> {
  /** An extension ("pdf"), a file name ("Q3 report.xlsx") or a MIME type ("image/png"). */
  type: string;
  /** Default "md" (40px). */
  size?: "sm" | "md" | "lg";
  /** "solid" fills the label band; "outline" keeps it light. Default "solid". */
  variant?: "solid" | "outline";
  /** Override the color picked from the file family. */
  tone?: Tone;
  /** Accessible name. Default "<EXT> file". Pass "" for a decorative icon. */
  label?: string;
}

export type FileFamily = "pdf" | "doc" | "sheet" | "slides" | "image" | "video" | "audio" | "archive" | "code" | "other";

const FAMILIES: Record<Exclude<FileFamily, "other">, string[]> = {
  pdf: ["pdf"],
  doc: ["doc", "docx", "txt", "rtf", "md", "odt", "pages"],
  sheet: ["xls", "xlsx", "csv", "tsv", "ods", "numbers"],
  slides: ["ppt", "pptx", "key", "odp"],
  image: ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "heic", "bmp", "tiff", "fig", "psd", "ai"],
  video: ["mp4", "mov", "webm", "avi", "mkv", "m4v"],
  audio: ["mp3", "wav", "aac", "flac", "ogg", "m4a"],
  archive: ["zip", "rar", "7z", "tar", "gz", "tgz", "dmg", "iso"],
  code: ["js", "jsx", "ts", "tsx", "json", "html", "css", "py", "rb", "go", "rs", "java", "sh", "yml", "yaml", "xml", "sql"],
};

const MIME_EXT: Record<string, string> = {
  "application/pdf": "pdf",
  "application/zip": "zip",
  "application/json": "json",
  "text/plain": "txt",
  "text/csv": "csv",
  "text/html": "html",
  "text/markdown": "md",
  "image/jpeg": "jpg",
  "image/svg+xml": "svg",
  "audio/mpeg": "mp3",
  "video/quicktime": "mov",
};

const FAMILY_TONE: Record<FileFamily, Tone> = {
  pdf: "danger",
  doc: "info",
  sheet: "success",
  slides: "warning",
  image: "primary",
  video: "primary",
  audio: "info",
  archive: "neutral",
  code: "neutral",
  other: "neutral",
};

/** Lower-case extension for an extension, file name or MIME type ("" when unknown). */
function fileExtension(type: string): string {
  const raw = type.trim().toLowerCase();
  if (raw.includes("/")) {
    const known = MIME_EXT[raw];
    if (known) return known;
    const sub = raw.split("/")[1] ?? "";
    return sub.replace(/^x-/, "").split(/[+.;]/)[0] ?? "";
  }
  const dot = raw.lastIndexOf(".");
  return (dot === -1 ? raw : raw.slice(dot + 1)).replace(/[^a-z0-9]/g, "");
}

/** The family used for color and the corner glyph. */
function fileFamily(type: string): FileFamily {
  const ext = fileExtension(type);
  for (const [family, list] of Object.entries(FAMILIES)) {
    if (list.includes(ext)) return family as FileFamily;
  }
  return "other";
}

const sizes = { sm: "h-8 w-[26px]", md: "h-10 w-8", lg: "h-14 w-[45px]" } as const;

function Glyph({ family }: { family: FileFamily }) {
  // Small family hint above the band, drawn in the 32x40 viewBox.
  const common = { fill: "none", stroke: "var(--pui-tone)", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (family) {
    case "image":
      return <path {...common} d="M8 18l4-4 3 3 2-2 3 3M10.5 11.5h.01" />;
    case "video":
      return <path {...common} d="M12 10.5v6l5-3z" />;
    case "audio":
      return <path {...common} d="M11 17.5v-7l6-1.5v7M11 17.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM17 16a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />;
    case "archive":
      return <path {...common} d="M14 8v1.5M14 11.5v1.5M14 15v1.5M12.5 18h3" />;
    case "code":
      return <path {...common} d="M11 11l-3 3 3 3M17 11l3 3-3 3" />;
    case "sheet":
      return <path {...common} d="M8 10.5h12v7H8zM8 14h12M12.5 10.5v7" />;
    case "slides":
      return <path {...common} d="M8 10.5h12v6H8zM14 16.5V19" />;
    default:
      return <path {...common} d="M8 11h12M8 14h12M8 17h8" />;
  }
}

/**
 * A file-type badge for upload lists, attachments and file browsers: a page with a folded corner,
 * a family glyph and the extension on a colored band. It accepts whatever you already have (an
 * extension, a file name or a MIME type), picks a color per family, and falls back cleanly for
 * unknown types.
 */
export const FileTypeIcon = React.forwardRef<SVGSVGElement, FileTypeIconProps>(function FileTypeIcon(
  { type, size = "md", variant = "solid", tone, label, className, ...props },
  ref,
) {
  const ext = fileExtension(type);
  const family = fileFamily(type);
  const text = (ext || "file").slice(0, 4).toUpperCase();
  const name = label ?? `${text} file`;
  const t = tone ?? FAMILY_TONE[family];
  return (
    <svg
      ref={ref}
      viewBox="0 0 32 40"
      role={name ? "img" : undefined}
      aria-label={name || undefined}
      aria-hidden={name ? undefined : true}
      data-family={family}
      data-tone={t}
      {...props}
      className={cn(blockReset, "inline-block shrink-0 overflow-visible", sizes[size], toneClasses[t], className)}
    >
      <path
        d="M4 0.75h16.5L29.25 9.5V36A3.25 3.25 0 0 1 26 39.25H4A3.25 3.25 0 0 1 0.75 36V4A3.25 3.25 0 0 1 4 0.75z"
        fill="var(--pui-surface)"
        stroke="var(--pui-border)"
        strokeWidth="1.5"
      />
      <path d="M20.5 0.75V6.5A3 3 0 0 0 23.5 9.5h5.75" fill="none" stroke="var(--pui-border)" strokeWidth="1.5" strokeLinejoin="round" />
      <Glyph family={family} />
      <rect
        x={text.length > 3 ? 0 : 2}
        y="23"
        width={text.length > 3 ? 32 : 26}
        height="11"
        rx="2"
        fill="var(--pui-tone)"
        fillOpacity={variant === "solid" ? 1 : 0.14}
      />
      <text
        x={text.length > 3 ? 16 : 15}
        y="30.9"
        textAnchor="middle"
        fontSize={text.length > 3 ? 7 : 7.5}
        fontWeight={700}
        fontFamily="inherit"
        letterSpacing="0.2"
        fill={variant === "solid" ? "var(--pui-tone-fg)" : "var(--pui-tone-text)"}
      >
        {text}
      </text>
    </svg>
  );
});
