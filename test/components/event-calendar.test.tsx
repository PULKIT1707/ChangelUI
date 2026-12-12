import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EventCalendar } from "../../src/components/event-calendar";

const events = [
  { id: "a", title: "Standup", date: "2026-03-10", time: "09:30" },
  { id: "b", title: "Review", date: "2026-03-10", time: "11:00" },
  { id: "c", title: "Lunch", date: "2026-03-10", time: "12:30" },
  { id: "d", title: "Retro", date: "2026-03-10", time: "16:00" },
  { id: "e", title: "Offsite", date: "2026-03-18", end: "2026-03-19" },
];

describe("EventCalendar", () => {
  it("forwards the ref, merges className and folds busy days", () => {
    const ref = createRef<HTMLDivElement>();
    render(<EventCalendar ref={ref} events={events} defaultMonth="2026-03" today="2026-03-12" className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    const more = screen.getByRole("button", { name: "+2 more" });
    fireEvent.click(more);
    expect(screen.getByRole("dialog")).toHaveTextContent("Retro");
    expect(screen.getAllByText("Offsite")).toHaveLength(1);
  });

  it("moves focus and month with the keyboard (a11y)", () => {
    const onMonthChange = vi.fn();
    render(<EventCalendar events={events} defaultMonth="2026-03" today="2026-03-12" onMonthChange={onMonthChange} />);
    const cell = document.querySelector<HTMLElement>('[data-date="2026-03-01"]');
    expect(cell).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("grid")).toBeInTheDocument();
    fireEvent.keyDown(cell as HTMLElement, { key: "PageDown" });
    expect(onMonthChange).toHaveBeenCalledWith("2026-04");
  });

  it("renders on the server", () => {
    expect(renderToString(<EventCalendar events={events} defaultMonth="2026-03" />)).toContain("March 2026");
  });
});
