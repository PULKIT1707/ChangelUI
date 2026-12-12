import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AsciiImage } from "../../src/effects/ascii-image";

describe("AsciiImage", () => {
  it("is an image with the given alt and a hidden canvas", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<AsciiImage ref={ref} alt="Glowing orb" className="mt-4" />);
    const img = screen.getByRole("img", { name: "Glowing orb" });
    expect(ref.current).toBe(img);
    expect(img.className).toContain("mt-4");
    expect(img).toHaveAttribute("data-source", "pattern");
    expect(container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
  });
  it("draws one still frame under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <AsciiImage alt="Waves" pattern="waves" />
      </MotionConfig>,
    );
    expect(screen.getByRole("img", { name: "Waves" })).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    expect(renderToString(<AsciiImage alt="Rings" pattern="rings" />)).toContain('aria-label="Rings"');
  });
});
