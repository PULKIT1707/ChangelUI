import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FillText } from "../../src/text/fill-text";

describe("FillText", () => {
  it("is a progressbar named by its text, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <FillText ref={ref} value={3} max={8} valueText="3 of 8 files" className="mt-4">
        Uploading
      </FillText>,
    );
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(ref.current).toBe(bar);
    expect(bar.className).toContain("mt-4");
    expect(bar).toHaveAttribute("aria-valuenow", "3");
    expect(bar).toHaveAttribute("aria-valuemax", "8");
    expect(bar).toHaveAttribute("aria-valuetext", "3 of 8 files");
    expect(bar).toHaveAttribute("data-state", "progress");
  });
  it("reports indeterminate and complete states", () => {
    const { rerender } = render(<FillText label="Working">Hi</FillText>);
    const bar = screen.getByRole("progressbar", { name: "Working" });
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).toHaveAttribute("data-state", "indeterminate");
    rerender(<FillText value={120}>Hi</FillText>);
    expect(screen.getByRole("progressbar")).toHaveAttribute("data-state", "complete");
  });
  it("drops the sweep under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <FillText>Hi</FillText>
      </MotionConfig>,
    );
    expect(container.querySelectorAll("[aria-hidden='true']")).toHaveLength(0);
  });
  it("renders on the server", () => {
    expect(renderToString(<FillText value={50}>Server</FillText>)).toContain('aria-valuenow="50"');
  });
});
