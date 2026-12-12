import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ShapeDivider, shapeDividerPath } from "../../src/backgrounds/shape-divider";
describe("ShapeDivider", () => {
  it("renders a decorative edge, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<ShapeDivider ref={ref} shape="zigzag" className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root).toHaveAttribute("data-shape", "zigzag");
    expect(root?.className).toContain("opacity-50");
    expect(container.querySelector("path")?.getAttribute("d")).toMatch(/^M0,120/);
  });
  it("builds a closed, deterministic path for every shape", () => {
    for (const shape of ["wave", "curve", "tilt", "zigzag", "torn", "peaks", "arrow"] as const) {
      const d = shapeDividerPath(shape, 12, 3);
      expect(d.endsWith("Z")).toBe(true);
      expect(d).not.toContain("NaN");
      expect(shapeDividerPath(shape, 12, 3)).toBe(d);
    }
  });
  it("adds layers and holds still under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <ShapeDivider layered animate />
      </MotionConfig>,
    );
    expect(container.querySelectorAll("path")).toHaveLength(3);
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    expect(renderToString(<ShapeDivider shape="torn" />)).toContain('aria-hidden="true"');
  });
});
