import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MemphisPattern, memphisLayout } from "../../src/backgrounds/memphis-pattern";
describe("MemphisPattern", () => {
  it("renders a decorative layer, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<MemphisPattern ref={ref} className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-state", "animated");
    expect(root?.className).toContain("opacity-50");
    expect(root?.querySelectorAll("svg > g").length).toBeGreaterThan(10);
  });
  it("is hidden from assistive technology (a11y)", () => {
    const { container } = render(<MemphisPattern />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
  it("lays out deterministically per seed", () => {
    expect(memphisLayout(10, 8, 5, 7)).toEqual(memphisLayout(10, 8, 5, 7));
    expect(memphisLayout(10, 8, 5, 7)).not.toEqual(memphisLayout(10, 8, 5, 8));
    for (const it of memphisLayout(6, 3, 2, 1)) {
      expect(it.shape).toBeLessThan(3);
      expect(it.color).toBeLessThan(2);
    }
  });
  it("is static under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <MemphisPattern />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
  });
  it("renders the same pattern on the server", () => {
    expect(renderToString(<MemphisPattern seed={3} />)).toBe(renderToString(<MemphisPattern seed={3} />));
  });
});
