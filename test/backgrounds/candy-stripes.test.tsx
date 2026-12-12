import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CandyStripes, stripeLoop } from "../../src/backgrounds/candy-stripes";

describe("CandyStripes", () => {
  it("renders an aria-hidden layer, merges className, forwards the ref and animates", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<CandyStripes ref={ref} className="opacity-50" color="red" width={10} />);
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root).toHaveAttribute("data-state", "animated");
    expect(root.className).toContain("opacity-50");
    expect(root.style.backgroundImage).toContain("repeating-linear-gradient(45deg");
    expect(root.style.backgroundImage).toContain("10px");
  });
  it("holds still when paused or under reduced motion", () => {
    const { container, rerender } = render(<CandyStripes paused />);
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    rerender(
      <MotionConfig reducedMotion="always">
        <CandyStripes />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
  });
  it("loops exactly one repeat along the steeper axis", () => {
    expect(stripeLoop(10, 90)).toEqual({ x: 20, y: 0 });
    expect(stripeLoop(10, 0)).toEqual({ x: 0, y: 20 });
    const diagonal = stripeLoop(10, 45);
    expect(diagonal.x + diagonal.y).toBeCloseTo(28.284, 2);
  });
  it("adds a gloss layer", () => {
    const { container } = render(<CandyStripes gloss />);
    expect((container.firstElementChild as HTMLElement).style.backgroundImage.startsWith("linear-gradient(")).toBe(true);
  });
  it("renders on the server", () => {
    const html = renderToString(<CandyStripes />);
    expect(html).toContain('aria-hidden="true"');
  });
});
