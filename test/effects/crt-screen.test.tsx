import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CrtScreen } from "../../src/effects/crt-screen";
describe("CrtScreen", () => {
  it("wraps real content, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <CrtScreen ref={ref} tint="amber" className="h-40">
        <p>Ready</p>
      </CrtScreen>,
    );
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current).toHaveAttribute("data-tint", "amber");
    expect(ref.current?.className).toContain("h-40");
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });
  it("hides the picture and says so when off (a11y)", () => {
    render(
      <MotionConfig reducedMotion="always">
        <CrtScreen on={false}>
          <p>Hidden</p>
        </CrtScreen>
      </MotionConfig>,
    );
    expect(screen.getByText("Screen off")).toBeInTheDocument();
    expect(screen.getByText("Hidden").closest("[aria-hidden='true']")).not.toBeNull();
  });
  it("renders on the server", () => {
    expect(renderToString(<CrtScreen>Hi</CrtScreen>)).toContain('data-state="on"');
  });
});
