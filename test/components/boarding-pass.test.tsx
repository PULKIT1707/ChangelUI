import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { arcPoint, barcodeBars, BoardingPass } from "../../src/components/boarding-pass";
const base = { from: { code: "LIS", city: "Lisbon" }, to: { code: "CPH", city: "Copenhagen" }, passenger: "Ada", flight: "NW 4", seat: "2A" };
describe("BoardingPass", () => {
  it("renders an article with a full name, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(<BoardingPass ref={ref} {...base} status="delayed" statusNote="New time 09:25" className="mt-4" />);
    const root = screen.getByRole("article", { name: "Boarding pass, flight NW 4 from Lisbon to Copenhagen, Delayed, New time 09:25" });
    expect(ref.current).toBe(root);
    expect(root.className).toContain("mt-4");
    expect(screen.getByText("Seat").nextElementSibling).toHaveTextContent("2A");
  });
  it("toggles scan mode with a pressed button (a11y)", () => {
    const onChange = vi.fn();
    render(<BoardingPass {...base} onScanModeChange={onChange} />);
    const btn = screen.getByRole("button", { name: /scan mode/i });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(btn);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Done scanning" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img", { name: "Barcode for Ada, flight NW 4" })).toBeInTheDocument();
  });
  it("is deterministic and keeps the plane on the arc", () => {
    expect(barcodeBars("NW4")).toEqual(barcodeBars("NW4"));
    expect(barcodeBars("NW4").every((w) => w >= 1 && w <= 4)).toBe(true);
    expect(arcPoint(0)).toMatchObject({ x: 0, y: 40 });
    expect(arcPoint(0.5).y).toBeLessThan(10);
    expect(arcPoint(2).x).toBe(200);
  });
  it("renders on the server", () => {
    expect(renderToString(<BoardingPass {...base} />)).toContain("LIS");
  });
});
