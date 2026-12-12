import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { NaturalDateInput, parseNaturalDate } from "../../src/components/natural-date-input";

const NOW = new Date(2026, 10, 16, 10, 0); // Monday

describe("NaturalDateInput", () => {
  it("previews and commits a phrase on Enter", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<NaturalDateInput ref={ref} className="mt-4" now={NOW} onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    const input = screen.getByLabelText("Due date");
    fireEvent.change(input, { target: { value: "fri 3pm" } });
    expect(screen.getByText(/Fri, Nov 20, 2026 at 3:00 PM/)).toBeInTheDocument();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("2026-11-20T15:00");
    expect(input).toHaveValue("Fri, Nov 20, 2026 at 3:00 PM");
  });

  it("flags text it can't read (a11y)", () => {
    render(<NaturalDateInput now={NOW} />);
    const input = screen.getByLabelText("Due date");
    fireEvent.change(input, { target: { value: "whenever" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/Couldn't read that date/)).toBeInTheDocument();
  });

  it("parses phrases and renders on the server", () => {
    expect(parseNaturalDate("tomorrow 9am", NOW)).toEqual({ date: "2026-11-17", time: "09:00" });
    expect(parseNaturalDate("next fri", NOW)).toEqual({ date: "2026-11-27" });
    expect(parseNaturalDate("dec 24", NOW)).toEqual({ date: "2026-12-24" });
    expect(parseNaturalDate("in 2 weeks", NOW)).toEqual({ date: "2026-11-30" });
    expect(parseNaturalDate("end of month", NOW)).toEqual({ date: "2026-11-30" });
    expect(renderToString(<NaturalDateInput defaultValue="2026-12-24" />)).toContain("Thu, Dec 24, 2026");
  });
});
