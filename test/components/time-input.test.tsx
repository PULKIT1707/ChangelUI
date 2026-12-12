import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TimeInput } from "../../src/components/time-input";

describe("TimeInput", () => {
  it("fills from typed digits and the period key", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<TimeInput ref={ref} className="mt-4" onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    const hours = screen.getByRole("spinbutton", { name: "Hours" });
    hours.focus();
    fireEvent.keyDown(hours, { key: "9" });
    const minutes = screen.getByRole("spinbutton", { name: "Minutes" });
    expect(minutes).toHaveFocus();
    fireEvent.keyDown(minutes, { key: "3" });
    fireEvent.keyDown(minutes, { key: "0" });
    expect(onValueChange).toHaveBeenLastCalledWith("09:30");
    fireEvent.keyDown(screen.getByRole("spinbutton", { name: "AM/PM" }), { key: "p" });
    expect(onValueChange).toHaveBeenLastCalledWith("21:30");
  });

  it("is a labelled group of spinbuttons that step with arrows (a11y)", () => {
    const onValueChange = vi.fn();
    render(<TimeInput label="Start" hourCycle={24} defaultValue="23:55" onValueChange={onValueChange} />);
    expect(screen.getByRole("group", { name: "Start" })).toBeInTheDocument();
    const minutes = screen.getByRole("spinbutton", { name: "Minutes" });
    expect(minutes).toHaveAttribute("aria-valuenow", "55");
    fireEvent.keyDown(minutes, { key: "ArrowUp" });
    expect(onValueChange).toHaveBeenLastCalledWith("23:00");
    fireEvent.keyDown(minutes, { key: "Backspace" });
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("renders on the server", () => {
    expect(renderToString(<TimeInput defaultValue="14:05" />)).toContain("PM");
  });
});
