import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { StockIndicator } from "../../src/components/stock-indicator";
describe("StockIndicator", () => {
  it("shows low, out and notify states", () => {
    const ref = createRef<HTMLDivElement>();
    const onNotify = vi.fn();
    const { rerender } = render(<StockIndicator ref={ref} quantity={3} className="mt-4" />);
    expect(ref.current).toHaveAttribute("data-level", "low");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText("Only 3 left")).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "Stock level" })).toHaveAttribute("aria-valuenow", "3");
    rerender(<StockIndicator ref={ref} quantity={0} restock="Back soon" onNotify={onNotify} />);
    expect(ref.current).toHaveAttribute("data-level", "out");
    fireEvent.click(screen.getByRole("button", { name: /Notify me/ }));
    expect(onNotify).toHaveBeenCalled();
  });
  it("renders on the server", () => {
    expect(renderToString(<StockIndicator quantity={40} />)).toContain("In stock");
  });
});
