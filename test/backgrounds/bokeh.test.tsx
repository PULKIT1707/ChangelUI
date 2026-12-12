import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Bokeh, bokehDiscs } from "../../src/backgrounds/bokeh";
describe("Bokeh", () => {
  it("renders a decorative layer, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<Bokeh ref={ref} count={8} className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-state", "animated");
    expect(root?.className).toContain("opacity-50");
    expect(root?.children).toHaveLength(8);
  });
  it("is hidden from assistive technology (a11y)", () => {
    const { container } = render(<Bokeh mask="radial" />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstElementChild).toHaveAttribute("data-mask", "radial");
  });
  it("is static under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <Bokeh />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
  });
  it("lays out deterministically", () => {
    expect(bokehDiscs(5, "x", ["red"], 10)).toEqual(bokehDiscs(5, "x", ["red"], 10));
    expect(bokehDiscs(500, "x", [], 10)).toHaveLength(60);
  });
  it("renders on the server", () => {
    expect(renderToString(<Bokeh />)).toContain('aria-hidden="true"');
  });
});
