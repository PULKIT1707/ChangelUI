import { act, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SketchLoader } from "../../src/components/sketch-loader";

const stages = ["Reading files", "Drafting", "Polishing"];

describe("SketchLoader", () => {
  it("is a determinate progressbar with the stage from value", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<SketchLoader ref={ref} value={0.5} stages={stages} label="Generating report" />);
    expect(ref.current).toBe(container.firstElementChild);
    const bar = screen.getByRole("progressbar", { name: "Generating report" });
    expect(bar).toHaveAttribute("aria-valuenow", "50");
    expect(bar).toHaveAttribute("aria-valuetext", "Drafting, 50%");
    expect(screen.getByText("Step 2 of 3", { exact: false })).toBeInTheDocument();
    expect(container.querySelector("path")?.getAttribute("d")).toMatch(/^M[\d.]+ [\d.]+ C/);
  });
  it("cycles stages while indeterminate", () => {
    vi.useFakeTimers();
    render(<SketchLoader stages={stages} duration={1} />);
    const bar = screen.getByRole("progressbar");
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).toHaveAttribute("aria-valuetext", "Reading files");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(bar).toHaveAttribute("aria-valuetext", "Drafting");
    vi.useRealTimers();
  });
  it("marks completion", () => {
    const { container } = render(<SketchLoader value={1} />);
    expect(container.firstElementChild).toHaveAttribute("data-state", "complete");
  });
  it("renders on the server", () => {
    expect(renderToString(<SketchLoader value={0.2} shape="star" />)).toContain('role="progressbar"');
  });
});
