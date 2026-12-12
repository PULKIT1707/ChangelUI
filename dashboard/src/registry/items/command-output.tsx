import { CommandOutput, type CommandBlock, type CommandOutputProps } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  title: string;
  maxLines: number;
  collapseSucceeded: boolean;
  failing: boolean;
};

const defaults: DemoProps = { title: "ci · build #482", maxLines: 8, collapseSucceeded: false, failing: true };

const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "title", label: "Title", maxLength: 40 },
  { type: "number", prop: "maxLines", label: "Max lines", min: 2, max: 30, step: 1 },
  { type: "boolean", prop: "collapseSucceeded", label: "Fold passing commands" },
  { type: "boolean", prop: "failing", label: "Failing test" },
];

const E = "\u001b";
const testOutput = (failing: boolean) =>
  [
    `${E}[2m> vitest run${E}[22m`,
    "",
    ` ${E}[32m✓${E}[39m test/auth/session.test.ts ${E}[2m(12 tests)${E}[22m 84ms`,
    ` ${E}[32m✓${E}[39m test/auth/middleware.test.ts ${E}[2m(8 tests)${E}[22m 41ms`,
    ` ${E}[32m✓${E}[39m test/routes/login.test.ts ${E}[2m(15 tests)${E}[22m 132ms`,
    ` ${E}[32m✓${E}[39m test/routes/signup.test.ts ${E}[2m(9 tests)${E}[22m 77ms`,
    ` ${E}[32m✓${E}[39m test/db/migrations.test.ts ${E}[2m(4 tests)${E}[22m 310ms`,
    failing ? ` ${E}[31m✗${E}[39m test/routes/rate-limit.test.ts ${E}[2m(6 tests | ${E}[31m1 failed${E}[39m)${E}[22m` : ` ${E}[32m✓${E}[39m test/routes/rate-limit.test.ts ${E}[2m(6 tests)${E}[22m 58ms`,
    ...(failing
      ? [
          "",
          `${E}[41m${E}[1m FAIL ${E}[22m${E}[49m returns 429 after 5 attempts`,
          `${E}[31mAssertionError: expected 200 to be 429${E}[39m`,
          `${E}[2m  at test/routes/rate-limit.test.ts:42:24${E}[22m`,
          "",
          ` Tests  ${E}[31m${E}[1m1 failed${E}[22m${E}[39m | ${E}[32m53 passed${E}[39m (54)`,
        ]
      : ["", ` Tests  ${E}[32m${E}[1m54 passed${E}[22m${E}[39m (54)`]),
  ].join("\n");

function blocks(failing: boolean): CommandBlock[] {
  return [
    { id: "ci", command: "npm ci", cwd: "~/app", output: `${E}[2madded 812 packages in 9s${E}[22m\n\n142 packages are looking for funding\n  run \`npm fund\` for details`, exitCode: 0, durationMs: 9240 },
    { id: "lint", command: "npm run lint", cwd: "~/app", output: `${E}[2m> eslint . --max-warnings=0${E}[22m\n${E}[32m✔${E}[39m No problems found`, exitCode: 0, durationMs: 4180 },
    { id: "test", command: "npm test", cwd: "~/app", output: testOutput(failing), exitCode: failing ? 1 : 0, durationMs: 6120 },
  ];
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <CommandOutput
      key={`${props.collapseSucceeded}-${props.failing}`}
      className="max-w-3xl"
      title={props.title}
      maxLines={props.maxLines}
      collapseSucceeded={props.collapseSucceeded}
      blocks={blocks(props.failing)}
    />
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80">
      <CommandOutput title="ci" maxLines={3} blocks={blocks(true).slice(1)} />
    </div>
  );
}

