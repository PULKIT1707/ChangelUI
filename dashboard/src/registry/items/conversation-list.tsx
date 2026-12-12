import { ConversationList, type Conversation, type ConversationListProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { searchable: boolean; loading: boolean; empty: boolean };
const defaults: DemoProps = { searchable: true, loading: false, empty: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "searchable", label: "Search field" },
  { type: "boolean", prop: "loading", label: "Loading" },
  { type: "boolean", prop: "empty", label: "Empty" },
];

const CHATS: Conversation[] = [
  { id: "design", name: "Design crit", preview: "Mira: pushed the new onboarding frames", time: "9:41", unread: 4, pinned: true },
  { id: "ada", name: "Ada Lee", preview: "Perfect, see you at 6!", time: "9:12", pinned: true, online: true, receipt: "read" },
  { id: "sam", name: "Sam Ortiz", preview: "Can you review my PR?", time: "8:55", typing: true, online: true },
  { id: "noor", name: "Noor Haddad", preview: "The invoice is attached", time: "Yesterday", unread: 1 },
  { id: "ops", name: "Ops alerts", preview: "Disk usage back under 70%", time: "Yesterday", unread: 128, muted: true },
  { id: "jun", name: "Jun Park", preview: "Thanks for the intro 🙏", time: "Tue", receipt: "sent" },
  { id: "family", name: "Family", preview: "Dad: photos from the weekend", time: "Mon", muted: true },
];

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<string | null>("ada");
  const active = CHATS.find((c) => c.id === value);
  return (
    <div className="flex h-[460px] w-full max-w-2xl overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
      <ConversationList
        className="w-[300px] shrink-0 border-r border-pui-border p-2"
        conversations={props.empty ? [] : CHATS}
        value={value}
        onValueChange={setValue}
        searchable={props.searchable}
        loading={props.loading}
        emptyState={
          <span className="flex flex-col gap-1">
            <span className="font-medium text-pui-foreground">No messages yet</span>
            <span>Start a conversation from a teammate's profile.</span>
          </span>
        }
      />
      <div className="hidden min-w-0 flex-1 flex-col items-center justify-center gap-1 p-6 text-center sm:flex">
        <p className="m-0 text-sm font-semibold text-pui-foreground">{active?.name ?? "Pick a conversation"}</p>
        <p className="m-0 text-sm text-pui-muted-foreground">{active?.preview ?? "Use ↑ ↓ to move through the list."}</p>
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-60">
      <ConversationList searchable={false} conversations={CHATS.slice(1, 4)} defaultValue="ada" />
    </div>
  );
}

function Compact() {
  return (
    <div className="h-80 w-full max-w-xs overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface p-2">
      <ConversationList
        className="h-full"
        searchable={false}
        label="Support queue"
        conversations={[
          { id: "1", name: "Order #4821", preview: "Where is my package?", time: "2m", unread: 1 },
          { id: "2", name: "Order #4790", preview: "Refund processed, thanks", time: "14m", receipt: "read" },
          { id: "3", name: "Billing question", preview: "Customer is typing", time: "now", typing: true },
          { id: "4", name: "Order #4655", preview: "Size exchange approved", time: "1h" },
        ]}
      />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ConversationList\n  conversations={threads}\n  value={openId}\n  onValueChange={setOpenId}${p.searchable ? "" : "\n  searchable={false}"}${p.loading ? "\n  loading" : ""}\n  emptyState={<NoMessages />}\n/>`,
  propsTable: propDocs<ConversationListProps>()([
    { name: "conversations", type: "Conversation[]", required: true, description: "id, name, avatar, preview, time, unread, pinned, muted, online, typing, receipt." },
    { name: "value", type: "string | null", description: "Open conversation (controlled)." },
    { name: "defaultValue", type: "string | null", default: "null", description: "Initial open conversation." },
    { name: "onValueChange", type: "(id: string) => void", description: "Called when a row is chosen." },
    { name: "searchable", type: "boolean", default: "true", description: "Filter field above the list." },
    { name: "searchPlaceholder", type: "string", default: '"Search messages"', description: "Filter placeholder and label." },
    { name: "loading", type: "boolean", default: "false", description: "Skeleton rows." },
    { name: "emptyState", type: "ReactNode", description: "Shown with no conversations." },
    { name: "label", type: "string", default: '"Conversations"', description: "Accessible name of the listbox." },
  ]),
  keyboard: [
    { keys: "↑ / ↓", action: "Move between conversations" },
    { keys: "Home / End", action: "First or last conversation" },
    { keys: "Enter / Space", action: "Open the focused conversation" },
  ],
  a11y: [
    "A listbox with Pinned and All groups; each option's name includes unread, muted and typing state.",
    "One tab stop: the open conversation, or the first one.",
    "Filtering to nothing shows a status message with the query.",
  ],
  reducedMotion: "The typing dots stay still.",
  examples: [{ title: "Support queue", description: "No search, receipts and a live typing row.", Demo: Compact }],
};
export default item;
