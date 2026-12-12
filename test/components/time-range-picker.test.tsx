import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { resolveTimeExpression, TimeRangePicker } from "../../src/components/time-range-picker";

const NOW = new Date(2026, 10, 16, 14, 30);

describe("TimeRangePicker", () => {
  it("opens, applies a preset and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<TimeRangePicker ref={ref} className="mt-4" now={NOW} onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("button", { name: "Time range: Last 1 hour" }));
    fireEvent.click(screen.getByRole("button", { name: "Last 7 days" }));
    expect(onValueChange).toHaveBeenCalledWith({ from: "now-7d", to: "now" }, { from: new Date(2026, 10, 9, 14, 30), to: NOW });
  });

  it("exposes the panel as a labelled dialog and closes on Escape (a11y)", () => {
    render(<TimeRangePicker now={NOW} />);
    const trigger = screen.getByRole("button", { name: /Time range/ });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Time range" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByLabelText("From"), { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("resolves expressions and renders on the server", () => {
    expect(resolveTimeExpression("now-1d/d", NOW)).toEqual(new Date(2026, 10, 15));
    expect(resolveTimeExpression("6h", NOW)).toEqual(new Date(2026, 10, 16, 8, 30));
    expect(resolveTimeExpression("soon", NOW)).toBeNull();
    expect(renderToString(<TimeRangePicker defaultValue={{ from: "now-24h", to: "now" }} />)).toContain("Last 24 hours");
  });
});
