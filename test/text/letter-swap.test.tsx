import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LetterSwap } from "../../src/text/letter-swap";

describe("LetterSwap", () => {
  it("renders the requested tag, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <LetterSwap ref={ref} as="p" className="mt-4">
        Pricing
      </LetterSwap>,
    );
    expect(ref.current?.tagName).toBe("P");
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current?.querySelectorAll("[data-letter-swap-char]")).toHaveLength(7);
  });

  it("names a surrounding link once (a11y)", () => {
    render(
      <a href="#docs">
        <LetterSwap>Read the docs</LetterSwap>
      </a>,
    );
    expect(screen.getByRole("link", { name: "Read the docs" })).toBeInTheDocument();
  });

  it("reflects the active prop", () => {
    const ref = createRef<HTMLElement>();
    render(
      <LetterSwap ref={ref} active>
        On
      </LetterSwap>,
    );
    expect(ref.current).toHaveAttribute("data-state", "active");
  });

  it("renders plain text under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <LetterSwap>Calm</LetterSwap>
      </MotionConfig>,
    );
    expect(container.querySelector("[data-letter-swap-char]")).toBeNull();
  });

  it("renders the text on the server", () => {
    expect(renderToString(<LetterSwap>Server</LetterSwap>)).toContain("Server");
  });
});
