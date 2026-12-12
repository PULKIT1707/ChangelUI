import { TypeToConfirm, type TypeToConfirmProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  resourceName: string;
  confirmLabel: string;
  caseSensitive: boolean;
  failFirst: boolean;
};

const defaults: DemoProps = { resourceName: "acme/web-prod", confirmLabel: "Delete repository", caseSensitive: true, failFirst: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "resourceName", label: "Resource name", maxLength: 40 },
  { type: "text", prop: "confirmLabel", label: "Confirm label", maxLength: 30 },
  { type: "boolean", prop: "caseSensitive", label: "Case-sensitive" },
  { type: "boolean", prop: "failFirst", label: "First attempt fails" },
];

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function Preview({ props }: { props: DemoProps }) {
  const [done, setDone] = useState(false);
  const [tries, setTries] = useState(0);
  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 text-sm text-pui-muted-foreground">
        <p className="m-0">
          <span className="font-mono text-pui-foreground">{props.resourceName}</span> was deleted.
        </p>
        <button type="button" onClick={() => setDone(false)} className="rounded-pui-md border border-pui-border px-2.5 py-1 text-xs text-pui-foreground hover:bg-pui-muted">
          Reset demo
        </button>
      </div>
    );
  }
  return (
    <TypeToConfirm
      key={`${props.resourceName}-${props.caseSensitive}`}
      resourceName={props.resourceName}
      confirmLabel={props.confirmLabel}
      caseSensitive={props.caseSensitive}
      consequences={["Deletes 1,284 commits, 37 branches and all releases.", "Removes 12 webhooks and 4 deploy keys.", "Breaks links in 3 open pull requests on other repositories."]}
      onCancel={() => undefined}
      onConfirm={async () => {
        await wait(900);
        if (props.failFirst && tries === 0) {
          setTries(1);
          throw new Error("Couldn't delete: the repository has an active deployment. Try again.");
        }
        setDone(true);
      }}
    />
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80 scale-90">
      <TypeToConfirm resourceName="web-prod" />
    </div>
  );
}

/** Rotating a production key: a custom title and action, not only deletes. */
function RotateDemo() {
  return (
    <TypeToConfirm
      resourceName="ROTATE"
      caseSensitive={false}
      title="Rotate the production signing key"
      confirmLabel="Rotate key"
      pendingLabel="Rotating…"
      consequences={["Every signed-in user is signed out.", "Mobile apps older than 4.2 stop working until updated."]}
      onConfirm={() => wait(800)}
    />
  );
}

/** Disabled while a backup is still running. */
function DisabledDemo() {
  return <TypeToConfirm resourceName="analytics-warehouse" disabled consequences={["A backup is in progress. You can delete this database when it finishes."]} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<TypeToConfirm\n  resourceName="${props.resourceName}"\n  confirmLabel="${props.confirmLabel}"${props.caseSensitive ? "" : "\n  caseSensitive={false}"}\n  consequences={[\n    "Deletes 1,284 commits, 37 branches and all releases.",\n    "Removes 12 webhooks and 4 deploy keys.",\n  ]}\n  onCancel={close}\n  onConfirm={() => api.deleteRepo(repo.id)}\n/>`,
  propsTable: propDocs<TypeToConfirmProps>()([
    { name: "resourceName", type: "string", description: "The exact text to type." },
    { name: "title", type: "ReactNode", default: "Delete <resourceName>", description: "Heading." },
    { name: "consequences", type: "ReactNode[]", description: "What happens, one item each." },
    { name: "confirmLabel", type: "string", default: '"Delete"', description: "Danger button copy." },
    { name: "pendingLabel", type: "string", default: '"Deleting…"', description: "Shown while onConfirm is pending." },
    { name: "onConfirm", type: "() => void | Promise<void>", description: "Runs on an exact match; a rejection shows its message." },
    { name: "onCancel", type: "() => void", description: "Shows a Cancel button." },
    { name: "caseSensitive", type: "boolean", default: "true", description: "Whether letter case must match." },
    { name: "disabled", type: "boolean", default: "false", description: "Blocks the action, e.g. while a backup runs." },
  ]),
  keyboard: [
    { keys: "Enter", action: "Confirm when the name matches; otherwise explain what is missing" },
    { keys: "Tab", action: "Move between the field, Cancel and the danger button" },
  ],
  a11y: [
    "The form is named by its heading; the field's label contains the exact text to type.",
    "The danger button stays focusable with aria-disabled until the name matches, so screen reader users can find it and hear why it is unavailable.",
    "Match state, hints and errors are announced from a role=status line; the per-character strip is decorative.",
  ],
  reducedMotion: "An early submit shows the hint without shaking the field.",
  examples: [
    { title: "Rotate a key", description: "Not just deletes: any irreversible action, with a case-insensitive word.", Demo: RotateDemo },
    { title: "Blocked", description: "Disabled with the reason in the consequences.", Demo: DisabledDemo },
  ],
};

export default item;
