import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { detectCardBrand, formatCardNumber, luhnCheck, PaymentCardInput } from "../../src/components/payment-card-input";
const NOW = new Date("2026-10-15T12:00:00Z");
describe("PaymentCardInput", () => {
  it("labels every field with autofill hints, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<PaymentCardInput ref={ref} className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByLabelText("Card number")).toHaveAttribute("autocomplete", "cc-number");
    expect(screen.getByLabelText("Expiry")).toHaveAttribute("autocomplete", "cc-exp");
    expect(screen.getByLabelText("Security code")).toHaveAttribute("autocomplete", "cc-csc");
    expect(screen.getByLabelText("Name on card")).toHaveAttribute("autocomplete", "cc-name");
  });
  it("formats by brand, detects it and reports the value", () => {
    const onChange = vi.fn();
    const { container } = render(<PaymentCardInput onValueChange={onChange} now={NOW} />);
    const number = screen.getByLabelText("Card number");
    fireEvent.change(number, { target: { value: "378282246310005" } });
    expect(number).toHaveValue("3782 822463 10005");
    expect(container.firstElementChild).toHaveAttribute("data-brand", "amex");
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ number: "378282246310005" }), expect.objectContaining({ brand: "amex", complete: false }));
    const expiry = screen.getByLabelText("Expiry");
    fireEvent.change(expiry, { target: { value: "4" } });
    expect(expiry).toHaveValue("04");
    fireEvent.change(expiry, { target: { value: "0428" } });
    expect(expiry).toHaveValue("04/28");
  });
  it("shows errors on blur and clears them when fixed (a11y)", () => {
    render(<PaymentCardInput now={NOW} showName={false} />);
    const number = screen.getByLabelText("Card number");
    fireEvent.change(number, { target: { value: "4242424242424241" } });
    fireEvent.blur(number);
    expect(number).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Check the card number for a typo")).toBeInTheDocument();
    fireEvent.change(number, { target: { value: "4242424242424242" } });
    expect(number).not.toHaveAttribute("aria-invalid");
    const expiry = screen.getByLabelText("Expiry");
    fireEvent.change(expiry, { target: { value: "09/26" } });
    fireEvent.blur(expiry);
    expect(screen.getByText("This card has expired")).toBeInTheDocument();
  });
  it("exposes the helpers and renders on the server", () => {
    expect(detectCardBrand("5555 5555 5555 4444")).toBe("mastercard");
    expect(detectCardBrand("4111")).toBe("visa");
    expect(luhnCheck("4111 1111 1111 1111")).toBe(true);
    expect(luhnCheck("4111 1111 1111 1112")).toBe(false);
    expect(formatCardNumber("4111111111111111")).toBe("4111 1111 1111 1111");
    expect(renderToString(<PaymentCardInput />)).toContain("Card number");
  });
});
