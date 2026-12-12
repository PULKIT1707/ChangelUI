import { SwipeActions, type SwipeAction, type SwipeActionsProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  fullSwipe: boolean;
  fullSwipeRatio: number;
  actionWidth: number;
  disabled: boolean;
};
const defaults: DemoProps = { fullSwipe: true, fullSwipeRatio: 0.55, actionWidth: 76, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "fullSwipe", label: "Full swipe runs first action" },
  { type: "number", prop: "fullSwipeRatio", label: "Full swipe at (share of width)", min: 0.35, max: 0.85, step: 0.05 },
  { type: "number", prop: "actionWidth", label: "Action width (px)", min: 56, max: 110, step: 2 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-5">
    <path d={d} />
  </svg>
);
const ARCHIVE: SwipeAction = { id: "archive", label: "Archive", tone: "primary", icon: <Glyph d="M3 7h18v13H3zM3 7l2-4h14l2 4M10 12h4" /> };
const DELETE: SwipeAction = { id: "delete", label: "Delete", tone: "danger", icon: <Glyph d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /> };
const SNOOZE: SwipeAction = { id: "snooze", label: "Snooze", tone: "warning", icon: <Glyph d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" /> };
const READ: SwipeAction = { id: "read", label: "Read", tone: "info", icon: <Glyph d="M4 12l5 5L20 6" /> };
type Mail = { id: string; from: string; subject: string; preview: string; time: string; unread?: boolean };
const INBOX: Mail[] = [
  { id: "1", from: "Lena Park", subject: "Q3 roadmap review", preview: "Dropped my notes on the pricing section, can we sync before Thursday?", time: "9:41", unread: true },
  { id: "2", from: "Billing", subject: "Invoice #4021 paid", preview: "Thanks! Your payment of $1,240.00 was received.", time: "8:12" },
  { id: "3", from: "Marco Diaz", subject: "Design crit moved", preview: "Moving tomorrow's crit to 3pm so the mobile folks can join.", time: "Tue", unread: true },
  { id: "4", from: "Deploy bot", subject: "web-app deployed to prod", preview: "Build 1842 passed all checks and is live in us-east.", time: "Mon" },
];
function MailRow({ mail }: { mail: Mail }) {
  return (
    <div className="flex gap-3 px-4 py-3">
      <span aria-hidden="true" className={mail.unread ? "mt-1.5 size-2 shrink-0 rounded-pui-full bg-pui-primary" : "mt-1.5 size-2 shrink-0"} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className={mail.unread ? "truncate text-sm font-semibold text-pui-foreground" : "truncate text-sm font-medium text-pui-foreground"}>{mail.from}</span>
          <span className="shrink-0 text-xs text-pui-muted-foreground">{mail.time}</span>
        </div>
        <div className="truncate text-sm text-pui-foreground">{mail.subject}</div>
        <div className="truncate text-xs text-pui-muted-foreground">{mail.preview}</div>
      </div>
    </div>
  );
}
function Inbox({ props }: { props: DemoProps }) {
  const [mails, setMails] = useState(INBOX);
  const [log, setLog] = useState("Swipe a row, or focus it and press the arrow keys.");
  const act = (mail: Mail, id: string) => {
    setLog(`${id[0]?.toUpperCase()}${id.slice(1)}: ${mail.subject}`);
    if (id === "archive" || id === "delete") setMails((prev) => prev.filter((m) => m.id !== mail.id));
    if (id === "read") setMails((prev) => prev.map((m) => (m.id === mail.id ? { ...m, unread: false } : m)));
  };
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
        {mails.map((mail) => (
          <SwipeActions
            key={mail.id}
            {...props}
            leading={[READ]}
            trailing={[ARCHIVE, DELETE]}
            onAction={(id) => act(mail, id)}
            className="border-b border-pui-border last:border-b-0"
          >
            <MailRow mail={mail} />
          </SwipeActions>
        ))}
        {mails.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-pui-muted-foreground">
            Inbox zero.{" "}
            <button type="button" className="cursor-pointer text-pui-primary-text underline" onClick={() => setMails(INBOX)}>
              Restore
            </button>
          </div>
        ) : null}
      </div>
      <p role="status" className="m-0 text-xs text-pui-muted-foreground">{log}</p>
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  return <Inbox props={props} />;
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56 overflow-hidden rounded-pui-lg border border-pui-border">
      <div className="flex">
        <div className="flex-1 truncate bg-pui-background px-3 py-2 text-xs text-pui-foreground">Q3 roadmap review</div>
        <div className="flex w-14 items-center justify-center bg-pui-primary text-[0.625rem] text-pui-primary-foreground">Archive</div>
        <div className="flex w-14 items-center justify-center bg-pui-danger text-[0.625rem] text-pui-danger-foreground">Delete</div>
      </div>
    </div>
  );
}
function TasksDemo() {
  const [tasks, setTasks] = useState(["Renew SSL certificate", "Reply to onboarding survey", "Book venue for offsite"]);
  return (
    <ul className="m-0 mx-auto flex w-full max-w-sm list-none flex-col gap-2 p-0">
      {tasks.map((t) => (
        <li key={t}>
          <SwipeActions
            trailing={[SNOOZE, { ...DELETE, label: "Done", tone: "success", icon: <Glyph d="M4 12l5 5L20 6" /> }]}
            onAction={() => setTasks((prev) => prev.filter((x) => x !== t))}
            className="rounded-pui-lg border border-pui-border"
          >
            <div className="px-4 py-3 text-sm text-pui-foreground">{t}</div>
          </SwipeActions>
        </li>
      ))}
      {tasks.length === 0 ? <li className="text-center text-sm text-pui-muted-foreground">All done for today.</li> : null}
    </ul>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<SwipeActions\n  leading={[{ id: "read", label: "Read", tone: "info" }]}\n  trailing={[\n    { id: "archive", label: "Archive", tone: "primary" },\n    { id: "delete", label: "Delete", tone: "danger" },\n  ]}\n  onAction={(id, side) => handle(id)}${props.fullSwipe ? "" : "\n  fullSwipe={false}"}${props.fullSwipeRatio !== 0.55 ? `\n  fullSwipeRatio={${props.fullSwipeRatio}}` : ""}${props.actionWidth !== 76 ? `\n  actionWidth={${props.actionWidth}}` : ""}\n>\n  <MailRow mail={mail} />\n</SwipeActions>`,
  propsTable: propDocs<SwipeActionsProps>()([
    { name: "children", type: "ReactNode", required: true, description: "The row content that slides." },
    { name: "leading", type: "SwipeAction[]", description: "{ id, label, icon?, tone? } revealed by swiping right or ArrowRight." },
    { name: "trailing", type: "SwipeAction[]", description: "Revealed by swiping left or ArrowLeft." },
    { name: "onAction", type: "(id, side) => void", description: "Runs on tap, key or full swipe." },
    { name: "fullSwipe", type: "boolean", default: "true", description: "A long swipe runs the first action of that side." },
    { name: "fullSwipeRatio", type: "number", default: "0.55", description: "Share of the row width that arms the full swipe." },
    { name: "actionWidth", type: "number", default: "76", description: "Width of each action in px." },
    { name: "closeOnAction", type: "boolean", default: "true", description: "Slide the row closed after an action." },
    { name: "disabled", type: "boolean", default: "false", description: "Turn swiping and the key shortcuts off." },
    { name: "hintLabel", type: "string", default: '"Arrow keys show row actions"', description: "Screen reader hint on the row." },
  ]),
  a11y: [
    "The row is focusable and described by a hint: ArrowLeft and ArrowRight reveal the trays and move focus to the first action, Escape closes and returns focus.",
    "Closed trays are aria-hidden with tabindex -1, so Tab never lands on an invisible button.",
    "Every action is a real button with a text label, so the gesture is never the only way in.",
  ],
  reducedMotion: "The row jumps open and closed without a spring, and a full swipe runs its action without the slide-out.",
  examples: [
    { title: "Task list", description: "Trailing Snooze and Done on bordered cards; finishing a task removes it.", Demo: TasksDemo },
  ],
};
export default item;
