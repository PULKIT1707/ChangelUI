import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DeliveryEstimate } from "../../src/components/delivery-estimate";
afterEach(() => vi.useRealTimers());
describe("DeliveryEstimate", () => {
  it("counts down, turns urgent, switches after the cutoff and edits the postcode", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
    const ref = createRef<HTMLDivElement>();
    const onPostalCodeChange = vi.fn();
    render(<DeliveryEstimate ref={ref} className="mt-4" cutoff="2026-12-01T10:00:30Z" arrival="Tomorrow" nextArrival="Thursday" postalCode="94107" onPostalCodeChange={onPostalCodeChange} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-phase", "urgent");
    expect(screen.getByText("0m 30s")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(31_000);
    });
    expect(ref.current).toHaveAttribute("data-phase", "missed");
    fireEvent.click(screen.getByRole("button", { name: /Change delivery postcode/ }));
    const input = screen.getByLabelText("Delivery postcode");
    fireEvent.change(input, { target: { value: "10001" } });
    fireEvent.submit(input.closest("form")!);
    expect(onPostalCodeChange).toHaveBeenCalledWith("10001");
  });
  it("renders on the server with a placeholder countdown", () => {
    expect(renderToString(<DeliveryEstimate cutoff="2026-12-01T18:00:00Z" arrival="Tomorrow" />)).toContain("Tomorrow");
  });
});
