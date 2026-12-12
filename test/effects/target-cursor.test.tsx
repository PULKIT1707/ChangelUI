import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TargetCursor, targetCursorBox } from "../../src/effects/target-cursor";
describe("TargetCursor", () => {
  it("renders a div, merges className, forwards the ref and composes handlers", () => {
    const ref = createRef<HTMLDivElement>();
    let left = 0;
    const { container } = render(
      <TargetCursor ref={ref} className="mt-4" onPointerLeave={() => left++}>
        Area
      </TargetCursor>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.className).toContain("mt-4");
    expect(root.className).toContain("cursor-none");
    fireEvent.pointerLeave(root);
    expect(left).toBe(1);
    expect(root.querySelector("[data-pui-target-cursor]")).toHaveAttribute("data-visible", "false");
  });
  it("keeps targets reachable and the overlay hidden (a11y)", () => {
    const { container } = render(
      <TargetCursor>
        <button type="button">Buy</button>
      </TargetCursor>,
    );
    expect(screen.getByRole("button", { name: "Buy" })).toBeVisible();
    expect(container.querySelector("[data-pui-target-cursor]")).toHaveAttribute("aria-hidden", "true");
  });
  it("pads the target rect by the gap", () => {
    expect(targetCursorBox({ left: 10, top: 20, width: 100, height: 40 }, 6)).toEqual({ left: 4, top: 14, width: 112, height: 52 });
  });
  it("keeps the native cursor and drops the spin under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <TargetCursor>Calm</TargetCursor>
      </MotionConfig>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).not.toContain("cursor-none");
    expect(root.innerHTML).not.toContain("animate-[spin");
  });
  it("renders hidden on the server", () => {
    expect(renderToString(<TargetCursor>Server</TargetCursor>)).toContain('data-visible="false"');
  });
});
