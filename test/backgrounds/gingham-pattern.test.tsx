import { render } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GinghamPattern, ginghamLayers } from "../../src/backgrounds/gingham-pattern";
describe("GinghamPattern", () => {
  it("renders a decorative layer, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<GinghamPattern ref={ref} className="opacity-50" variant="tartan" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.className).toContain("opacity-50");
    expect(root).toHaveAttribute("data-variant", "tartan");
  });
  it("is hidden from assistive technology (a11y)", () => {
    expect(render(<GinghamPattern />).container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
  it("builds layered gradients per weave and clamps the size", () => {
    expect(ginghamLayers("gingham", "red", "blue", 28).image.match(/linear-gradient/g)).toHaveLength(2);
    expect(ginghamLayers("tartan", "red", "blue", 28).image.match(/linear-gradient/g)).toHaveLength(4);
    expect(ginghamLayers("windowpane", "red", "blue", 1).size).toBe("6px 6px");
  });
  it("renders on the server", () => {
    expect(renderToString(<GinghamPattern />)).toContain("linear-gradient");
  });
});
