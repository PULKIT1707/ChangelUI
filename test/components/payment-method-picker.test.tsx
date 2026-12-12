import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PaymentMethodPicker } from "../../src/components/payment-method-picker";
const methods = [
  { id: "visa", brand: "visa" as const, last4: "4242", expMonth: 8, expYear: 2028 },
  { id: "old", brand: "mastercard" as const, last4: "5100", expMonth: 1, expYear: 2026 },
  { id: "soon", brand: "amex" as const, last4: "0005", expMonth: 12, expYear: 2026 },
];
describe("PaymentMethodPicker", () => {
  it("selects with arrows, skips expired cards and flags expiry", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<PaymentMethodPicker ref={ref} className="mt-4" methods={methods} defaultMethodId="visa" now={new Date(2026, 10, 30)} onValueChange={onValueChange} onAdd={() => {}} />);
    expect(ref.current?.className).toContain("mt-4");
    const visa = screen.getByRole("radio", { name: /Visa •••• 4242/ });
    expect(visa).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: /5100/ })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("Expired 01/26")).toBeInTheDocument();
    expect(screen.getByText("Expires soon · 12/26")).toBeInTheDocument();
    fireEvent.keyDown(visa, { key: "ArrowDown" });
    expect(onValueChange).toHaveBeenLastCalledWith("soon");
    expect(screen.getByRole("radio", { name: /0005/ })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Add payment method" })).toBeInTheDocument();
  });
  it("renders on the server without expiry badges", () => {
    const html = renderToString(<PaymentMethodPicker methods={methods} />);
    expect(html).toContain("4242");
    expect(html).not.toContain("Expired");
  });
});
