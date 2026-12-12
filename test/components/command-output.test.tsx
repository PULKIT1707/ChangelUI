import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CommandOutput, parseAnsi, stripAnsi } from "../../src/components/command-output";

const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
const E = "\u001b";

describe("CommandOutput", () => {
  it("renders a named log, forwards the ref and className", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<CommandOutput ref={ref} title="CI" className="mt-4" blocks={[{ command: "ls", output: "a\nb", exitCode: 0 }]} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("log", { name: "CI" })).toHaveTextContent("a");
  });
  it("shows exit status as text, folds output and the tail of long output (a11y)", () => {
    const output = Array.from({ length: 10 }, (_, i) => `line ${i}`).join("\n");
    wrap(<CommandOutput maxLines={3} blocks={[{ command: "npm test", output, exitCode: 1 }]} />);
    expect(screen.getByText("Exit 1")).toBeInTheDocument();
    expect(screen.queryByText("line 0")).not.toBeInTheDocument();
    expect(screen.getByText("line 9")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show 7 earlier lines" }));
    expect(screen.getByText("line 0")).toBeInTheDocument();
    const header = screen.getByRole("button", { name: /npm test/, expanded: true });
    fireEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
  });
  it("parses and strips ANSI codes", () => {
    expect(parseAnsi(`ok ${E}[1;31mfail${E}[0m done`)).toEqual([{ text: "ok " }, { text: "fail", bold: true, fg: "red" }, { text: " done" }]);
    expect(stripAnsi(`${E}[2K${E}[32mgreen${E}[39m`)).toBe("green");
  });
  it("renders on the server", () => {
    expect(renderToString(<CommandOutput blocks={[{ command: "echo server" }]} />)).toContain("echo server");
  });
});
