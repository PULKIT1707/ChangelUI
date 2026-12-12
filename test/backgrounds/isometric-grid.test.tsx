import { fireEvent, render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { IsometricGrid } from "../../src/backgrounds/isometric-grid";

describe("IsometricGrid", () => {
  it("renders cols x rows tiles, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<IsometricGrid ref={ref} cols={4} rows={3} className="opacity-50" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-mask", "radial");
    expect(root).toHaveAttribute("data-state", "animated");
    expect(root?.className).toContain("opacity-50");
    expect(root?.querySelectorAll("[data-tile]")).toHaveLength(12);
  });
  it("lights the tile under the pointer", () => {
    const { container } = render(<IsometricGrid cols={2} rows={2} ambient={false} />);
    const tile = container.querySelector("[data-tile]")!;
    fireEvent.pointerOver(tile);
    expect(tile).toHaveAttribute("data-lit");
  });
  it("is hidden from assistive technology (a11y)", () => {
    const { container } = render(<IsometricGrid mask="none" />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
  it("is static under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <IsometricGrid cols={2} rows={2} />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    const tile = container.querySelector("[data-tile]")!;
    fireEvent.pointerOver(tile);
    expect(tile).not.toHaveAttribute("data-lit");
  });
  it("renders on the server", () => {
    expect(renderToString(<IsometricGrid cols={2} rows={2} />)).toContain('aria-hidden="true"');
  });
});
