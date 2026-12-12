import { Button, RecoveryCodes, type RecoveryCodesProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { concealed: boolean; used: number; account: string };
const defaults: DemoProps = { concealed: false, used: 2, account: "ada@example.com" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "concealed", label: "Blur until revealed" },
  { type: "number", prop: "used", label: "Used codes", min: 0, max: 10, step: 1 },
  { type: "text", prop: "account", label: "Account", maxLength: 40 },
];

const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
let seed = 7;
const rand = () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};
const makeCodes = () =>
  Array.from({ length: 10 }, () => {
    const part = () => Array.from({ length: 4 }, () => alphabet[Math.floor(rand() * alphabet.length)]).join("");
    return `${part()}-${part()}`;
  });
const firstSet = makeCodes();

function SetupDemo({ props }: { props: DemoProps }) {
  const [codes, setCodes] = useState(firstSet);
  const [done, setDone] = useState(false);
  if (done)
    return (
      <div className="flex flex-col items-center gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-8 text-center">
        <p className="text-sm font-semibold text-pui-surface-foreground">Two-factor authentication is on</p>
        <Button size="sm" variant="outline" tone="neutral" onClick={() => setDone(false)}>
          Back to codes
        </Button>
      </div>
    );
  return (
    <RecoveryCodes
      key={String(props.concealed)}
      codes={codes}
      usedCodes={codes.slice(0, props.used)}
      concealed={props.concealed}
      account={props.account || undefined}
      onRegenerate={() =>
        new Promise<void>((resolve) =>
          setTimeout(() => {
            setCodes(makeCodes());
            resolve();
          }, 500),
        )
      }
      onContinue={() => setDone(true)}
    />
  );
}

function Preview({ props }: { props: DemoProps }) {
  return <SetupDemo props={props} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none grid w-40 grid-cols-2 gap-x-3 gap-y-1 rounded-pui-lg border border-pui-border bg-pui-muted/50 p-2 font-mono text-[0.6rem] text-pui-foreground">
      {["k7tq-2mfa", "p9xd-4hre", "w3nc-8yzu", "b6vj-5sle", "m2ga-7kpw", "r8ht-3qdn"].map((c, i) => (
        <span key={c} className={i === 1 ? "text-pui-muted-foreground line-through" : ""}>
          {c}
        </span>
      ))}
    </div>
  );
}

function SettingsDemo() {
  return (
    <div className="mx-auto w-full max-w-md">
      <RecoveryCodes
        title="Recovery codes"
        codes={firstSet}
        usedCodes={firstSet.slice(0, 8)}
        concealed
        labels={{ description: "Use one of these if you can't reach your authenticator app." }}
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
    `<RecoveryCodes\n  codes={codes}\n  usedCodes={used}${p.concealed ? "\n  concealed" : ""}${p.account ? `\n  account="${p.account}"` : ""}\n  onRegenerate={regenerate}\n  onContinue={finishSetup}\n/>`,
  propsTable: propDocs<RecoveryCodesProps>()([
    { name: "codes", type: "string[]", required: true, description: "The codes, in order. A new array flips the new set in and clears the acknowledgment." },
    { name: "usedCodes", type: "string[]", description: "Struck through, counted and left out of copy and download." },
    { name: "onRegenerate", type: "() => void | Promise<unknown>", description: "Shows Regenerate behind a confirm step." },
    { name: "onContinue", type: "() => void", description: "Shows the acknowledgment and a Continue button gated on it." },
    { name: "concealed", type: "boolean", default: "false", description: "Blur the codes until Reveal is pressed." },
    { name: "account", type: "string", description: "Shown in the description and the downloaded file." },
    { name: "fileName", type: "string", default: '"recovery-codes.txt"', description: "Download file name." },
    { name: "title", type: "string", default: '"Save your recovery codes"', description: "Heading and region name." },
    { name: "labels", type: "Partial<Record<…, string>>", description: "Override any label (translations)." },
  ]),
  a11y: [
    "The card is a region named by its heading; the codes are an ordered list, and used codes carry a visually hidden “(used)”.",
    "While concealed, the list is aria-hidden and the Reveal button is the only way in; Copy and Download stay disabled.",
    "Copy announces “Copied” in a status region; the acknowledgment is a real checkbox inside its label.",
  ],
  reducedMotion: "New codes appear at once instead of flipping in one by one; the confirm step fades without sliding.",
  examples: [{ title: "Settings page, running low", description: "Concealed by default, with 2 of 10 left and the low warning.", Demo: SettingsDemo }],
};
export default item;
