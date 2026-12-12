import { render } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GradientBlinds, slatBackground } from "../../src/backgrounds/gradient-blinds";
describe("GradientBlinds", () => {
  it("renders slats, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<GradientBlinds ref={ref} count={6} className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.className).toContain("opacity-50");
    expect(root?.children).toHaveLength(6);
  });
  it("is hidden from assistive technology (a11y)", () => {
    expect(render(<GradientBlinds />).container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
  it("slices one gradient across the slats and clamps the count", () => {
    expect(slatBackground(["red", "blue"], 0, 4, false).backgroundPosition).toBe("0 0, 0% 0");
    expect(slatBackground(["red", "blue"], 3, 4, false).backgroundPosition).toBe("0 0, 100% 0");
    expect(render(<GradientBlinds count={100} />).container.firstElementChild?.children).toHaveLength(48);
  });
  it("renders on the server", () => {
    expect(renderToString(<GradientBlinds count={4} />)).toContain("linear-gradient");
  });
});
