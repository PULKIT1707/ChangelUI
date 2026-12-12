import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MonthPicker } from "../../src/components/month-picker";
describe("MonthPicker", () => {
  it("selects a month and moves across years with the keyboard", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<MonthPicker ref={ref} className="mt-4" defaultValue="2025-12" onValueChange={onValueChange} max="2026-06" />);
    expect(ref.current?.className).toContain("mt-4");
    const dec = screen.getByRole("button", { name: "December 2025" });
    expect(dec).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(dec, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "January 2026" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "July 2026" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "March 2026" }));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-03");
  });
  it("picks a range and reports its length", () => {
    const onRangeChange = vi.fn();
    render(<MonthPicker mode="range" defaultYear={2025} onRangeChange={onRangeChange} />);
    fireEvent.click(screen.getByRole("button", { name: "June 2025" }));
    fireEvent.click(screen.getByRole("button", { name: "February 2025" }));
    expect(onRangeChange).toHaveBeenLastCalledWith({ start: "2025-02", end: "2025-06" });
    expect(screen.getByRole("status")).toHaveTextContent("5 months");
  });
  it("renders on the server", () => {
    expect(renderToString(<MonthPicker defaultYear={2025} />)).toContain("2025");
  });
});
