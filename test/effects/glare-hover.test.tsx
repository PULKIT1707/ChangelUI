import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GlareHover, glareEntrySide } from "../../src/effects/glare-hover";

describe("GlareHover", () => {
  it("renders a div, merges className, forwards the ref and is interactive", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <GlareHover ref={ref} className="mt-4">
        Card
      </GlareHover>,
    );
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("DIV");
    expect(root).toHaveAttribute("data-state", "interactive");
    expect(root?.className).toContain("mt-4");
    expect(root?.querySelector("[data-pui-glare]")).toHaveAttribute("aria-hidden", "true");
  });
  it("keeps interactive children reachable and composes handlers (a11y)", () => {
    let entered = 0;
    render(
      <GlareHover onPointerEnter={() => entered++}>
        <button type="button">Go</button>
      </GlareHover>,
    );
    const button = screen.getByRole("button", { name: "Go" });
    expect(button).toBeVisible();
    fireEvent.pointerEnter(button.parentElement as HTMLElement);
    expect(entered).toBe(1);
  });
  it("picks the entry edge from the pointer position", () => {
    expect(glareEntrySide(2, 50, 200, 100)).toBe("left");
    expect(glareEntrySide(198, 50, 200, 100)).toBe("right");
    expect(glareEntrySide(100, 1, 200, 100)).toBe("top");
    expect(glareEntrySide(100, 99, 200, 100)).toBe("bottom");
  });
  it("is static when disabled or under reduced motion", () => {
    const { container, rerender } = render(<GlareHover disabled>Off</GlareHover>);
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    rerender(
      <MotionConfig reducedMotion="always">
        <GlareHover>Calm</GlareHover>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    expect(renderToString(<GlareHover>Server</GlareHover>)).toContain("data-pui-glare");
  });
});
