import { NpsSurvey, type NpsResponse, type NpsSurveyProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { question: string; dismissible: boolean };
const defaults: DemoProps = { question: "How likely are you to recommend Acme to a friend or colleague?", dismissible: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "question", label: "Question", maxLength: 120 },
  { type: "boolean", prop: "dismissible", label: "Dismissible" },
];
function Preview({ props }: { props: DemoProps }) {
  const [last, setLast] = useState<NpsResponse | null>(null);
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full max-w-lg flex-col items-stretch gap-3">
      <NpsSurvey key={round} question={props.question} onDismiss={props.dismissible ? () => setRound((r) => r + 1) : undefined} onSubmit={setLast} />
      <p className="text-center text-xs text-pui-muted-foreground">
        {last ? `Last response: ${last.score} (${last.band})${last.comment ? `, "${last.comment}"` : ""}` : "Pick a score to see the follow-up."}
        {last ? (
          <button type="button" onClick={() => setRound((r) => r + 1)} className="ml-2 underline">
            Reset
          </button>
        ) : null}
      </p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-96 scale-[0.75]">
      <NpsSurvey defaultScore={9} />
    </div>
  );
}
/** Corner prompt after checkout, with custom follow-ups. */
function ToastDemo() {
  return (
    <div className="relative h-80 w-full max-w-2xl overflow-hidden rounded-pui-xl border border-pui-border bg-pui-muted">
      <NpsSurvey
        className="absolute bottom-4 right-4 max-w-sm shadow-pui-md"
        question="How was checking out today?"
        lowLabel="Painful"
        highLabel="Effortless"
        defaultScore={4}
        followUp={{ detractor: "Which step slowed you down?", passive: "What one thing would you change?", promoter: "Anything we should keep exactly as is?" }}
        onDismiss={() => undefined}
      />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<NpsSurvey\n  question="${props.question}"${props.dismissible ? "\n  onDismiss={() => setShowSurvey(false)}" : ""}\n  onSubmit={({ score, band, comment }) => track(score, band, comment)}\n/>`,
  propsTable: propDocs<NpsSurveyProps>()([
    { name: "question", type: "string", default: "\"How likely are you to recommend us…\"", description: "The prompt above the scale." },
    { name: "lowLabel", type: "string", default: "\"Not likely\"", description: "Caption under 0, also part of its name." },
    { name: "highLabel", type: "string", default: "\"Very likely\"", description: "Caption under 10." },
    { name: "followUp", type: "Partial<Record<\"detractor\" | \"passive\" | \"promoter\", string>>", description: "Follow-up question per band (0-6, 7-8, 9-10)." },
    { name: "defaultScore", type: "number", description: "Pre-selected score, e.g. from an email link." },
    { name: "onSubmit", type: "(response: { score, band, comment }) => void", description: "Fires on Send feedback; comment is trimmed." },
    { name: "onDismiss", type: "() => void", description: "Shows a close button." },
    { name: "thanksTitle", type: "string", default: "\"Thanks for the feedback\"", description: "Heading of the done state." },
    { name: "thanksDescription", type: "string", description: "Line under it." },
  ]),
  keyboard: [
    { keys: "← / →", action: "Move the score" },
    { keys: "0-9 / Home / End", action: "Jump to a score" },
    { keys: "Tab", action: "Move to the follow-up and Send" },
  ],
  a11y: [
    "The scale is a radiogroup named by the question, with one tab stop and roving arrows.",
    "0 and 10 include their captions in their names.",
    "The thank-you state is a status region.",
  ],
  reducedMotion: "The follow-up appears without the height slide and the score without the pop.",
  examples: [{ title: "Corner prompt", description: "Pinned to a corner with custom captions and follow-ups.", Demo: ToastDemo }],
};
export default item;