const buildLines = [
  `${E}[36mvite${E}[39m v6.0.0 ${E}[32mbuilding for production...${E}[39m`,
  `transforming (312) ${E}[2msrc/components/table.tsx${E}[22m`,
  `${E}[32m✓${E}[39m 1204 modules transformed.`,
  `${E}[2mdist/${E}[22m${E}[36mindex.html${E}[39m                  0.46 kB`,
  `${E}[2mdist/${E}[22m${E}[35massets/index-4f2a.css${E}[39m     38.12 kB`,
  `${E}[2mdist/${E}[22m${E}[36massets/index-9c1e.js${E}[39m     214.80 kB`,
  `${E}[33m(!) Some chunks are larger than 200 kB after minification.${E}[39m`,
  `${E}[32m✓ built in 3.42s${E}[39m`,
];

/** Output streams in line by line; the view sticks to the bottom until you scroll up. */
function StreamingDemo() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (count >= buildLines.length) {
      const t = setTimeout(() => setCount(0), 2400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setCount((c) => c + 1), 450);
    return () => clearTimeout(t);
  }, [count]);
  const done = count >= buildLines.length;
  return (
    <CommandOutput
      title="agent · shell"
      maxHeight="14rem"
      blocks={[
        { id: "git", command: "git status --short", output: `${E}[32mM${E}[39m  src/routes/login.ts\n${E}[31m??${E}[39m src/lib/rate-limit.ts`, exitCode: 0, durationMs: 38 },
        { id: "build", command: "npm run build", output: buildLines.slice(0, count).join("\n"), running: !done, exitCode: done ? 0 : null, durationMs: done ? 3420 : undefined },
      ]}
    />
  );
}

/** A custom prompt and a command that exits with a non-standard code. */
function PromptDemo() {
  return (
    <CommandOutput
      title="deploy"
      prompt="❯"
      blocks={[
        { id: "plan", command: "terraform plan -out=tfplan", output: `${E}[1mPlan:${E}[22m ${E}[32m2 to add${E}[39m, ${E}[33m1 to change${E}[39m, ${E}[31m0 to destroy${E}[39m.`, exitCode: 0, durationMs: 12800 },
        { id: "apply", command: "terraform apply tfplan", output: `${E}[31m${E}[1mError:${E}[22m${E}[39m creating bucket: BucketAlreadyExists\n${E}[2m  with aws_s3_bucket.assets, on main.tf line 14${E}[22m`, exitCode: 2, durationMs: 4100 },
      ]}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<CommandOutput\n  title="${props.title}"\n  maxLines={${props.maxLines}}${props.collapseSucceeded ? "\n  collapseSucceeded" : ""}\n  blocks={[\n    { command: "npm test", output: stdout, exitCode: ${props.failing ? 1 : 0}, durationMs: 6120 },\n  ]}\n/>`,
  propsTable: propDocs<CommandOutputProps>()([
    { name: "blocks", type: "CommandBlock[]", description: "{ id?, command, output?, exitCode?, durationMs?, running?, cwd? }; output may contain ANSI codes." },
    { name: "title", type: "string", default: '"Terminal"', description: "Window title and the log's accessible name." },
    { name: "prompt", type: "string", default: '"$"', description: "Prompt glyph before each command." },
    { name: "maxLines", type: "number", default: "12", description: "Long output shows only its last N lines until expanded." },
    { name: "collapseSucceeded", type: "boolean", default: "false", description: "Fold commands that exited with 0." },
    { name: "stickToBottom", type: "boolean", default: "true", description: "Follow new output while scrolled to the bottom." },
    { name: "maxHeight", type: "string", default: '"28rem"', description: "Max height of the scroll area." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Move between command headers, copy buttons and Show earlier lines" },
    { keys: "Enter / Space", action: "Fold or unfold a command's output" },
  ],
  a11y: [
    "The output is a focusable role=log region named by the title, so it can be scrolled with the keyboard.",
    "Each command header is a button with aria-expanded; the exit status is text (\"Exit 1\"), not only color.",
    "Copy buttons are labelled with the command they copy and appear on focus as well as hover.",
  ],
  reducedMotion: "Output folds open and shut instantly and the running spinner stops spinning.",
  examples: [
    { title: "Streaming build", description: "Lines arrive while the command runs; the view follows them.", Demo: StreamingDemo, wide: true },
    { title: "Custom prompt", description: "A failing apply with exit code 2.", Demo: PromptDemo, wide: true },
  ],
};

export default item;
