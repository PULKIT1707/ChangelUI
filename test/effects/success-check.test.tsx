import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SuccessCheck } from "../../src/effects/success-check";
describe("SuccessCheck", () => {
  it("renders the status, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<SuccessCheck ref={ref} status="error" title="Failed" className="mt-2" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current).toHaveAttribute("data-status", "error");
    expect(ref.current?.className).toContain("mt-2");
    expect(screen.getByText("Failed")).toBeInTheDocument();
  });
  it("announces the label in a status region (a11y)", () => {
    const { rerender } = render(<SuccessCheck status="loading" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
    rerender(<SuccessCheck status="success" label="Saved" />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
  });
  it("skips the burst under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <SuccessCheck />
      </MotionConfig>,
    );
    expect(container.querySelectorAll(".size-1\\.5")).toHaveLength(0);
  });
  it("renders on the server", () => {
    expect(renderToString(<SuccessCheck />)).toContain('role="status"');
  });
});
