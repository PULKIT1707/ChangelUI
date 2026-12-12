import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AddToCalendar, buildIcs, googleCalendarUrl } from "../../src/components/add-to-calendar";
const event = { title: "Launch, review; demo", start: "2026-12-09T15:00:00Z", end: "2026-12-09T16:30:00Z", location: "Room 4" };
describe("AddToCalendar", () => {
  it("opens a keyboard menu with provider links", () => {
    const ref = createRef<HTMLDivElement>();
    const onSelect = vi.fn();
    render(<AddToCalendar ref={ref} className="mt-4" event={event} onSelect={onSelect} />);
    expect(ref.current?.className).toContain("mt-4");
    const trigger = screen.getByRole("button", { name: /Add to calendar/ });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const items = screen.getAllByRole("menuitem");
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveFocus();
    expect(items[0]).toHaveAttribute("href", expect.stringContaining("dates=20261209T150000Z%2F20261209T163000Z"));
    fireEvent.keyDown(items[0]!, { key: "ArrowUp" });
    expect(items[3]).toHaveFocus();
    fireEvent.keyDown(items[3]!, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(onSelect).not.toHaveBeenCalled();
  });
  it("builds escaped ICS text and URLs", () => {
    const ics = buildIcs(event, new Date("2026-12-01T00:00:00Z"));
    expect(ics).toContain("DTSTART:20261209T150000Z");
    expect(ics).toContain("SUMMARY:Launch\\, review\\; demo");
    expect(ics).toContain("DTSTAMP:20261201T000000Z");
    expect(googleCalendarUrl({ title: "Day off", start: new Date(2026, 11, 24), allDay: true })).toContain("dates=20261224%2F20261225");
  });
  it("renders on the server", () => {
    expect(renderToString(<AddToCalendar event={event} />)).toContain("Add to calendar");
  });
});
