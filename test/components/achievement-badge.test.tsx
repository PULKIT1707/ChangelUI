import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AchievementBadge } from "../../src/components/achievement-badge";

describe("AchievementBadge", () => {
  it("names a locked badge, forwards the ref, merges className and shows progress (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    render(<AchievementBadge ref={ref} className="mx-auto" title="Night owl" tier="silver" value={2} goal={5} progressLabel="2 of 5 lessons" />);
    const group = screen.getByRole("group", { name: "Night owl. Silver achievement, locked." });
    expect(ref.current).toBe(group);
    expect(group.className).toContain("mx-auto");
    expect(group).toHaveAttribute("data-state", "locked");
    const bar = screen.getByRole("progressbar", { name: "Night owl progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "2");
    expect(bar).toHaveAttribute("aria-valuemax", "5");
    expect(bar).toHaveAttribute("aria-valuetext", "2 of 5 lessons");
  });

  it("announces an unlock that happens while mounted, but not one present at first render", () => {
    const { rerender } = render(<AchievementBadge title="Summit" value={4} goal={5} />);
    expect(screen.getByRole("status")).toHaveTextContent("");
    rerender(<AchievementBadge title="Summit" value={5} goal={5} unlocked rarity="Earned by 3% of climbers" earnedAt="2026-11-12" />);
    expect(screen.getByRole("group")).toHaveAttribute("data-state", "unlocked");
    expect(screen.getByRole("status")).toHaveTextContent("Achievement unlocked: Summit");
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.getByRole("group")).toHaveTextContent("Earned by 3% of climbers");
    expect(screen.getByRole("group")).toHaveTextContent("Earned Nov 12, 2026");
  });

  it("keeps a secret badge hidden until earned", () => {
    const { rerender } = render(<AchievementBadge title="Moonlighter" description="Study at midnight" secret />);
    expect(screen.getByRole("group", { name: /^Hidden achievement\./ })).toHaveTextContent("Keep exploring to discover it");
    expect(screen.queryByText("Moonlighter")).toBeNull();
    rerender(<AchievementBadge title="Moonlighter" description="Study at midnight" secret unlocked />);
    expect(screen.getByText("Moonlighter")).toBeInTheDocument();
    expect(screen.getByText("Study at midnight")).toBeInTheDocument();
  });

  it("renders on the server", () => {
    const html = renderToString(<AchievementBadge title="Server" unlocked earnedAt="2026-01-05" />);
    expect(html).toContain('data-state="unlocked"');
    expect(html).toContain("Earned Jan 5, 2026");
  });
});
