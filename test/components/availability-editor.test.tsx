import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AvailabilityEditor, findAvailabilityIssues, mergeTimeRanges } from "../../src/components/availability-editor";

describe("AvailabilityEditor", () => {
  it("switches days on and off and remembers the hours", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<AvailabilityEditor ref={ref} hourCycle={24} timezone="Europe/Berlin" defaultValue={{ mon: [{ start: "10:00", end: "14:00" }] }} onValueChange={onValueChange} />);
    expect(ref.current).toHaveAttribute("role", "group");
    expect(screen.getByText("4h a week · 1 day")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "Monday available" }));
    expect(onValueChange.mock.lastCall?.[0].mon).toEqual([]);
    fireEvent.click(screen.getByRole("switch", { name: "Monday available" }));
    expect(onValueChange.mock.lastCall?.[0].mon).toEqual([{ start: "10:00", end: "14:00" }]);
    fireEvent.click(screen.getByRole("switch", { name: "Tuesday available" }));
    expect(onValueChange.mock.lastCall?.[0].tue).toEqual([{ start: "09:00", end: "17:00" }]);
  });

  it("flags overlaps and merges them (a11y)", async () => {
    render(
      <AvailabilityEditor
        hourCycle={24}
        defaultValue={{
          wed: [
            { start: "09:00", end: "13:00" },
            { start: "12:00", end: "17:00" },
          ],
        }}
      />,
    );
    const end = screen.getByRole("combobox", { name: "Wednesday end, range 2" });
    expect(end).toHaveAttribute("aria-invalid", "true");
    expect(end).toHaveAccessibleDescription(/12:00–17:00 overlaps 09:00–13:00/);
    fireEvent.click(screen.getByRole("button", { name: "Merge" }));
    await waitFor(() => expect(screen.queryByRole("combobox", { name: "Wednesday end, range 2" })).not.toBeInTheDocument());
    expect(screen.getByRole("combobox", { name: "Wednesday end" })).toHaveValue(String(17 * 60));
  });

  it("copies a day to others", () => {
    const onValueChange = vi.fn();
    render(<AvailabilityEditor hourCycle={24} defaultValue={{ mon: [{ start: "08:00", end: "12:00" }] }} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy Monday hours to other days" }));
    fireEvent.click(screen.getByRole("button", { name: "Weekdays" }));
    fireEvent.click(screen.getByRole("button", { name: "Copy to 4 days" }));
    const week = onValueChange.mock.lastCall?.[0];
    expect(week.fri).toEqual([{ start: "08:00", end: "12:00" }]);
    expect(week.sat).toEqual([]);
  });

  it("validates and merges ranges as helpers and renders on the server", () => {
    expect(findAvailabilityIssues({ mon: [{ start: "12:00", end: "10:00" }] })).toEqual([{ day: "mon", index: 0, kind: "order" }]);
    expect(
      mergeTimeRanges([
        { start: "13:00", end: "15:00" },
        { start: "09:00", end: "12:00" },
        { start: "11:30", end: "13:00" },
      ]),
    ).toEqual([{ start: "09:00", end: "15:00" }]);
    expect(renderToString(<AvailabilityEditor hourCycle={12} defaultValue={{ fri: [{ start: "09:00", end: "17:00" }] }} />)).toContain("9:00am");
  });
});
