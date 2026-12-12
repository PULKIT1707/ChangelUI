import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OrderTracker } from "../../src/components/order-tracker";
describe("OrderTracker", () => {
  it("marks the current step and toggles the history", () => {
    const ref = createRef<HTMLDivElement>();
    render(<OrderTracker ref={ref} className="mt-4" current={2} eta="Arriving Thursday" trackingNumber="1Z999" events={[{ time: "9:14 AM", label: "Departed facility" }]} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-status", "on-track");
    const progress = screen.getByRole("list", { name: "Shipment progress" });
    expect(progress.querySelector("[aria-current=step]")?.textContent).toContain("Shipped");
    expect(screen.getByRole("button", { name: "Copy tracking number 1Z999" })).toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: /Show details/ });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Departed facility")).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<OrderTracker current={4} />)).toContain("Delivered");
  });
});
