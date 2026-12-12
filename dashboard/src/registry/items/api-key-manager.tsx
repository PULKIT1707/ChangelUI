import { ApiKeyManager, type ApiKey, type ApiKeyCreateInput, type ApiKeyManagerProps, type ApiKeyScope } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  staleAfterDays: number;
  latency: number;
  failCreate: boolean;
  title: string;
};

const defaults: DemoProps = { staleAfterDays: 90, latency: 700, failCreate: false, title: "API keys" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "staleAfterDays", label: "Idle after (days)", min: 7, max: 365, step: 1 },
  { type: "number", prop: "latency", label: "Latency (ms)", min: 100, max: 3000, step: 100 },
  { type: "boolean", prop: "failCreate", label: "Create fails" },
  { type: "text", prop: "title", label: "Title", maxLength: 30 },
];

const SCOPES: ApiKeyScope[] = [
  { id: "read", label: "read", description: "List and fetch every resource." },
  { id: "write", label: "write", description: "Create and update records." },
  { id: "deploy", label: "deploy", description: "Trigger builds and releases." },
  { id: "webhooks", label: "webhooks", description: "Manage webhook endpoints." },
];

const DAY = 86_400_000;
const PREFIX = "pk_live_";

function seed(now: number): ApiKey[] {
  return [
    { id: "key_1", name: "Production API", prefix: PREFIX, last4: "8c2d", scopes: ["read", "write", "webhooks"], createdAt: now - 142 * DAY, lastUsedAt: now - 4 * 60_000, createdBy: "Maya Chen" },
    { id: "key_2", name: "GitHub Actions deploys", prefix: PREFIX, last4: "e41b", scopes: ["deploy"], createdAt: now - 60 * DAY, lastUsedAt: now - 3 * 3_600_000, expiresAt: now + 6 * DAY, createdBy: "Leo Park" },
    { id: "key_3", name: "Old analytics export", prefix: PREFIX, last4: "07fa", scopes: ["read"], createdAt: now - 410 * DAY, lastUsedAt: now - 131 * DAY, createdBy: "Sam Ortiz" },
    { id: "key_4", name: "Partner sandbox", prefix: "pk_test_", last4: "b9d0", scopes: ["read", "write"], createdAt: now - 95 * DAY, lastUsedAt: null, expiresAt: now - 2 * DAY },
  ];
}

const ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Demo only: a random string standing in for a secret your server would return. */
function fakeSecret(prefix: string): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return prefix + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

function useFakeApi(latency: number, failCreate: boolean, initial: () => ApiKey[]) {
  const [keys, setKeys] = useState<ApiKey[]>(initial);
  const wait = () => new Promise((r) => window.setTimeout(r, latency));
  return {
    keys,
    onCreate: async (input: ApiKeyCreateInput) => {
      await wait();
      if (failCreate) throw new Error("Workspace key limit reached (10)");
      const secret = fakeSecret(PREFIX);
      const now = Date.now();
      const key: ApiKey = {
        id: `key_${now}`,
        name: input.name,
        prefix: PREFIX,
        last4: secret.slice(-4),
        scopes: input.scopes,
        createdAt: now,
        lastUsedAt: null,
        expiresAt: input.expiresInDays === null ? null : now + input.expiresInDays * DAY,
        createdBy: "You",
      };
      setKeys((list) => [key, ...list]);
      return { key, secret };
    },
    onRevoke: async (key: ApiKey) => {
      await wait();
      setKeys((list) => list.filter((k) => k.id !== key.id));
    },
  };
}

function Preview({ props }: { props: DemoProps }) {
  const api = useFakeApi(props.latency, props.failCreate, () => seed(Date.now()));
  return (
    <div className="w-full max-w-2xl">
      <ApiKeyManager
        title={props.title}
        keys={api.keys}
        scopes={SCOPES}
        onCreate={api.onCreate}
        onRevoke={api.onRevoke}
        staleAfterDays={props.staleAfterDays}
      />
    </div>
  );
}

function Mini() {
  const now = Date.UTC(2026, 9, 1);
  return (
    <div aria-hidden="true" className="pointer-events-none w-[26rem] origin-top scale-[0.72]">
      <ApiKeyManager keys={seed(now).slice(0, 3)} scopes={SCOPES} now={now} description={null} />
    </div>
  );
}

