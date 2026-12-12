import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MagnetLines, angleToward } from "../../src/backgrounds/magnet-lines";

describe("MagnetLines", () => {
  it("renders rows x columns lines at the resting angle, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<MagnetLines ref={ref} rows={3} columns={4} angle={15} className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-mask", "radial");
    expect(root).toHaveAttribute("data-state", "interactive");
    expect(root?.className).toContain("opacity-50");
    const lines = root?.querySelectorAll("[data-magnet-line]") ?? [];
    expect(lines).toHaveLength(12);
    expect(lines[0]?.getAttribute("transform")).toBe("rotate(15 5 5)");
  });
  it("is hidden from assistive technology (a11y)", () => {
    const { container } = render(<MagnetLines mask="none" />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstElementChild).toHaveAttribute("data-mask", "none");
  });
  it("points toward the target", () => {
    expect(angleToward(0, 0, 10, 0)).toBe(0);
    expect(angleToward(0, 0, 0, 10)).toBe(90);
    expect(angleToward(0, 0, -10, 0)).toBe(180);
  });
  it("is static under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <MagnetLines />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    expect(renderToString(<MagnetLines rows={2} columns={2} />)).toContain("data-magnet-line");
  });
});
