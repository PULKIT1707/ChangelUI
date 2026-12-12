import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreHours } from "../../src/components/store-hours";
const hours = [{ day: 3, open: "09:00", close: "18:00" }, { day: 4, open: "09:00", close: "18:00" }];
const wed = (h: number, m = 0) => new Date(Date.UTC(2024, 0, 3, h, m));
describe("StoreHours", () => {
  it("computes open, closing soon and closed in the store zone", () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(<StoreHours ref={ref} hours={hours} timeZone="UTC" now={wed(10)} />);
    expect(ref.current).toHaveAttribute("data-state", "open");
    rerender(<StoreHours ref={ref} hours={hours} timeZone="UTC" now={wed(17, 30)} />);
    expect(ref.current).toHaveAttribute("data-state", "soon");
    expect(screen.getByText("Closes in 30 min")).toBeInTheDocument();
    rerender(<StoreHours ref={ref} hours={hours} timeZone="UTC" now={wed(20)} locale="en-US" />);
    expect(ref.current).toHaveAttribute("data-state", "closed");
    expect(screen.getByText("Opens tomorrow 9 AM")).toBeInTheDocument();
  });
  it("toggles the weekly table", () => {
    render(<StoreHours hours={hours} timeZone="UTC" now={wed(10)} />);
    const btn = screen.getByRole("button", { expanded: false });
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("list", { name: "Weekly hours" }).querySelector("[aria-current=date]")).not.toBeNull();
  });
  it("renders on the server", () => {
    expect(renderToString(<StoreHours hours={hours} />)).toContain("Hours");
  });
});
