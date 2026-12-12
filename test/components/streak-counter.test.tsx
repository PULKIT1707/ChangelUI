import { render, screen, within } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { computeStreak, StreakCounter } from "../../src/components/streak-counter";
const run = (end: string, length: number) =>
  Array.from({ length }, (_, i) => {
    const d = new Date(`${end}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - i);
    return d.toISOString().slice(0, 10);
  });
describe("StreakCounter", () => {
  it("computes active, at-risk, frozen-bridged and broken streaks", () => {
    expect(computeStreak(run("2026-03-10", 5), "2026-03-10")).toMatchObject({ count: 5, status: "active", best: 5 });
    expect(computeStreak(run("2026-03-09", 5), "2026-03-10")).toMatchObject({ count: 5, status: "at-risk" });
    expect(computeStreak([...run("2026-03-10", 2), ...run("2026-03-07", 3)], "2026-03-10", ["2026-03-08"])).toMatchObject({
      count: 5,
      status: "active",
      frozenInStreak: 1,
    });
    expect(computeStreak([...run("2026-03-05", 9)], "2026-03-10")).toMatchObject({ count: 0, status: "broken", best: 9 });
  });
  it("renders a labelled group with the week and a summary, merges className and forwards the ref (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    render(<StreakCounter ref={ref} days={run("2026-03-11", 4)} today="2026-03-11" freezes={2} className="mt-2" />);
    const group = screen.getByRole("group", { name: "Daily streak" });
    expect(ref.current).toBe(group);
    expect(group.className).toContain("mt-2");
    expect(group).toHaveAttribute("data-status", "active");
    expect(group).toHaveTextContent("4 days streak, done today. 2 streak freezes left. 3 days to the 7-day milestone.");
    const week = screen.getByRole("list", { name: "This week" });
    expect(within(week).getAllByRole("listitem")).toHaveLength(7);
    expect(week).toHaveTextContent("Wednesday: done");
    expect(week).toHaveTextContent("Thursday: upcoming");
  });
  it("announces a milestone reached while mounted and calls onMilestone", () => {
    const onMilestone = vi.fn();
    const { rerender } = render(<StreakCounter days={run("2026-03-10", 6)} today="2026-03-11" onMilestone={onMilestone} />);
    expect(screen.getByRole("group")).toHaveAttribute("data-status", "at-risk");
    rerender(<StreakCounter days={run("2026-03-11", 7)} today="2026-03-11" onMilestone={onMilestone} />);
    expect(onMilestone).toHaveBeenCalledWith(7);
    expect(screen.getByRole("status")).toHaveTextContent("7-day milestone reached");
  });
  it("renders the compact pill and on the server without a today", () => {
    render(<StreakCounter variant="compact" days={run("2026-03-11", 12)} today="2026-03-11" />);
    expect(screen.getByRole("group")).toHaveTextContent("12 days streak, done today.");
    const html = renderToString(<StreakCounter days={run("2026-03-11", 3)} />);
    expect(html).toContain('data-status="pending"');
  });
});
