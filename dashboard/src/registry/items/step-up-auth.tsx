import { StepUpAuth, type StepUpAuthProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { minutes: number; passkey: boolean; description: string };
const defaults: DemoProps = { minutes: 10, passkey: true, description: "Deleting the organization needs a fresh check. Demo password: demo" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "minutes", label: "Valid for (min)", min: 1, max: 30, step: 1 },
  { type: "boolean", prop: "passkey", label: "Offer passkey" },
  { type: "text", prop: "description", label: "Description", maxLength: 120 },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const check = async (pw: string) => {
  await wait(500);
  return pw === "demo";
};

function DangerButton({ children }: { children: string }) {
  return (
    <button
      type="button"
      className="inline-flex h-9 cursor-pointer items-center justify-center rounded-pui-md bg-pui-danger px-3.5 text-sm font-medium text-pui-danger-foreground outline-hidden hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
    >
      {children}
    </button>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [events, setEvents] = useState<string[]>([]);
  const push = (e: string) => setEvents((l) => [...l.slice(-2), e]);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <StepUpAuth
        validForMs={props.minutes * 60000}
        description={props.description}
        onVerify={check}
        onPasskey={props.passkey ? async () => (await wait(700), true) : undefined}
        onVerified={() => push("verified")}
        onExpire={() => push("expired")}
      >
        <div className="flex items-center justify-between gap-3 rounded-pui-md border border-pui-danger/40 bg-pui-danger/8 p-3">
          <div>
            <p className="m-0 text-sm font-medium text-pui-foreground">Delete Northwind Labs</p>
            <p className="m-0 text-xs text-pui-muted-foreground">Removes 14 projects and 32 members.</p>
          </div>
          <DangerButton>Delete</DangerButton>
        </div>
      </StepUpAuth>
      <p className="m-0 text-xs text-pui-muted-foreground">Events: {events.length ? events.join(" · ") : "none yet"}</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <StepUpAuth onVerify={() => true} description="Needed to change billing." />
    </div>
  );
}

/** A short window for exporting data; the passkey path is the only option offered. */
function ShortWindowDemo() {
  return (
    <div className="w-full max-w-md">
      <StepUpAuth
        title="Re-enter your password to export"
        description="Exports include customer emails. Demo password: demo"
        validForMs={45000}
        onVerify={check}
      >
        <button
          type="button"
          className="inline-flex h-9 w-fit cursor-pointer items-center rounded-pui-md bg-pui-primary px-3.5 text-sm font-medium text-pui-primary-foreground outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
        >
          Download customers.csv
        </button>
      </StepUpAuth>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<StepUpAuth\n  description="Deleting the organization needs a fresh check."\n  onVerify={(password) => api.reauth(password)}${props.passkey ? "\n  onPasskey={() => webauthn.assert()}" : ""}${props.minutes !== 10 ? `\n  validForMs={${props.minutes * 60000}}` : ""}\n>\n  <Button tone="danger">Delete organization</Button>\n</StepUpAuth>`,
  propsTable: propDocs<StepUpAuthProps>()([
    { name: "onVerify", type: "(password, method) => boolean | Promise<boolean>", description: "Checks the password; false or a throw shows the error." },
    { name: "onPasskey", type: "() => boolean | Promise<boolean>", description: "Shows Use a passkey and runs this instead." },
    { name: "validForMs", type: "number", default: "600000", description: "How long the verification lasts." },
    { name: "title", type: "ReactNode", default: "\"Confirm it's you\"", description: "Card heading and form name." },
    { name: "description", type: "ReactNode", description: "Why the check is needed." },
    { name: "errorMessage", type: "string", default: "\"That password isn't right. Try again.\"", description: "Shown after a failed check." },
    { name: "children", type: "ReactNode", description: "The sensitive controls, rendered only while verified." },
    { name: "onVerified", type: "(until: number) => void", description: "Fires with the expiry timestamp." },
    { name: "onExpire", type: "() => void", description: "Fires when time runs out or on Lock now." },
  ]),
  keyboard: [
    { keys: "Enter", action: "Submit the password" },
    { keys: "Tab", action: "Reach Use a passkey, Lock now and the unlocked controls" },
  ],
  a11y: [
    "The form is named by its heading and described by the description.",
    "A wrong password sets aria-invalid, shows the error in an alert and re-selects the field.",
    "After success, focus moves to the “Verified for m:ss” heading; Lock now returns focus to the password field.",
  ],
  reducedMotion: "No shake on error and no slide between states; the countdown bar steps without easing.",
  examples: [{ title: "Short window", description: "45 seconds, password only.", Demo: ShortWindowDemo }],
};

export default item;
