import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DotMatrixText } from "../../src/text/dot-matrix-text";

describe("DotMatrixText", () => {
  it("keeps the value as text, draws a 7-row dot grid and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <DotMatrixText ref={ref} as="h2" className="mt-4" trigger="mount">
        Hi
      </DotMatrixText>,
    );
    expect(ref.current?.tagName).toBe("H2");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("heading", { name: "Hi" })).toBeInTheDocument();
    // 2 glyphs of 5 columns + 1 spacer column, 7 rows each.
    expect(container.querySelectorAll("circle")).toHaveLength(11 * 7);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(ref.current).toHaveAttribute("data-state", "lit");
  });
  it("lights dots at once under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <DotMatrixText>I</DotMatrixText>
      </MotionConfig>,
    );
    const lit = [...container.querySelectorAll("circle")].filter((c) => c.getAttribute("opacity") === "1");
    expect(lit.length).toBeGreaterThan(0);
    expect((container.querySelector("circle") as SVGElement).style.transition).toBe("");
  });
  it("renders on the server", () => {
    expect(renderToString(<DotMatrixText>A1</DotMatrixText>)).toContain('data-state="dark"');
  });
});
