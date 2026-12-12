import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { resizeBy, SelectionFrame } from "../../src/effects/selection-frame";
describe("SelectionFrame", () => {
  it("renders a div, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <SelectionFrame ref={ref} className="mt-4">
        Box
      </SelectionFrame>,
    );
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-state", "idle");
    expect(root?.className).toContain("mt-4");
  });
  it("selects with Enter, clears with Escape and resizes with arrow keys (a11y)", () => {
    const onResize = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <SelectionFrame name="Image" resizable onResize={onResize} style={{ width: 100, height: 80 }}>
          Box
        </SelectionFrame>
      </MotionConfig>,
    );
    const frame = screen.getByRole("group", { name: "Image" });
    fireEvent.keyDown(frame, { key: "Enter" });
    expect(screen.getByRole("group", { name: "Image, selected" })).toHaveAttribute("data-state", "selected");
    const handle = screen.getByRole("button", { name: "Resize Image from the bottom right corner" });
    fireEvent.keyDown(handle, { key: "ArrowRight", shiftKey: true });
    expect(onResize).toHaveBeenCalledTimes(1);
    expect(onResize.mock.calls[0]![0].width).toBeGreaterThanOrEqual(48);
    fireEvent.keyDown(frame, { key: "Escape" });
    expect(frame).toHaveAttribute("data-state", "idle");
  });
  it("resizes from a corner with a minimum and an aspect lock", () => {
    const opts = { minWidth: 48, minHeight: 48, lockAspect: false };
    expect(resizeBy({ width: 200, height: 100 }, { x: 1, y: 1 }, 20, 10, opts)).toEqual({ width: 220, height: 110 });
    expect(resizeBy({ width: 200, height: 100 }, { x: -1, y: -1 }, 20, 10, opts)).toEqual({ width: 180, height: 90 });
    expect(resizeBy({ width: 100, height: 100 }, { x: 1, y: 1 }, -90, 0, opts)).toEqual({ width: 48, height: 100 });
    expect(resizeBy({ width: 200, height: 100 }, { x: 1, y: 1 }, 40, 0, { ...opts, lockAspect: true })).toEqual({ width: 240, height: 120 });
  });
  it("renders on the server", () => {
    expect(renderToString(<SelectionFrame defaultSelected>Server</SelectionFrame>)).toContain('data-state="selected"');
  });
});
