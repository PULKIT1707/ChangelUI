import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Checkpoint, summarizeCheckpoint } from "../../src/components/checkpoint";
const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
const changes = { messages: 3, files: [{ path: "src/a.ts", added: 10, removed: 2 }, { path: "src/b.ts", added: 5 }] };
describe("Checkpoint", () => {
  it("renders a labelled group, forwards the ref and className", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<Checkpoint ref={ref} label="Before refactor" className="mt-4" />);
    expect(ref.current).toBe(screen.getByRole("group", { name: "Before refactor" }));
    expect(ref.current?.className).toContain("mt-4");
  });
  it("previews what a restore undoes and confirms it, then offers redo (a11y)", () => {
    const onRestore = vi.fn();
    const onRedo = vi.fn();
    wrap(<Checkpoint label="Before refactor" changes={changes} onRestore={onRestore} onRedo={onRedo} />);
    const trigger = screen.getByRole("button", { name: "Restore" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const region = screen.getByRole("region", { name: "Restore to Before refactor?" });
    expect(region).toHaveTextContent("Removes 3 messages and changes to 2 files made after this point.");
    expect(region).toHaveTextContent("src/a.ts");
    fireEvent.click(screen.getAllByRole("button", { name: "Restore" })[1]!);
    expect(onRestore).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Redo" }));
    expect(onRedo).toHaveBeenCalledOnce();
  });
  it("sums the line counts", () => {
    expect(summarizeCheckpoint(changes)).toEqual({ messages: 3, files: 2, added: 15, removed: 2 });
  });
  it("renders on the server", () => {
    expect(renderToString(<Checkpoint label="Server" />)).toContain("Server");
  });
});
