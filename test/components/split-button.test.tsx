import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SplitButton } from "../../src/components/split-button";
const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
const options = [
  { value: "merge", label: "Merge", description: "Keep every commit" },
  { value: "squash", label: "Squash and merge", description: "Combine into one commit" },
];
describe("SplitButton", () => {
  it("renders a group, forwards the ref and className", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<SplitButton ref={ref} options={options} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("group")).toBe(ref.current);
    expect(screen.getByRole("button", { name: "Merge" })).toBeInTheDocument();
  });
  it("opens a radio menu from the keyboard and switches the main action (a11y)", () => {
    const onAction = vi.fn();
    const onValueChange = vi.fn();
    wrap(<SplitButton options={options} onAction={onAction} onValueChange={onValueChange} />);
    const caret = screen.getByRole("button", { name: "More options" });
    expect(caret).toHaveAttribute("aria-haspopup", "menu");
    fireEvent.keyDown(caret, { key: "ArrowDown" });
    expect(caret).toHaveAttribute("aria-expanded", "true");
    const items = screen.getAllByRole("menuitemradio");
    expect(items[0]).toHaveAttribute("aria-checked", "true");
    fireEvent.keyDown(items[1]!, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("squash");
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Squash and merge" }));
    expect(onAction).toHaveBeenCalledWith("squash");
  });
  it("runs the option once with selectBehavior run", () => {
    const onAction = vi.fn();
    wrap(<SplitButton options={options} onAction={onAction} selectBehavior="run" />);
    fireEvent.click(screen.getByRole("button", { name: "More options" }));
    fireEvent.click(screen.getAllByRole("menuitemradio")[1]!);
    expect(onAction).toHaveBeenCalledWith("squash");
    expect(screen.getByRole("button", { name: "Merge" })).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<SplitButton options={options} />)).toContain("Merge");
  });
});
