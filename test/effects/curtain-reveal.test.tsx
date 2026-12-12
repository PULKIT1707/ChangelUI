import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CurtainReveal } from "../../src/effects/curtain-reveal";

describe("CurtainReveal", () => {
  it("draws two hidden curtains over the content and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <CurtainReveal ref={ref} trigger="mount" caption="Hello" className="mt-4">
        <button type="button">Shop</button>
      </CurtainReveal>,
    );
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-state", "open");
    expect(container.querySelectorAll("[data-curtain][aria-hidden='true']")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Shop" })).toBeVisible();
  });

  it("supports scroll-linked curtains", () => {
    const { container } = render(<CurtainReveal trigger="scroll">Content</CurtainReveal>);
    expect(container.firstElementChild).toHaveAttribute("data-state", "scroll");
  });

  it("draws no curtains under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <CurtainReveal>Still</CurtainReveal>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    expect(container.querySelector("[data-curtain]")).toBeNull();
  });

  it("renders on the server", () => {
    expect(renderToString(<CurtainReveal>Server</CurtainReveal>)).toContain("Server");
  });
});
