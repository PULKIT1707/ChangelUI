import { render } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TerrazzoPattern, terrazzoChips } from "../../src/backgrounds/terrazzo-pattern";

describe("TerrazzoPattern", () => {
  it("renders a decorative layer, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<TerrazzoPattern ref={ref} className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.className).toContain("opacity-50");
    expect(root?.querySelector("pattern")?.querySelectorAll("path").length).toBeGreaterThan(20);
  });
  it("is hidden from assistive technology (a11y)", () => {
    expect(render(<TerrazzoPattern />).container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
  it("is deterministic, clamps density and wraps edge chips", () => {
    const a = terrazzoChips(3, 26, 22, 220, 4);
    expect(terrazzoChips(3, 26, 22, 220, 4)).toEqual(a);
    expect(a.length).toBeGreaterThanOrEqual(26);
    expect(a.every((c) => /^M[-\d. L]+Z$/.test(c.d))).toBe(true);
    expect(terrazzoChips(1, 1000, 22, 220, 4).length).toBeLessThan(80 * 9);
  });
  it("renders on the server", () => {
    expect(renderToString(<TerrazzoPattern />)).toContain("<pattern");
  });
});
