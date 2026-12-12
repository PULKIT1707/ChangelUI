import { LinkPreview, type LinkMeta, type LinkPreviewProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { side: NonNullable<LinkPreviewProps["side"]>; hideImage: boolean; openDelayMs: number };
const defaults: DemoProps = { side: "bottom", hideImage: false, openDelayMs: 400 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "side", label: "Side", options: ["bottom", "top", "right", "left"] },
  { type: "boolean", prop: "hideImage", label: "Hide image" },
  { type: "number", prop: "openDelayMs", label: "Open delay (ms)", min: 0, max: 1200, step: 100 },
];

// Self-contained cover art so the demo never depends on the network.
const cover = (a: string, b: string, label: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 382 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="382" height="200" fill="url(#g)"/><circle cx="320" cy="40" r="70" fill="#fff" fill-opacity=".12"/><text x="24" y="168" font-family="system-ui,sans-serif" font-size="28" font-weight="700" fill="#fff">${label}</text></svg>`,
  )}`;

const PAGES: Record<string, LinkMeta> = {
  "https://example.com/blog/design-tokens": {
    siteName: "Example Blog",
    title: "Design tokens that survive a rebrand",
    description: "How we moved 40 products to semantic tokens without a single visual regression, and what we would do differently.",
    image: cover("#6366f1", "#ec4899", "Design tokens"),
  },
  "https://docs.example.dev/api/webhooks": {
    siteName: "Example Docs",
    title: "Webhooks: retries, signatures and ordering",
    description: "Verify signatures, handle at-least-once delivery and replay events from the dashboard.",
    image: cover("#0ea5e9", "#22c55e", "Webhooks"),
  },
  "https://status.example.io": {
    siteName: "Example Status",
    title: "All systems operational",
    description: "Uptime over the last 90 days: 99.98%.",
  },
};

const fakeFetch = (href: string) =>
  new Promise<LinkMeta>((resolve, reject) => {
    window.setTimeout(() => {
      const meta = PAGES[href];
      if (meta) resolve(meta);
      else reject(new Error("Not found"));
    }, 900);
  });

function Preview({ props }: { props: DemoProps }) {
  return (
    <p className="m-0 max-w-md text-sm leading-relaxed text-pui-foreground">
      Before the migration, read{" "}
      <LinkPreview
        href="https://example.com/blog/design-tokens"
        meta={PAGES["https://example.com/blog/design-tokens"]}
        side={props.side}
        hideImage={props.hideImage}
        openDelayMs={props.openDelayMs}
      >
        our write-up on tokens
      </LinkPreview>{" "}
      and the{" "}
      <LinkPreview href="https://status.example.io" meta={PAGES["https://status.example.io"]} side={props.side} openDelayMs={props.openDelayMs}>
        status page
      </LinkPreview>
      . Hover or Tab to a link.
    </p>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56 rounded-pui-lg border border-pui-border bg-pui-surface p-2 shadow-pui-md">
      <img src={PAGES["https://example.com/blog/design-tokens"]?.image} alt="" className="aspect-[1.91/1] w-full rounded-pui-md object-cover" />
      <div className="mt-2 text-xs font-semibold text-pui-surface-foreground">Design tokens that survive a rebrand</div>
    </div>
  );
}

/** Async: metadata comes from an unfurl endpoint, with a skeleton, a cache and a failure. */
function ChatDemo() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2 text-sm">
      <p className="m-0 w-fit max-w-full rounded-pui-xl rounded-bl-pui-sm border border-pui-border bg-pui-surface px-3 py-2 text-pui-surface-foreground">
        Retry rules are here:{" "}
        <LinkPreview href="https://docs.example.dev/api/webhooks" fetchMeta={fakeFetch}>
          docs.example.dev/api/webhooks
        </LinkPreview>
      </p>
      <p className="m-0 w-fit max-w-full self-end rounded-pui-xl rounded-br-pui-sm bg-pui-primary px-3 py-2 text-pui-primary-foreground">
        Thanks. This one 404s though:{" "}
        <LinkPreview href="https://example.com/old-page" fetchMeta={fakeFetch} className="text-pui-primary-foreground decoration-pui-primary-foreground/50">
          example.com/old-page
        </LinkPreview>
      </p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<LinkPreview\n  href={url}\n  fetchMeta={(href) => fetch(\`/api/unfurl?url=\${encodeURIComponent(href)}\`).then((r) => r.json())}${p.side !== "bottom" ? `\n  side="${p.side}"` : ""}${p.hideImage ? "\n  hideImage" : ""}${p.openDelayMs !== 400 ? `\n  openDelayMs={${p.openDelayMs}}` : ""}\n>\n  {label}\n</LinkPreview>`,
  propsTable: propDocs<LinkPreviewProps>()([
    { name: "href", type: "string", required: true, description: "The link target." },
    { name: "meta", type: "LinkMeta", description: "{ title, description, image, favicon, siteName } when you already have it." },
    { name: "fetchMeta", type: "(href) => Promise<LinkMeta>", description: "Called on first open; results are cached per URL and failures retry next time." },
    { name: "openDelayMs", type: "number", default: "400", description: "Hover or focus delay before opening." },
    { name: "side", type: '"bottom" | "top" | "left" | "right"', default: '"bottom"', description: "Preferred side; flips to fit." },
    { name: "hideImage", type: "boolean", default: "false", description: "Text-only card." },
    { name: "cardClassName", type: "string", description: "Classes for the card." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Focus the link; the card opens after the delay" },
    { keys: "Esc", action: "Close the card" },
  ],
  a11y: [
    "The trigger is a normal link; the card is supplementary and is not announced, so screen readers just follow the link.",
    "Keyboard focus opens the card like hover does, and the card's own Open link is reachable with Tab.",
    "Touch taps follow the link instead of flashing a card.",
  ],
  reducedMotion: "The card fades in without scaling or sliding.",
  examples: [{ title: "Async unfurl in chat", description: "The first link loads with a skeleton, then comes from cache; the second fails quietly.", Demo: ChatDemo }],
};
export default item;
