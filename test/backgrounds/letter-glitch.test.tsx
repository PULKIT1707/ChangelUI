import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LetterGlitch } from "../../src/backgrounds/letter-glitch";

describe("LetterGlitch", () => {
  it("renders a decorative canvas layer, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<LetterGlitch ref={ref} className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-mask", "radial");
    expect(root).toHaveAttribute("data-state", "animated");
    expect(root?.className).toContain("opacity-50");
    expect(root?.querySelector("canvas")).not.toBeNull();
  });

  it("is hidden from assistive technology (a11y)", () => {
    const { container } = render(<LetterGlitch mask="none" />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstElementChild).toHaveAttribute("data-mask", "none");
  });

  it("is static under reduced motion or a zero rate", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <LetterGlitch />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    const { container: still } = render(<LetterGlitch rate={0} />);
    expect(still.firstElementChild).toHaveAttribute("data-state", "static");
  });

  it("renders on the server", () => {
    expect(renderToString(<LetterGlitch />)).toContain('aria-hidden="true"');
  });
});
