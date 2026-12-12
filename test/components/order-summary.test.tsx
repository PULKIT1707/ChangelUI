import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { OrderSummary, type OrderItem } from "../../src/components/order-summary";
const items: OrderItem[] = [
  { id: "a", name: "Mug", price: 12, quantity: 2 },
  { id: "b", name: "Tote", price: 20, quantity: 1 },
];
describe("OrderSummary", () => {
  it("renders a named region with the total and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<OrderSummary ref={ref} items={items} locale="en-US" shipping={5} className="mt-4" />);
    const region = screen.getByRole("region", { name: "Order summary" });
    expect(ref.current).toBe(region);
    expect(region.className).toContain("mt-4");
    expect(screen.getByRole("status")).toHaveTextContent("Total $49.00");
  });
  it("steps quantity and applies a promo code (a11y)", async () => {
    const onQuantityChange = vi.fn();
    render(
      <OrderSummary
        items={items}
        locale="en-US"
        onQuantityChange={onQuantityChange}
        onApplyCode={(code) => (code === "SAVE10" ? { ok: true, discount: { code, type: "percent", value: 10 } } : { ok: false, message: "Unknown code" })}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Increase quantity of Mug" }));
    expect(onQuantityChange).toHaveBeenCalledWith("a", 3);
    fireEvent.change(screen.getByRole("textbox", { name: "Promo code" }), { target: { value: "nope" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Unknown code");
    fireEvent.change(screen.getByRole("textbox", { name: "Promo code" }), { target: { value: "SAVE10" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Total $39.60"));
  });
  it("renders on the server", () => {
    expect(renderToString(<OrderSummary items={items} />)).toContain("Mug");
  });
});
