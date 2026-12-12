import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RetroSunburst, sunburstGradient } from "../../src/backgrounds/retro-sunburst";
describe("RetroSunburst", () => {
  it("renders a decorative layer, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<RetroSunburst ref={ref} className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-state", "animated");
    expect(root?.className).toContain("opacity-50");
  });
  it("is hidden from assistive technology (a11y)", () => {
    const { container } = render(<RetroSunburst />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
  it("builds n alternating rays, clamped", () => {
    expect(sunburstGradient(12, "red", "blue")).toBe("repeating-conic-gradient(from 0deg, red 0deg 15.000deg, blue 15.000deg 30.000deg)"); // pui-allow-color
    expect(sunburstGradient(2, "a", "b")).toContain("30.000deg 60.000deg");
  });
  it("is static under reduced motion or with speed 0", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <RetroSunburst />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    expect(render(<RetroSunburst speed={0} />).container.firstElementChild).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    expect(renderToString(<RetroSunburst />)).toContain("repeating-conic-gradient");
  });
});
