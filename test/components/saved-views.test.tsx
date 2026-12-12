import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SavedViews } from "../../src/components/saved-views";

const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
const views = [
  { id: "all", name: "All", locked: true },
  { id: "mine", name: "Mine", count: 4 },
];

describe("SavedViews", () => {
  it("renders a tablist, forwards the ref and className", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<SavedViews ref={ref} views={views} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("tablist", { name: "Saved views" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "All" })).toHaveAttribute("aria-selected", "true");
  });
  it("switches with arrows and offers save when dirty (a11y)", () => {
    const onValueChange = vi.fn();
    const onSave = vi.fn();
    wrap(<SavedViews views={views} defaultValue="all" onValueChange={onValueChange} dirty onSave={onSave} onReset={() => undefined} />);
    fireEvent.keyDown(screen.getByRole("tab", { name: /All/ }), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("mine");
    expect(screen.getByRole("tab", { name: /Mine.*unsaved changes/ })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith("mine");
  });
  it("renames with F2", () => {
    const onRename = vi.fn();
    wrap(<SavedViews views={views} defaultValue="mine" onRename={onRename} />);
    fireEvent.keyDown(screen.getByRole("tab", { name: /Mine/ }), { key: "F2" });
    const input = screen.getByRole("textbox", { name: "Rename Mine" });
    fireEvent.change(input, { target: { value: "My issues" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onRename).toHaveBeenCalledWith("mine", "My issues");
  });
  it("renders on the server", () => {
    expect(renderToString(<SavedViews views={views} />)).toContain("Mine");
  });
});
