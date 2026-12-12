import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DurationInput, durationToText, parseDuration } from "../../src/components/duration-input";
describe("DurationInput", () => {
  it("parses common formats", () => {
    expect(parseDuration("1h 30m")?.seconds).toBe(5400);
    expect(parseDuration("1:30")?.seconds).toBe(5400);
    expect(parseDuration("1.5 hours")?.seconds).toBe(5400);
    expect(parseDuration("90")?.seconds).toBe(5400);
    expect(parseDuration("2 days and 3h")?.seconds).toBe(183600);
    expect(parseDuration("soon")).toBeNull();
    expect(durationToText(5400, "long")).toBe("1 hour 30 minutes");
  });
  it("forwards the ref, reports seconds and steps with arrows (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<DurationInput ref={ref} className="mt-4" onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    const input = screen.getByRole("spinbutton", { name: "Duration" });
    fireEvent.change(input, { target: { value: "1h 30m" } });
    expect(onValueChange).toHaveBeenLastCalledWith(5400);
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(onValueChange).toHaveBeenLastCalledWith(5460);
    fireEvent.change(input, { target: { value: "later" } });
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
  it("renders on the server", () => {
    expect(renderToString(<DurationInput defaultValue={900} />)).toContain("15m");
  });
});
