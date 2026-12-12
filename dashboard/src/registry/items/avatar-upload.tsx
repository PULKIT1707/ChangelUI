import { AvatarUpload, type AvatarUploadProps } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { size: "sm" | "md" | "lg"; name: string; maxSizeMb: number; disabled: boolean };
const defaults: DemoProps = { size: "md", name: "Rae Lindqvist", maxSizeMb: 5, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "text", prop: "name", label: "Name", maxLength: 40 },
  { type: "number", prop: "maxSizeMb", label: "Max MB", min: 1, max: 20, step: 1 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const SAMPLE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c6cf2"/><stop offset="1" stop-color="#e86fa6"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><circle cx="48" cy="38" r="16" fill="#fff" fill-opacity=".85"/><path d="M18 92c4-18 16-28 30-28s26 10 30 28z" fill="#fff" fill-opacity=".85"/></svg>',
  );

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-md rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <AvatarUpload size={props.size} name={props.name} maxSizeMb={props.maxSizeMb} disabled={props.disabled} />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <AvatarUpload size="sm" defaultValue={SAMPLE} name="Rae Lin" />
    </div>
  );
}

function Saving() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setProgress((p) => (p >= 1 ? 0 : Math.min(1, p + 0.04))), 120);
    return () => window.clearInterval(id);
  }, []);
  return <AvatarUpload defaultValue={SAMPLE} name="Kai Nakamura" uploading progress={progress} label="Team avatar" />;
}

function ServerError() {
  return <AvatarUpload name="Priya Raman" size="sm" error="Upload failed: the connection dropped. Try again." />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<AvatarUpload\n  name="${p.name}"\n  value={user.avatarUrl}\n  onFileChange={(file) => file ? upload(file) : removeAvatar()}${p.size !== "md" ? `\n  size="${p.size}"` : ""}${p.maxSizeMb !== 5 ? `\n  maxSizeMb={${p.maxSizeMb}}` : ""}\n  uploading={isSaving}\n/>`,
  propsTable: propDocs<AvatarUploadProps>()([
    { name: "value", type: "string | null", description: "Current photo URL (controlled)." },
    { name: "defaultValue", type: "string | null", default: "null", description: "Initial photo URL." },
    { name: "onFileChange", type: "(file: File | null) => void", description: "Accepted file, or null on remove." },
    { name: "name", type: "string", description: "Initials and accessible names." },
    { name: "accept", type: "string", default: "png, jpeg, webp, gif", description: "Allowed MIME types (image/* works)." },
    { name: "maxSizeMb", type: "number", default: "5", description: "Largest file." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "64, 96 or 128 px." },
    { name: "uploading", type: "boolean", default: "false", description: "Shows the progress ring." },
    { name: "progress", type: "number", description: "0 to 1; without it the ring spins." },
    { name: "error", type: "string", description: "Your upload error." },
    { name: "label", type: "string", default: '"Profile photo"', description: "Heading and button names." },
    { name: "hint", type: "ReactNode", description: "Replaces the types and size line." },
    { name: "disabled", type: "boolean", default: "false", description: "Locks every action." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Choose a file" },
    { keys: "Cmd/Ctrl + V", action: "Paste an image while focused" },
  ],
  a11y: [
    "The avatar is a button named \"Change profile photo for Rae Lindqvist\" and is described by the hint.",
    "Type and size problems are announced with role alert and say what to do.",
    "aria-busy is set while uploading.",
  ],
  reducedMotion: "The new photo appears without the zoom.",
  examples: [
    { title: "Saving with progress", description: "The ring fills from progress.", Demo: Saving },
    { title: "Upload error", description: "Your server error, shown in place.", Demo: ServerError },
  ],
};
export default item;
