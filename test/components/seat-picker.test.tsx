import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { findBestSeats, SeatPicker, type SeatRow, type SeatTier } from "../../src/components/seat-picker";
const TIERS: SeatTier[] = [
  { id: "std", label: "Standard", price: 40 },
  { id: "vip", label: "VIP", price: 90 },
];
const ROWS: SeatRow[] = [
  { label: "A", seats: [{ id: "A1", tier: "vip" }, { id: "A2", tier: "vip", taken: true }, null, { id: "A3", tier: "vip", accessible: true }] },
  { label: "B", seats: [{ id: "B1" }, { id: "B2" }, null, { id: "B3" }, { id: "B4" }] },
  { label: "C", seats: [{ id: "C1" }, { id: "C2" }, { id: "C3" }, { id: "C4" }, { id: "C5" }] },
];
describe("SeatPicker", () => {
  it("names seats with row, number, tier and price, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<SeatPicker ref={ref} rows={ROWS} tiers={TIERS} className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("grid", { name: "Seat map" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Row A, seat 3, VIP, $90, wheelchair accessible" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Row A, seat 2, VIP, $90, taken" })).toHaveAttribute("aria-disabled", "true");
  });
  it("toggles seats, caps at max and totals the picks (a11y)", () => {
    const onChange = vi.fn();
    const { container } = render(<SeatPicker rows={ROWS} tiers={TIERS} max={2} onValueChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /^Row A, seat 1,/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Row B, seat 1,/ }));
    expect(onChange).toHaveBeenLastCalledWith(["A1", "B1"]);
    expect(container.querySelector("[data-pui-seat-total]")).toHaveTextContent("$130");
    fireEvent.click(screen.getByRole("button", { name: /^Row C, seat 1,/ }));
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("status")).toHaveTextContent("You can pick up to 2 seats");
    fireEvent.click(screen.getByRole("button", { name: "Remove A1" }));
    expect(onChange).toHaveBeenLastCalledWith(["B1"]);
  });
  it("moves with arrows across aisles and rows", () => {
    render(<SeatPicker rows={ROWS} tiers={TIERS} />);
    const b2 = screen.getByRole("button", { name: /^Row B, seat 2,/ });
    b2.focus();
    fireEvent.keyDown(b2, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: /^Row B, seat 3,/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: /^Row C, seat 4,/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: "Home" });
    expect(screen.getByRole("button", { name: /^Row C, seat 1,/ })).toHaveFocus();
  });
  it("finds the best seats together", () => {
    expect(findBestSeats(ROWS, 3)).toEqual(["C2", "C3", "C4"]);
    expect(findBestSeats(ROWS, 6)).toBeNull();
    const onChange = vi.fn();
    render(<SeatPicker rows={ROWS} tiers={TIERS} defaultQuantity={2} onValueChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Best seats" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.arrayContaining([expect.stringMatching(/^[BC]/)]));
    expect(onChange.mock.lastCall?.[0]).toHaveLength(2);
  });
  it("renders on the server", () => {
    expect(renderToString(<SeatPicker rows={ROWS} tiers={TIERS} />)).toContain("Stage");
  });
});