function EmptyDemo() {
  const api = useFakeApi(600, false, () => []);
  return (
    <ApiKeyManager
      title="Personal access tokens"
      description="Tokens act as you in scripts and the CLI."
      keys={api.keys}
      scopes={SCOPES.slice(0, 2)}
      expiryOptions={[7, 30, 90]}
      defaultExpiry={30}
      onCreate={api.onCreate}
      onRevoke={api.onRevoke}
    />
  );
}

function AuditDemo() {
  const [now] = useState(() => Date.now());
  return <ApiKeyManager title="Keys in this project" description="Read-only: ask an owner to create or revoke keys." keys={seed(now)} scopes={SCOPES} staleAfterDays={30} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ApiKeyManager${props.title !== "API keys" ? `\n  title="${props.title}"` : ""}\n  keys={keys}                        // { id, name, prefix, last4, scopes, createdAt, lastUsedAt, expiresAt }\n  scopes={[{ id: "read", label: "read", description: "List and fetch" }]}\n  onCreate={async ({ name, scopes, expiresInDays }) => {\n    const res = await api.post("/keys", { name, scopes, expiresInDays });\n    return { key: res.key, secret: res.secret }; // secret is shown once, never stored\n  }}\n  onRevoke={(key) => api.delete(\`/keys/\${key.id}\`)}${props.staleAfterDays !== 90 ? `\n  staleAfterDays={${props.staleAfterDays}}` : ""}\n/>`,
  propsTable: propDocs<ApiKeyManagerProps>()([
    { name: "keys", type: "ApiKey[]", required: true, description: "{ id, name, prefix, last4, scopes?, createdAt, lastUsedAt?, expiresAt?, createdBy? }. Only the prefix and last characters are shown." },
    { name: "scopes", type: "ApiKeyScope[]", description: "{ id, label, description? } to pick when creating and to label each key." },
    { name: "onCreate", type: "(input) => Promise<{ key, secret }>", description: "Creates a key; the secret is shown once and dropped on Done. Shows Create key." },
    { name: "onRevoke", type: "(key) => Promise<unknown>", description: "Revokes after the name is typed back. Shows Revoke per row." },
    { name: "staleAfterDays", type: "number", default: "90", description: "Days without use before a key is flagged idle." },
    { name: "expiringWithinDays", type: "number", default: "14", description: "Days before expiry when a key is flagged." },
    { name: "expiryOptions", type: "(number | null)[]", default: "[30, 90, 365, null]", description: "Expiry choices in days; null is Never." },
    { name: "defaultExpiry", type: "number | null", default: "90", description: "Preselected expiry." },
    { name: "now", type: "number", description: "Reference time; default the client clock after hydration." },
    { name: "title", type: "ReactNode", default: '"API keys"', description: "Heading." },
    { name: "description", type: "ReactNode", description: "Line under the heading; null hides it." },
    { name: "emptyText", type: "ReactNode", description: "Shown with no keys." },
    { name: "errorText", type: "(error, action) => string", description: "Message for a failed create or revoke." },
  ]),
  keyboard: [
    { keys: "Enter (create form)", action: "Create the key; Escape cancels" },
    { keys: "Hold Space / Enter (eye)", action: "Reveal the secret while held" },
    { keys: "Enter (confirm field)", action: "Revoke once the name matches; Escape cancels" },
  ],
  a11y: [
    "Masked tokens read as “pk_live_ ending in 8c2d”; the secret is never in the DOM until revealed.",
    "Idle, expiring and expired flags include the reason for screen readers, not just a color.",
    "Create, copy and revoke results are announced; errors use role=alert.",
    "Focus moves to the secret panel after creating, and back to Create key after Done or a revoke.",
  ],
  reducedMotion: "Rows, the form and the secret panel fade instead of sliding and scaling.",
  examples: [
    { title: "First key", description: "Empty state with short expiries for personal tokens.", Demo: EmptyDemo },
    { title: "Read-only audit", description: "No onCreate or onRevoke: a review list with a 30-day idle flag.", Demo: AuditDemo },
  ],
};

export default item;
