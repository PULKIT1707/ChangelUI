import { GradientAvatar, type GradientAvatarProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { name: string; size: number; variant: string; shape: string; initials: boolean };
const defaults: DemoProps = { name: "Maya Okafor", size: 96, variant: "mesh", shape: "circle", initials: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "name", label: "Name", maxLength: 40 },
  { type: "number", prop: "size", label: "Size (px)", min: 24, max: 160, step: 4 },
  { type: "select", prop: "variant", label: "Variant", options: ["mesh", "ring", "sunset"] },
  { type: "select", prop: "shape", label: "Shape", options: ["circle", "square"] },
  { type: "boolean", prop: "initials", label: "Initials" },
];

const TEAM = ["Maya Okafor", "Jonas Berg", "Priya Nair", "Leo Duarte", "Aiko Sato", "Sam Reyes", "Omar Haddad", "Tess Collins"];

function Preview({ props }: { props: DemoProps }) {
  const name = props.name.trim() || "Guest";
  return (
    <div className="flex flex-col items-center gap-6">
      <GradientAvatar
        name={name}
        size={props.size}
        variant={props.variant as GradientAvatarProps["variant"]}
        shape={props.shape as GradientAvatarProps["shape"]}
        initials={props.initials}
      />
      <div className="flex flex-wrap justify-center gap-3">
        {TEAM.slice(0, 6).map((n) => (
          <GradientAvatar key={n} name={n} size={44} variant={props.variant as GradientAvatarProps["variant"]} shape={props.shape as GradientAvatarProps["shape"]} initials={props.initials} />
        ))}
      </div>
      <p className="m-0 text-sm text-pui-muted-foreground">Same name, same colors, on every device.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="flex -space-x-2">
      {TEAM.slice(0, 4).map((n) => (
        <GradientAvatar key={n} name={n} label="" size={36} className="rounded-full ring-2 ring-pui-surface" />
      ))}
    </div>
  );
}

/** Mentions list where every person is easy to spot. */
function MembersDemo() {
  return (
    <ul className="m-0 flex w-full max-w-sm list-none flex-col divide-y divide-pui-border rounded-pui-xl border border-pui-border bg-pui-surface p-0">
      {TEAM.slice(0, 5).map((n, i) => (
        <li key={n} className="flex items-center gap-3 px-4 py-2.5">
          <GradientAvatar name={n} label="" size={32} />
          <span className="flex-1 text-sm font-medium text-pui-foreground">{n}</span>
          <span className="text-xs text-pui-muted-foreground">{["Owner", "Admin", "Editor", "Editor", "Viewer"][i]}</span>
        </li>
      ))}
    </ul>
  );
}

/** Stacked avatar group for a shared document. */
function StackDemo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-3">
        {TEAM.map((n) => (
          <GradientAvatar key={n} name={n} size={40} variant="ring" className="rounded-full ring-2 ring-pui-background" />
        ))}
      </div>
      <span className="text-sm text-pui-muted-foreground">8 people editing</span>
    </div>
  );
}

/** Workspaces and bots seeded by id, without initials. */
function WorkspacesDemo() {
  return (
    <div className="flex flex-wrap gap-4">
      {[
        ["ws_8f21", "Design"],
        ["ws_1c09", "Platform"],
        ["ws_77ad", "Growth"],
      ].map(([id, label]) => (
        <div key={id} className="flex items-center gap-2 rounded-pui-lg border border-pui-border bg-pui-surface px-3 py-2">
          <GradientAvatar name={label ?? ""} seed={id} shape="square" variant="sunset" initials={false} size={28} />
          <span className="text-sm font-medium text-pui-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<GradientAvatar name="${props.name}"${props.size !== 40 ? ` size={${props.size}}` : ""}${props.variant !== "mesh" ? ` variant="${props.variant}"` : ""}${props.shape !== "circle" ? ` shape="${props.shape}"` : ""}${props.initials ? "" : " initials={false}"} />`,
  propsTable: propDocs<GradientAvatarProps>()([
    { name: "name", type: "string", required: true, description: "Name the colors and initials come from." },
    { name: "seed", type: "string", description: "Use another value (for example a user id) for the colors." },
    { name: "size", type: "number", default: "40", description: "Size in px." },
    { name: "variant", type: '"mesh" | "ring" | "sunset"', default: '"mesh"', description: "Soft blobs, a gradient ring, or a banded horizon." },
    { name: "shape", type: '"circle" | "square"', default: '"circle"', description: "Circle or rounded square." },
    { name: "initials", type: "boolean | string", default: "true", description: "Initials from the name, custom text, or none." },
    { name: "label", type: "string", default: "name", description: 'Accessible name; "" marks it decorative.' },
  ]),
  a11y: [
    'role="img" with the person\'s name; pass label="" next to a visible name so it is not read twice.',
    "Colors come from chart tokens, so they follow light, dark and custom themes.",
  ],
  reducedMotion: "The hover drift is off; the avatar is otherwise identical.",
  examples: [
    { title: "Members", description: "Roles list with decorative avatars beside visible names.", Demo: MembersDemo },
    { title: "Stack", description: "Ring variant in an overlapping group.", Demo: StackDemo },
    { title: "Workspaces", description: "Square, seeded by id, no initials.", Demo: WorkspacesDemo },
  ],
};
export default item;
