import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CloudDrift, cloudSpecs } from "../../src/backgrounds/cloud-drift";

describe("CloudDrift", () => {
  it("renders a decorative layer, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<CloudDrift ref={ref} count={4} className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.className).toContain("opacity-50");
    expect(root?.childElementCount).toBe(4);
    expect(root).toHaveAttribute("data-state", "animated");
  });
  it("is hidden from assistive technology (a11y)", () => {
    expect(render(<CloudDrift />).container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
  it("builds seeded clouds, far first", () => {
    const a = cloudSpecs(5, 7);
    expect(cloudSpecs(5, 7)).toEqual(a);
    expect(a).toHaveLength(7);
    for (let i = 1; i < a.length; i++) expect(a[i]!.depth).toBeGreaterThanOrEqual(a[i - 1]!.depth);
    expect(cloudSpecs(1, 99)).toHaveLength(24);
  });
  it("holds still under reduced motion or with speed 0", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <CloudDrift />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    expect(render(<CloudDrift speed={0} />).container.firstElementChild).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    expect(renderToString(<CloudDrift sky="dusk" />)).toContain("linear-gradient");
  });
});
