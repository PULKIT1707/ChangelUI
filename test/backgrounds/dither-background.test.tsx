import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DitherBackground } from "../../src/backgrounds/dither-background";
describe("DitherBackground", () => {
  it("renders a decorative canvas layer, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<DitherBackground ref={ref} className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-state", "animated");
    expect(root?.className).toContain("opacity-50");
    expect(root?.querySelector("canvas")).not.toBeNull();
  });
  it("is hidden from assistive technology (a11y)", () => {
    const { container } = render(<DitherBackground mask="radial" />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstElementChild).toHaveAttribute("data-mask", "radial");
  });
  it("is static under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <DitherBackground />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    expect(renderToString(<DitherBackground />)).toContain('aria-hidden="true"');
  });
});
