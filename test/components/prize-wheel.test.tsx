import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PrizeWheel } from "../../src/components/prize-wheel";

const segments = [{ label: "10% off" }, { label: "Free shipping", weight: 2 }, { label: "Try again" }];

describe("PrizeWheel", () => {
  it("draws one slice per segment with a labelled wheel and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<PrizeWheel ref={ref} segments={segments} className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(container.querySelectorAll("[data-slice]")).toHaveLength(3);
    expect(screen.getByRole("img", { name: /3 prizes: 10% off, Free shipping, Try again/ })).toBeInTheDocument();
    expect(container.querySelector("[data-slice] path")?.getAttribute("d")).toMatch(/^M /);
  });

  it("lands on the server-chosen result and announces it under reduced motion", () => {
    const onResult = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <PrizeWheel segments={segments} result={1} onResult={onResult} />
      </MotionConfig>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Spin" }));
    expect(onResult).toHaveBeenCalledWith(1, segments[1]);
    expect(screen.getByRole("status")).toHaveTextContent("You won: Free shipping");
  });

  it("renders on the server", () => {
    expect(renderToString(<PrizeWheel segments={segments} />)).toContain('data-state="idle"');
  });
});
