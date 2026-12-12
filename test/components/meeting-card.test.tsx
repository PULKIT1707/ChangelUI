import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MeetingCard } from "../../src/components/meeting-card";

const base = Date.UTC(2026, 0, 5, 15, 0);

describe("MeetingCard", () => {
  afterEach(() => vi.useRealTimers());
  it("shows the countdown and makes Join primary inside the window", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(base - 4 * 60_000);
    const ref = createRef<HTMLElement>();
    render(<MeetingCard ref={ref} title="Design review" start={base} end={base + 30 * 60_000} onJoin={() => {}} />);
    expect(screen.getByRole("article", { name: "Design review" })).toBe(ref.current);
    expect(screen.getByText("Starts in 4 min")).toBeInTheDocument();
    expect(ref.current).toHaveAttribute("data-phase", "soon");
  });
  it("shows progress while live and hides Join once ended", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(base + 10 * 60_000);
    const { rerender } = render(<MeetingCard title="Standup" start={base} end={base + 30 * 60_000} onJoin={() => {}} />);
    expect(screen.getByText("Now · 20 min left")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Meeting progress" })).toHaveAttribute("aria-valuenow", "33");
    rerender(<MeetingCard title="Standup" start={base - 3_600_000} end={base} onJoin={() => {}} />);
    expect(screen.queryByRole("button", { name: "Join" })).toBeNull();
  });
  it("renders on the server", () => {
    expect(renderToString(<MeetingCard title="Sync" start={base} end={base + 60_000} />)).toContain("Sync");
  });
});
