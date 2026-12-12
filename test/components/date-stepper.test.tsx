import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DateStepper, periodRange } from "../../src/components/date-stepper";

describe("DateStepper", () => {
  it("forwards the ref and steps by week", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<DateStepper ref={ref} className="mt-4" today="2026-11-16" weekStartsOn={1} onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("button", { name: "Next week" }));
    expect(onValueChange).toHaveBeenCalledWith("2026-11-23", { start: "2026-11-23", end: "2026-11-29" });
  });

  it("supports arrow keys and announces the range (a11y)", () => {
    render(<DateStepper today="2026-11-16" defaultPeriod="month" />);
    expect(screen.getByRole("status")).toHaveTextContent("Showing November 2026");
    fireEvent.keyDown(screen.getByRole("button", { name: "Previous month" }), { key: "ArrowLeft" });
    expect(screen.getByRole("status")).toHaveTextContent("Showing October 2026");
    expect(screen.getByRole("button", { name: "Month" })).toHaveAttribute("aria-pressed", "true");
  });

  it("computes ranges and renders on the server", () => {
    expect(periodRange("2026-02-10", "month", 0)).toEqual({ start: "2026-02-01", end: "2026-02-28" });
    expect(renderToString(<DateStepper today="2026-11-16" defaultPeriod="day" />)).toContain("Mon, Nov 16, 2026");
  });
});
