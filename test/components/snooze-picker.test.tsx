import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SnoozePicker } from "../../src/components/snooze-picker";
// Wednesday 2026-11-11 10:00 local time.
const now = new Date(2026, 10, 11, 10, 0);
describe("SnoozePicker", () => {
  it("renders a named menu, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SnoozePicker ref={ref} now={now} className="mt-4" />);
    const menu = screen.getByRole("menu", { name: "Snooze until" });
    expect(ref.current).toBe(menu);
    expect(menu.className).toContain("mt-4");
    expect(screen.getAllByRole("menuitem")).toHaveLength(5);
  });
  it("resolves presets and picks with a number key (a11y)", () => {
    const onSnooze = vi.fn();
    render(<SnoozePicker now={now} onSnooze={onSnooze} />);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "2" });
    const [date, id] = onSnooze.mock.calls[0] as [Date, string];
    expect(id).toBe("tomorrow");
    expect(date.getDate()).toBe(12);
    expect(date.getHours()).toBe(9);
  });
  it("hides presets that no longer make sense", () => {
    render(<SnoozePicker now={new Date(2026, 10, 15, 22, 0)} allowCustom={false} />);
    expect(screen.queryByText("Later today")).toBeNull();
    expect(screen.queryByText("This weekend")).toBeNull();
    expect(screen.getByText("Tomorrow")).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<SnoozePicker />)).toContain("Tomorrow");
  });
});
