import { Button, TermsAcceptance, type TermsAcceptanceProps, type TermsSection } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  requireScroll: boolean;
  showSummary: boolean;
  height: number;
};

const defaults: DemoProps = { requireScroll: true, showSummary: true, height: 220 };

const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "requireScroll", label: "Require reading to the end" },
  { type: "boolean", prop: "showSummary", label: "Plain-language summary" },
  { type: "number", prop: "height", label: "Box height (px)", min: 140, max: 360, step: 20 },
];

const p = (text: string) => <p className="m-0 mb-2 last:mb-0">{text}</p>;

const terms: TermsSection[] = [
  {
    id: "account",
    title: "Your account",
    content: (
      <>
        {p("You need an account to use Northwind Workspace. Keep your sign-in details private and tell us right away if you think someone else has used them.")}
        {p("You're responsible for activity in workspaces you own, including actions taken by people you invite.")}
      </>
    ),
  },
  {
    id: "billing",
    title: "Plans and billing",
    content: (
      <>
        {p("Paid plans renew automatically each month or year until you cancel. We'll email you at least 14 days before any price change.")}
        {p("If you cancel, you keep access until the end of the current billing period. We don't offer partial refunds for unused time, except where the law requires it.")}
      </>
    ),
  },
  {
    id: "content",
    title: "Your content",
    content: (
      <>
        {p("You own what you upload. You give us permission to store, process and display it only so we can run the service for you.")}
        {p("We don't use your files to train models, and we never sell your data.")}
      </>
    ),
  },
  {
    id: "acceptable",
    title: "Acceptable use",
    content: p("Don't use the service to send spam, break the law, attack other systems or get around usage limits. We may suspend accounts that put other customers at risk, and we'll tell you why."),
  },
  {
    id: "ending",
    title: "Ending the agreement",
    content: p("You can delete your account at any time from Settings. We keep backups for 30 days, then remove your content for good. You can export everything before you leave."),
  },
];

const summary = (
  <ul className="m-0 flex list-disc flex-col gap-1 pl-4">
    <li>You own your files. We never sell them or train on them.</li>
    <li>Plans renew until you cancel; price changes come with 14 days' notice.</li>
    <li>Delete your account any time; backups are gone after 30 days.</li>
  </ul>
);

function Preview({ props }: { props: DemoProps }) {
  const [accepted, setAccepted] = useState(false);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <TermsAcceptance
        key={`${props.requireScroll}`}
        sections={terms}
        summary={props.showSummary ? summary : undefined}
        requireScroll={props.requireScroll}
        height={props.height}
        accepted={accepted}
        onAcceptedChange={setAccepted}
      />
      <Button type="button" disabled={!accepted} className="self-end">
        Create account
      </Button>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80 scale-90">
      <TermsAcceptance sections={terms.slice(0, 2)} height={90} />
    </div>
  );
}

/** Short policies fit without scrolling, so the checkbox is ready right away. */
function ShortDemo() {
  return (
    <TermsAcceptance
      title="Beta program"
      label="Join the beta"
      sections={[
        { id: "a", title: "Early features", content: "Beta features may change or disappear without notice." },
        { id: "b", title: "Feedback", content: "We may contact you about your experience. You can opt out at any time." },
      ]}
      height={160}
    />
  );
}

/** A data-processing addendum inside a settings card, with a summary for non-lawyers. */
function DpaDemo() {
  const [reached, setReached] = useState(false);
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <TermsAcceptance
        title="Data processing addendum"
        label="Sign the DPA for Acme Inc."
        sections={terms.slice(2).concat(terms.slice(0, 2))}
        summary="We process customer data only on your instructions, keep it in the EU region you chose and notify you within 72 hours of a breach."
        height={180}
        onReachEnd={() => setReached(true)}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">{reached ? "Reader reached the end; logged for the audit trail." : "Not read to the end yet."}</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<TermsAcceptance\n  sections={sections}${props.showSummary ? "\n  summary={summary}" : ""}${props.requireScroll ? "" : "\n  requireScroll={false}"}\n  height={${props.height}}\n  accepted={accepted}\n  onAcceptedChange={setAccepted}\n/>\n<Button disabled={!accepted}>Create account</Button>`,
  propsTable: propDocs<TermsAcceptanceProps>()([
    { name: "sections", type: "{ id; title; content }[]", description: "The agreement, split into titled sections." },
    { name: "title", type: "ReactNode", default: '"Terms of Service"', description: "Heading and the scroll region's name." },
    { name: "summary", type: "ReactNode", description: "Plain-language summary in a collapsible panel." },
    { name: "label", type: "ReactNode", default: '"I have read and agree to the terms"', description: "Checkbox label." },
    { name: "accepted", type: "boolean", description: "Controlled checkbox state." },
    { name: "defaultAccepted", type: "boolean", default: "false", description: "Initial state when uncontrolled." },
    { name: "onAcceptedChange", type: "(accepted: boolean) => void", description: "Called when the checkbox changes." },
    { name: "requireScroll", type: "boolean", default: "true", description: "Lock the checkbox until the end is reached." },
    { name: "onReachEnd", type: "() => void", description: "Called once when the reader first reaches the end." },
    { name: "height", type: "number", default: "240", description: "Height of the scroll box in px." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Move to the summary toggle, the agreement, Jump to end and the checkbox" },
    { keys: "Arrow keys / Page Up / Page Down", action: "Scroll the focused agreement" },
    { keys: "Space", action: "Toggle the checkbox once it is unlocked" },
  ],
  a11y: [
    "While the agreement scrolls it is a focusable region named by the title, so keyboard users can scroll it.",
    "While locked, the checkbox is disabled and described by \"Read to the end to accept.\"; a status message announces when it unlocks.",
    "Each section has its own heading, so screen reader users can jump between sections.",
  ],
  reducedMotion: "Jump to end scrolls instantly, the progress bar and summary panel change without animating.",
  examples: [
    { title: "Short policy", description: "Content that fits unlocks immediately.", Demo: ShortDemo },
    { title: "Audit trail", description: "onReachEnd records that the reader saw the whole document.", Demo: DpaDemo },
  ],
};

export default item;
