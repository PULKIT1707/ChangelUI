import { act, fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ShuffleGrid } from "../../src/effects/shuffle-grid";

const tiles = ["A", "B", "C", "D"].map((t) => <span key={t}>{t}</span>);

describe("ShuffleGrid", () => {
  it("renders the tiles in DOM order, forwards the ref and pauses on demand", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <ShuffleGrid ref={ref} className="mt-4">
        {tiles}
      </ShuffleGrid>,
    );
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(container.querySelectorAll("[data-tile]")).toHaveLength(4);
    expect(ref.current).toHaveAttribute("data-state", "running");
    fireEvent.click(screen.getByRole("button", { name: "Pause shuffling" }));
    expect(ref.current).toHaveAttribute("data-state", "paused");
    expect(screen.getByRole("button", { name: "Play shuffling" })).toHaveAttribute("aria-pressed", "true");
  });

  it("moves tiles with CSS order on each interval", () => {
    vi.useFakeTimers();
    const { container } = render(<ShuffleGrid intervalMs={100}>{tiles}</ShuffleGrid>);
    const orders = () => [...container.querySelectorAll<HTMLElement>("[data-tile]")].map((el) => el.style.order).join();
    const before = orders();
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(orders()).not.toBe(before);
    expect(container.querySelector("[data-tile='0']")).toHaveTextContent("A");
    vi.useRealTimers();
  });

  it("stays still under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <ShuffleGrid>{tiles}</ShuffleGrid>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders on the server", () => {
    expect(renderToString(<ShuffleGrid>{tiles}</ShuffleGrid>)).toContain("order:0");
  });
});
