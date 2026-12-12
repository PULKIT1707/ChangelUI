import { SocialSignIn, type SocialProvider, type SocialSignInProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { layout: NonNullable<SocialSignInProps["layout"]>; lastUsed: string; failNext: boolean; disabled: boolean };
const defaults: DemoProps = { layout: "stack", lastUsed: "github", failNext: false, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "layout", label: "Layout", options: ["stack", "grid", "icons"] },
  { type: "select", prop: "lastUsed", label: "Last used", options: ["none", "google", "github", "microsoft", "passkey"] },
  { type: "boolean", prop: "failNext", label: "Simulate failure" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

// Neutral monograms: bring your own brand marks in a real app.
function Mono({ letter, className }: { letter: string; className: string }) {
  return (
    <svg viewBox="0 0 20 20">
      <rect width="20" height="20" rx="6" className={className} />
      <text x="10" y="14" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor" className="fill-pui-background">
        {letter}
      </text>
    </svg>
  );
}
function Key() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9M17 6l3 3M14 9l2 2" />
    </svg>
  );
}
const PROVIDERS: SocialProvider[] = [
  { id: "google", label: "Google", icon: <Mono letter="G" className="fill-pui-info" /> },
  { id: "github", label: "GitHub", icon: <Mono letter="H" className="fill-pui-foreground" /> },
  { id: "microsoft", label: "Microsoft", icon: <Mono letter="M" className="fill-pui-success" /> },
  { id: "passkey", label: "a passkey", icon: <Key /> },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Preview({ props }: { props: DemoProps }) {
  const [signedIn, setSignedIn] = useState<string | null>(null);
  const select = async (id: string) => {
    await wait(1200);
    if (props.failNext) throw new Error("popup closed");
    setSignedIn(id);
  };
  return (
    <div className="w-full max-w-sm rounded-pui-xl border border-pui-border bg-pui-surface p-6">
      <h3 className="m-0 text-lg font-semibold text-pui-foreground">Sign in to Orbit</h3>
      <p className="m-0 mb-5 mt-1 text-sm text-pui-muted-foreground">Welcome back. Pick how you signed up.</p>
      <SocialSignIn
        providers={PROVIDERS}
        layout={props.layout}
        lastUsed={props.lastUsed === "none" ? undefined : props.lastUsed}
        disabled={props.disabled}
        onSelect={select}
      />
      {signedIn ? <p className="m-0 mt-3 text-sm text-pui-success-text">Signed in with {PROVIDERS.find((p) => p.id === signedIn)?.label}.</p> : null}
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56">
      <SocialSignIn providers={PROVIDERS.slice(0, 2)} lastUsed="github" />
    </div>
  );
}

function Grid() {
  return (
    <div className="w-full max-w-sm">
      <SocialSignIn layout="grid" verb="" providers={PROVIDERS.slice(0, 2)} onSelect={() => wait(1500)} />
      <div className="my-4 flex items-center gap-3 text-xs text-pui-muted-foreground">
        <span className="h-px flex-1 bg-pui-border" />
        or
        <span className="h-px flex-1 bg-pui-border" />
      </div>
      <input
        type="email"
        aria-label="Email"
        placeholder="you@example.com"
        className="box-border h-10 w-full rounded-pui-md border border-pui-input bg-transparent px-3 text-sm text-pui-foreground"
      />
    </div>
  );
}

function Icons() {
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="m-0 text-sm text-pui-muted-foreground">Or continue with</p>
      <SocialSignIn layout="icons" providers={PROVIDERS} lastUsed="google" onSelect={() => wait(1500)} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<SocialSignIn\n  providers={[\n    { id: "google", label: "Google", icon: <GoogleMark /> },\n    { id: "github", label: "GitHub", icon: <GitHubMark /> },\n  ]}${p.layout !== "stack" ? `\n  layout="${p.layout}"` : ""}${p.lastUsed !== "none" ? `\n  lastUsed="${p.lastUsed}"` : ""}\n  onSelect={(id) => signIn(id)}\n/>`,
  propsTable: propDocs<SocialSignInProps>()([
    { name: "providers", type: "SocialProvider[]", required: true, description: "id, label and icon for each provider." },
    { name: "onSelect", type: "(id: string) => void | Promise<unknown>", description: "Return a promise for the pending state; a rejection shows an error." },
    { name: "lastUsed", type: "string", description: "Provider moved to the top with a Last used badge." },
    { name: "layout", type: '"stack" | "grid" | "icons"', default: '"stack"', description: "Full-width rows, two columns or icon-only." },
    { name: "verb", type: "string", default: '"Continue with"', description: "Text before the provider name." },
    { name: "error", type: "ReactNode", description: "Error message that overrides the built-in one." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables every button." },
  ]),
  keyboard: [{ keys: "Tab / Enter", action: "Move between providers and choose one" }],
  a11y: [
    "Icon-only buttons get the full name (and last used) as their accessible label.",
    "Errors use role=alert; the group is aria-busy while a provider is connecting.",
    "Other providers are disabled while one is in flight, so a double tap can't start two sign-ins.",
  ],
  reducedMotion: "The last-used reorder and the error appear without movement, and the spinner stops.",
  examples: [
    { title: "Two columns with email", description: "Grid layout above an email field.", Demo: Grid },
    { title: "Icon row", description: "Compact layout with a dot on the last used provider.", Demo: Icons },
  ],
};
export default item;
