import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FlutedGlass } from "../../src/backgrounds/fluted-glass";
describe("FlutedGlass", () => {
  it("renders a decorative layer, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<FlutedGlass ref={ref} className="opacity-50" colors={["red", "blue", "green"]} />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root?.className).toContain("opacity-50");
    expect(container.querySelectorAll("span")).toHaveLength(3);
  });
  it("is static under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <FlutedGlass grain={false} />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    expect(renderToString(<FlutedGlass />)).toContain("repeating-linear-gradient");
  });
});
