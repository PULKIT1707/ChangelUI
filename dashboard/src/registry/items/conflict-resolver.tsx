import { ConflictResolver, type ConflictResolverProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  theirsLabel: string;
  mineLabel: string;
};

const defaults: DemoProps = { theirsLabel: "Priya's", mineLabel: "Yours" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "mineLabel", label: "Mine label", maxLength: 20 },
  { type: "text", prop: "theirsLabel", label: "Theirs label", maxLength: 20 },
];

const fields = [
  { key: "title", label: "Title", mine: "Q3 launch plan", theirs: "Q3 launch plan (final)" },
  { key: "owner", label: "Owner", mine: "Priya Shah", theirs: "Priya Shah" },
  { key: "due", label: "Due date", mine: "Sep 30, 2026", theirs: "Oct 4, 2026" },
  { key: "status", label: "Status", mine: "In review", theirs: "In review" },
  { key: "summary", label: "Summary", mine: "Ship the new onboarding to 50% of EU traffic.", theirs: "Ship the new onboarding to all EU traffic after the pilot." },
];

function Preview({ props }: { props: DemoProps }) {
  const [saved, setSaved] = useState<Record<string, string> | null>(null);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <p className="m-0 text-sm text-pui-muted-foreground">You edited this doc offline. Priya saved changes in the meantime.</p>
      <ConflictResolver
        fields={fields}
        mineLabel={props.mineLabel || undefined}
        theirsLabel={props.theirsLabel || undefined}
        onResolve={(merged) => setSaved(merged)}
      />
      {saved ? (
        <pre className="m-0 overflow-x-auto rounded-pui-md border border-pui-border bg-pui-muted/50 p-3 text-xs text-pui-foreground">{JSON.stringify(saved, null, 2)}</pre>
      ) : null}
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80">
      <ConflictResolver fields={fields.slice(2, 3)} />
    </div>
  );
}

/** Settings sync: a single conflicting value. */
function SingleDemo() {
  return (
    <ConflictResolver
      theirsLabel="Laptop"
      mineLabel="This phone"
      submitLabel="Use these settings"
      fields={[
        { key: "theme", label: "Theme", mine: "Dark", theirs: "System" },
        { key: "lang", label: "Language", mine: "English", theirs: "English" },
      ]}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ConflictResolver\n  fields={[\n    { key: "title", label: "Title", mine: local.title, theirs: remote.title },\n    { key: "due", label: "Due date", mine: local.due, theirs: remote.due },\n  ]}${props.theirsLabel && props.theirsLabel !== "Theirs" ? `\n  theirsLabel="${props.theirsLabel}"` : ""}\n  onResolve={(merged) => save(merged)}\n/>`,
  propsTable: propDocs<ConflictResolverProps>()([
    { name: "fields", type: "ConflictField[]", description: "{ key, label, mine, theirs }; equal values are collapsed as matching." },
    { name: "onResolve", type: "(merged, choices) => void", description: "Fires on Save merged with the merged record and each choice." },
    { name: "mineLabel", type: "string", default: '"Yours"', description: "Label of your side." },
    { name: "theirsLabel", type: "string", default: '"Theirs"', description: "Label of the other side, e.g. a name or device." },
    { name: "submitLabel", type: "string", default: '"Save merged"', description: "Submit button text." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Move between conflicts, the keep-all buttons and Save merged" },
    { keys: "← / →", action: "Switch between yours and theirs inside a conflict" },
  ],
  a11y: [
    "Each conflict is a radiogroup named by its field, with two radio options.",
    "The resolved count is a polite live region.",
    "The unchosen side is struck through and dimmed, and the chosen side has a check, so color isn't the only cue.",
  ],
  reducedMotion: "Checks and the matching-fields list appear without animating.",
  examples: [{ title: "Device sync", description: "Custom side labels and submit text.", Demo: SingleDemo }],
};

export default item;
