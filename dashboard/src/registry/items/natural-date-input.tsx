import { NaturalDateInput, type NaturalDateInputProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  withTime: boolean;
  locale: string;
  suggestions: boolean;
};
const defaults: DemoProps = { withTime: true, locale: "en-US", suggestions: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "withTime", label: "Keep time of day" },
  { type: "select", prop: "locale", label: "Locale", options: ["en-US", "en-GB", "de-DE", "fr-FR"] },
  { type: "boolean", prop: "suggestions", label: "Suggestions" },
];

const NOW = new Date(2026, 10, 16, 10, 0);

function Preview({ props }: { props: DemoProps }) {
  const [due, setDue] = useState<string | null>("2026-11-20T15:00");
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-pui-lg border border-pui-border bg-pui-surface p-5 shadow-pui-sm">
      <p className="m-0 font-semibold text-pui-foreground">Ship the onboarding emails</p>
      <NaturalDateInput
        value={due}
        onValueChange={setDue}
        now={NOW}
        locale={props.locale}
        withTime={props.withTime}
        suggestions={props.suggestions ? undefined : []}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">
        Stored as <code className="font-mono text-pui-foreground">{due ?? "null"}</code>. Try “tomorrow 9am”, “next fri at 3”, “in 90 minutes” or “the 1st”.
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <NaturalDateInput defaultValue="2026-12-24" now={NOW} suggestions={[]} />
    </div>
  );
}

/** A date-only field for a deadline. */
function DeadlineDemo() {
  return <NaturalDateInput label="Renewal date" now={NOW} withTime={false} suggestions={["next month", "end of year", "in 3 months"]} />;
}

/** Reminders want a time of day. */
function ReminderDemo() {
  return <NaturalDateInput label="Remind me" now={NOW} placeholder="“tonight”, “in 2 hours”, “mon 9am”" suggestions={["in 1 hour", "tonight", "tomorrow 9am"]} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<NaturalDateInput\n  value={due}\n  onValueChange={setDue}${props.withTime ? "" : "\n  withTime={false}"}${props.locale === "en-US" ? "" : `\n  locale="${props.locale}"`}${props.suggestions ? "" : "\n  suggestions={[]}"}\n/>`,
  propsTable: propDocs<NaturalDateInputProps>()([
    { name: "value", type: "string | null", description: 'Controlled "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm".' },
    { name: "defaultValue", type: "string | null", default: "null", description: "Initial value when uncontrolled." },
    { name: "onValueChange", type: "(value: string | null) => void", description: "Called on Enter, blur, a suggestion or Clear." },
    { name: "now", type: "Date", description: "Reference time; pass it for deterministic rendering." },
    { name: "locale", type: "string", default: '"en-US"', description: "Formats the preview and the committed text." },
    { name: "withTime", type: "boolean", default: "true", description: "Keep a typed time of day." },
    { name: "suggestions", type: "string[]", default: '["tomorrow 9am", "next mon", ...]', description: "One-click phrases; [] hides them." },
    { name: "label", type: "string", default: '"Due date"', description: "Visible label." },
    { name: "placeholder", type: "string", description: "Field placeholder." },
    { name: "name", type: "string", description: "Adds a hidden input with the ISO value for forms." },
    { name: "disabled", type: "boolean", description: "Disables the field and suggestions." },
  ]),
  keyboard: [
    { keys: "Enter", action: "Commit the previewed date" },
    { keys: "Escape", action: "Put the last committed value back" },
  ],
  a11y: [
    "The field is labelled and described by a polite live preview, so the parsed date is read out as you type.",
    "Unreadable text sets aria-invalid with a hint.",
    "Clear and each suggestion are real buttons.",
  ],
  reducedMotion: "The preview line swaps in place instead of sliding.",
  examples: [
    { title: "Date only", description: "withTime={false} drops any typed time.", Demo: DeadlineDemo },
    { title: "Reminder", description: "Times and offsets like “in 2 hours”.", Demo: ReminderDemo },
  ],
};
export default item;
