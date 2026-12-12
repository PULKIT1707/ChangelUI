import { act, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Countdown, countdownParts } from "../../src/components/countdown";
const START = Date.parse("2026-03-01T12:00:00Z");
afterEach(() => {
  vi.useRealTimers();
});
describe("Countdown", () => {
  it("splits time into units, rounding up to the smallest one", () => {
    expect(countdownParts(2 * 86_400_000 + 5 * 3_600_000 + 17 * 60_000 + 9_000)).toEqual({ d: 2, h: 5, m: 17, s: 9 });
    expect(countdownParts(59 * 60_000 + 30_000, ["h", "m"])).toEqual({ d: 0, h: 1, m: 0, s: 0 });
    expect(countdownParts(53 * 3_600_000, ["h", "m", "s"])).toMatchObject({ h: 53, m: 0, s: 0 });
    expect(countdownParts(-5)).toEqual({ d: 0, h: 0, m: 0, s: 0 });
  });
  it("renders a labelled timer with a spoken value, merges className and forwards the ref (a11y)", () => {
    vi.useFakeTimers({ now: START });
    const ref = createRef<HTMLDivElement>();
    render(<Countdown ref={ref} to={START + 3_600_000 + 5_000} label="Sale ends in" className="mx-auto" />);
    const timer = screen.getByRole("timer", { name: "Sale ends in" });
    expect(ref.current).toBe(timer);
    expect(timer.className).toContain("mx-auto");
    expect(timer).toHaveAttribute("data-state", "running");
    expect(timer).toHaveTextContent("0 days, 1 hour, 0 minutes, 5 seconds");
  });
  it("ticks to the end, calls onComplete once and swaps in the end slot", () => {
    vi.useFakeTimers({ now: START });
    const onComplete = vi.fn();
    render(
      <Countdown to={new Date(START + 2_000)} trim urgentBelow={10_000} onComplete={onComplete}>
        <span>We are live</span>
      </Countdown>,
    );
    const timer = screen.getByRole("timer");
    expect(timer).toHaveAttribute("data-urgent");
    expect(timer).toHaveTextContent("2 seconds");
    act(() => vi.advanceTimersByTime(1_020));
    expect(timer).toHaveTextContent("1 second");
    act(() => vi.advanceTimersByTime(1_100));
    expect(onComplete).toHaveBeenCalledOnce();
    expect(timer).toHaveAttribute("data-state", "ended");
    expect(screen.getByText("We are live")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Time is up");
  });
  it("renders placeholders on the server, never a clock value", () => {
    const html = renderToString(<Countdown to="2030-01-01T00:00:00Z" variant="plain" />);
    expect(html).toContain('role="timer"');
    expect(html).toContain('data-state="pending"');
    expect(html).toContain("--");
  });
});
