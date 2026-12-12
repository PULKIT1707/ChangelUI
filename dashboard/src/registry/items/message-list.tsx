import { type Message, MessageList, type MessageListProps } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { label: string; previews: boolean };
const defaults: DemoProps = { label: "Inbox", previews: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "label", label: "Label", maxLength: 30 },
  { type: "boolean", prop: "previews", label: "Previews" },
];

const seed: Message[] = [
  { id: "1", from: "Mara Ortiz", subject: "Q2 roadmap draft", preview: "Left comments on the pricing section", time: "9:41", unread: true, label: "Product" },
  { id: "2", from: "Stripe", subject: "Your payout is on the way", preview: "$4,280.50 will arrive Thursday", time: "8:12", unread: true, label: "Billing" },
  { id: "3", from: "Jon Bell", subject: "Re: hiring loop", preview: "Friday 2pm works for the panel", time: "Yesterday", starred: true },
  { id: "4", from: "Priya Nair", subject: "Incident follow-up", preview: "Timeline and action items attached", time: "Mon", unread: true },
  { id: "5", from: "Design Weekly", subject: "Five patterns for empty states", preview: "This week: onboarding that teaches", time: "Sun" },
  { id: "6", from: "Leo Park", subject: "Lunch?", preview: "New ramen place opened downstairs", time: "Sat" },
];

function useInbox(initial: Message[]) {
  const [messages, setMessages] = React.useState(initial);
  const [log, setLog] = React.useState("j/k to move, x to select, e to archive, s to star");
  return {
    messages,
    log,
    props: {
      messages,
      onArchive: (ids: string[]) => {
        setMessages((list) => list.filter((m) => !ids.includes(m.id)));
        setLog(`Archived ${ids.length} conversation${ids.length === 1 ? "" : "s"}`);
      },
      onToggleStar: (id: string, starred: boolean) => setMessages((list) => list.map((m) => (m.id === id ? { ...m, starred } : m))),
      onMarkRead: (ids: string[], read: boolean) => setMessages((list) => list.map((m) => (ids.includes(m.id) ? { ...m, unread: !read } : m))),
      onOpen: (message: Message) => {
        setMessages((list) => list.map((m) => (m.id === message.id ? { ...m, unread: false } : m)));
        setLog(`Opened “${message.subject}”`);
      },
    },
    reset: () => setMessages(initial),
  };
}

function Preview({ props }: { props: DemoProps }) {
  const inbox = useInbox(seed);
  const shown = props.previews ? inbox.props.messages : inbox.props.messages.map((m) => ({ ...m, preview: undefined }));
  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <MessageList {...inbox.props} messages={shown} label={props.label} />
      <div className="flex items-center justify-between gap-2 text-sm text-pui-muted-foreground">
        <span aria-live="polite">{inbox.log}</span>
        <button type="button" onClick={inbox.reset} className="cursor-pointer rounded-pui-md px-2 py-1 text-xs hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-pui-ring">
          Reset
        </button>
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <MessageList messages={seed.slice(0, 3).map((m) => ({ ...m, preview: undefined }))} />
    </div>
  );
}

/** Support queue: labels for priority and an empty state once everything is triaged. */
function SupportDemo() {
  const inbox = useInbox([
    { id: "s1", from: "Acme Corp", subject: "Can't export invoices", time: "2m", unread: true, label: "P1" },
    { id: "s2", from: "Globex", subject: "SSO setup question", time: "18m", unread: true, label: "P3" },
    { id: "s3", from: "Initech", subject: "Feature request: dark PDFs", time: "1h", label: "P4" },
  ]);
  return (
    <div className="flex w-full flex-col gap-2">
      <MessageList {...inbox.props} label="Support queue" empty="Queue clear. Nice work." />
      {inbox.messages.length === 0 ? (
        <button type="button" onClick={inbox.reset} className="cursor-pointer self-start rounded-pui-md px-2 py-1 text-xs text-pui-muted-foreground hover:bg-pui-muted">
          Restore tickets
        </button>
      ) : null}
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<MessageList\n  messages={messages}${props.label !== "Messages" ? `\n  label="${props.label}"` : ""}\n  onOpen={(m) => openThread(m.id)}\n  onArchive={(ids) => archive(ids)}\n  onToggleStar={(id, starred) => star(id, starred)}\n  onMarkRead={(ids, read) => markRead(ids, read)}\n/>`,
  propsTable: propDocs<MessageListProps>()([
    { name: "messages", type: "Message[]", required: true, description: "{ id, from, subject, preview?, time, unread?, starred?, label? }." },
    { name: "onOpen", type: "(message: Message) => void", description: "Enter, o or a click on a row." },
    { name: "onArchive", type: "(ids: string[]) => void", description: "e, the row action or the bulk button; remove the ids to animate them out." },
    { name: "onToggleStar", type: "(id: string, starred: boolean) => void", description: "s or the star button." },
    { name: "onMarkRead", type: "(ids: string[], read: boolean) => void", description: "Shift+U or the bulk button." },
    { name: "label", type: "string", default: '"Messages"', description: "Heading and accessible name." },
    { name: "empty", type: "ReactNode", description: "Shown when there are no messages." },
  ]),
  keyboard: [
    { keys: "j / k or ArrowDown / ArrowUp", action: "Next or previous conversation" },
    { keys: "x", action: "Select or clear the conversation" },
    { keys: "e", action: "Archive the selection or the current row" },
    { keys: "s", action: "Star or unstar" },
    { keys: "Shift+U", action: "Toggle read" },
    { keys: "Enter / o", action: "Open" },
    { keys: "Escape", action: "Clear the selection" },
  ],
  a11y: [
    "One tab stop: the current row's main button, whose name reads unread state, sender, subject and time.",
    "Row checkboxes and actions are labelled per sender; Shift+click a checkbox selects a range.",
    "The selection count is a polite live region; archiving moves focus to the next row.",
  ],
  reducedMotion: "Rows disappear and the header swaps instantly; no slide-out or star pop.",
  examples: [{ title: "Support queue", description: "Priority labels and an empty state when triage is done.", Demo: SupportDemo }],
};

export default item;
