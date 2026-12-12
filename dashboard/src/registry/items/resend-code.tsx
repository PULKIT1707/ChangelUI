import { OtpInput, ResendCode, type ResendCodeProps, type ResendCodeStatus } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { cooldownSeconds: number; maxAttempts: number; startInCooldown: boolean; failNext: boolean };
const defaults: DemoProps = { cooldownSeconds: 10, maxAttempts: 3, startInCooldown: true, failNext: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "cooldownSeconds", label: "Cooldown (s)", min: 3, max: 60, step: 1 },
  { type: "number", prop: "maxAttempts", label: "Max attempts (0 = no limit)", min: 0, max: 5, step: 1 },
  { type: "boolean", prop: "startInCooldown", label: "Start in cooldown" },
  { type: "boolean", prop: "failNext", label: "Simulate a send failure" },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Preview({ props }: { props: DemoProps }) {
  const [status, setStatus] = useState<ResendCodeStatus>("cooldown");
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5 rounded-pui-xl border border-pui-border bg-pui-surface p-6 text-center">
      <div className="flex flex-col gap-1">
        <h3 className="m-0 text-lg font-semibold text-pui-foreground">Check your email</h3>
        <p className="m-0 text-sm text-pui-muted-foreground">We sent a 6-digit code to dana.r@example.com</p>
      </div>
      <OtpInput length={6} aria-label="Verification code" />
      <ResendCode
        key={`${props.cooldownSeconds}-${props.maxAttempts}-${props.startInCooldown}`}
        cooldownSeconds={props.cooldownSeconds}
        maxAttempts={props.maxAttempts || undefined}
        startInCooldown={props.startInCooldown}
        onStatusChange={setStatus}
        onResend={async () => {
          await wait(900);
          if (props.failNext) throw new Error("Network");
        }}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">
        Status: <code className="font-mono">{status}</code>
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <ResendCode onResend={() => undefined} cooldownSeconds={24} />
    </div>
  );
}

function SmsVariant() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <p className="m-0 text-sm text-pui-foreground">Enter the code we texted to •••• 4821</p>
      <OtpInput length={4} aria-label="SMS code" />
      <ResendCode
        className="justify-start"
        prompt="No text yet?"
        resendLabel="Send again"
        cooldownSeconds={45}
        cooldownLabel={(s) => `Send again in ${s}s`}
        sentText="Text sent"
        onResend={() => wait(700)}
      />
    </div>
  );
}

function Exhausted() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <p className="m-0 text-sm text-pui-foreground">One resend allowed, ready now.</p>
      <ResendCode
        className="justify-start"
        maxAttempts={1}
        startInCooldown={false}
        exhaustedText={
          <>
            Too many attempts.{" "}
            <a href="#/components/resend-code" className="font-medium text-pui-primary-text">
              Use a backup code
            </a>
          </>
        }
        onResend={() => wait(600)}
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
    `<ResendCode\n  onResend={() => api.sendCode(email)}${p.cooldownSeconds !== 30 ? `\n  cooldownSeconds={${p.cooldownSeconds}}` : ""}${p.maxAttempts ? `\n  maxAttempts={${p.maxAttempts}}` : ""}${p.startInCooldown ? "" : "\n  startInCooldown={false}"}\n/>`,
  propsTable: propDocs<ResendCodeProps>()([
    { name: "onResend", type: "() => void | Promise<unknown>", required: true, description: "Sends a new code. A rejection shows the error state." },
    { name: "cooldownSeconds", type: "number", default: "30", description: "Wait between sends." },
    { name: "startInCooldown", type: "boolean", default: "true", description: "Start counting down, since a code was just sent." },
    { name: "maxAttempts", type: "number", description: "Resends allowed before showing exhaustedText." },
    { name: "prompt", type: "ReactNode", default: '"Didn\'t get a code?"', description: "Text before the button." },
    { name: "resendLabel", type: "string", default: '"Resend code"', description: "Button label when ready." },
    { name: "sendingLabel", type: "string", default: '"Sending…"', description: "Button label while sending." },
    { name: "cooldownLabel", type: "(secondsLeft: number) => string", default: "Resend in m:ss", description: "Button label during cooldown." },
    { name: "sentText", type: "string", default: '"New code sent"', description: "Announced after a send." },
    { name: "errorText", type: "string", default: '"Couldn\'t send. Try again"', description: "Shown and announced on failure." },
    { name: "exhaustedText", type: "ReactNode", default: '"Too many attempts…"', description: "Replaces the line at the limit." },
    { name: "onStatusChange", type: "(status: ResendCodeStatus) => void", description: "ready, sending, cooldown, error or exhausted." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Resend when ready" }],
  a11y: [
    "The button stays focusable during cooldown (aria-disabled) so focus is never lost.",
    "A polite live region announces \"New code sent\", errors, and when you can try again.",
    "The draining bar is decorative; the countdown is in the button text.",
  ],
  reducedMotion: "No draining bar and no spinning icon; the text countdown remains.",
  examples: [
    { title: "SMS wording", description: "Custom labels and a seconds-only countdown.", Demo: SmsVariant },
    { title: "Attempt limit", description: "After the last try, offer another way in.", Demo: Exhausted },
  ],
};
export default item;
