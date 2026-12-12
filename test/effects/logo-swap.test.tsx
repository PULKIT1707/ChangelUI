import { act, fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LogoSwap } from "../../src/effects/logo-swap";

const logos = ["Acme", "Globex", "Initech", "Umbrella"].map((name) => ({ name }));

describe("LogoSwap", () => {
  afterEach(() => vi.useRealTimers());
  it("lists every name for assistive tech, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<LogoSwap ref={ref} logos={logos} slots={2} className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("list", { name: "Customers" }).querySelectorAll("li")).toHaveLength(4);
    expect(ref.current).toHaveAttribute("data-state", "playing");
  });
  it("swaps one slot per interval and pauses with the button", () => {
    vi.useFakeTimers();
    const { container } = render(<LogoSwap logos={logos} slots={2} interval={1} />);
    const grid = container.querySelector("[aria-hidden='true']")!;
    expect(grid.textContent).toContain("Acme");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(grid.textContent).toContain("Initech");
    fireEvent.click(screen.getByRole("button", { name: "Pause logos" }));
    expect(container.firstElementChild).toHaveAttribute("data-state", "paused");
  });
  it("stays static under reduced motion or with a small pool", () => {
    const { container, rerender } = render(
      <MotionConfig reducedMotion="always">
        <LogoSwap logos={logos} slots={2} />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    rerender(<LogoSwap logos={logos} slots={4} />);
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("renders on the server", () => {
    expect(renderToString(<LogoSwap logos={logos} />)).toContain("Customers");
  });
});
