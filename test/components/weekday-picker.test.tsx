import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { WeekdayPicker } from "../../src/components/weekday-picker";

describe("WeekdayPicker", () => {
  it("toggles days, sorts the value and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<WeekdayPicker ref={ref} defaultValue={[5]} onValueChange={onValueChange} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    fireEvent.click(screen.getByRole("button", { name: "Monday" }));
    expect(onValueChange).toHaveBeenLastCalledWith([1, 5]);
    expect(screen.getByRole("button", { name: "Monday" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Mon and Fri")).toBeInTheDocument();
  });
  it("applies presets and moves focus with arrow keys", () => {
    render(<WeekdayPicker />);
    fireEvent.click(screen.getByRole("button", { name: "Weekdays" }));
    expect(screen.getByText("Every weekday")).toBeInTheDocument();
    const monday = screen.getByRole("button", { name: "Monday" });
    monday.focus();
    fireEvent.keyDown(monday, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Tuesday" })).toHaveFocus();
  });
  it("renders on the server", () => {
    expect(renderToString(<WeekdayPicker defaultValue={[0, 6]} />)).toContain("Weekends");
  });
});
