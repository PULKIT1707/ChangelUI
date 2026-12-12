import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TimeTracker } from "../../src/components/time-tracker";
afterEach(() => vi.useRealTimers());
describe("TimeTracker", () => {
  it("starts, ticks, stops and logs an entry", () => {
    vi.useFakeTimers();
    const ref = createRef<HTMLDivElement>();
    const onStop = vi.fn();
    render(<TimeTracker ref={ref} className="mt-4" projects={["Design", "Build"]} defaultTask="Landing page" onStop={onStop} />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("button", { name: "Start timer for Landing page" }));
    act(() => {
      vi.advanceTimersByTime(65_000);
    });
    expect(screen.getByRole("timer")).toHaveTextContent("00:01:05");
    fireEvent.click(screen.getByRole("button", { name: "Stop timer for Landing page" }));
    expect(onStop).toHaveBeenCalledWith(expect.objectContaining({ task: "Landing page", project: "Design" }));
    expect(screen.getByRole("list", { name: "Today's entries" })).toHaveTextContent("1m");
    fireEvent.click(screen.getByRole("button", { name: "Delete entry Landing page" }));
  });
  it("renders on the server", () => {
    expect(renderToString(<TimeTracker />)).toContain("No time logged yet today.");
  });
});
