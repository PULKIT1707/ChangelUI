import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Crosshair, crosshairLabelPlacement } from "../../src/effects/crosshair";

describe("Crosshair", () => {
  it("renders a div, merges className, forwards the ref and composes handlers", () => {
    const ref = createRef<HTMLDivElement>();
    let left = 0;
    const { container } = render(
      <Crosshair ref={ref} className="mt-4" onPointerLeave={() => left++}>
        Chart
      </Crosshair>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-state", "on");
    expect(root.className).toContain("mt-4");
    fireEvent.pointerLeave(root);
    expect(left).toBe(1);
    expect(root.querySelector("[data-pui-crosshair]")).toHaveAttribute("data-visible", "false");
  });
  it("keeps content reachable and the overlay hidden (a11y)", () => {
    const { container } = render(
      <Crosshair>
        <button type="button">Point</button>
      </Crosshair>,
    );
    expect(screen.getByRole("button", { name: "Point" })).toBeVisible();
    expect(container.querySelector("[data-pui-crosshair]")).toHaveAttribute("aria-hidden", "true");
  });
  it("keeps the readout inside the area", () => {
    const area = { width: 200, height: 100 };
    expect(crosshairLabelPlacement({ x: 20, y: 20, ...area }, 50, 20)).toEqual({ left: 30, top: 30 });
    expect(crosshairLabelPlacement({ x: 190, y: 95, ...area }, 50, 20)).toEqual({ left: 130, top: 65 });
  });
  it("drops the fade under reduced motion and can be disabled", () => {
    const { container, rerender } = render(
      <MotionConfig reducedMotion="always">
        <Crosshair>Calm</Crosshair>
      </MotionConfig>,
    );
    expect(container.querySelector("[data-pui-crosshair]")?.className).not.toContain("transition-opacity");
    rerender(<Crosshair disabled>Off</Crosshair>);
    expect(container.firstElementChild).toHaveAttribute("data-state", "off");
  });
  it("renders hidden on the server", () => {
    expect(renderToString(<Crosshair>Server</Crosshair>)).toContain('data-visible="false"');
  });
});
