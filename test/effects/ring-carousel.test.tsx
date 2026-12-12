import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { RingCarousel, ringRadius } from "../../src/effects/ring-carousel";

const items = ["Harbor", "Northwind", "Lumen", "Fieldnote", "Okra"].map((title) => ({ title }));

describe("RingCarousel", () => {
  it("renders a carousel region, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<RingCarousel ref={ref} items={items} className="mt-4" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("aria-roledescription", "carousel");
    expect(root).toHaveAttribute("data-index", "0");
    expect(root?.className).toContain("mt-4");
  });
  it("keeps only the front card in the tab order and turns with the arrow keys (a11y)", () => {
    const onIndexChange = vi.fn();
    render(<RingCarousel items={items} onIndexChange={onIndexChange} />);
    const front = screen.getByRole("button", { name: "Harbor, 1 of 5" });
    expect(front).toHaveAttribute("tabindex", "0");
    front.focus();
    fireEvent.keyDown(front, { key: "ArrowLeft" });
    expect(onIndexChange).toHaveBeenLastCalledWith(4);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Okra, 5 of 5" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
  });
  it("selects the front card and turns to a clicked side card", () => {
    const onSelect = vi.fn();
    const { container } = render(<RingCarousel items={items} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Harbor, 1 of 5" }));
    expect(onSelect).toHaveBeenCalledWith(items[0], 0);
    fireEvent.click(container.querySelector('[aria-label="Lumen, 3 of 5"]') as Element);
    expect(container.firstElementChild).toHaveAttribute("data-index", "2");
  });
  it("seats the cards on a ring and never autoplays under reduced motion", () => {
    expect(ringRadius(4, 180, 20)).toBe(100);
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <RingCarousel items={items} autoplay={2} />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "idle");
  });
  it("renders on the server", () => {
    const html = renderToString(<RingCarousel items={items} />);
    expect(html).toContain("Harbor");
    expect(html).toContain('data-index="0"');
  });
});
