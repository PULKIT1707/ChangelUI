import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Poll, type PollOption } from "../../src/components/poll";

const OPTIONS: PollOption[] = [
  { id: "a", label: "Alpha", votes: 1 },
  { id: "b", label: "Beta", votes: 1 },
  { id: "c", label: "Gamma", votes: 0 },
];
const NOW = Date.parse("2026-11-20T12:00:00Z");

afterEach(() => {
  vi.useRealTimers();
});

describe("Poll", () => {
  it("renders a group named by the question, forwards the ref and votes (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<Poll ref={ref} className="max-w-sm" question="Pick one" options={OPTIONS} onValueChange={onValueChange} />);
    const group = screen.getByRole("group", { name: "Pick one" });
    expect(ref.current).toBe(group);
    expect(group.className).toContain("max-w-sm");
    expect(group).toHaveAttribute("data-state", "open");
    // Numbers stay hidden before voting.
    expect(group).not.toHaveTextContent("%");
    fireEvent.click(screen.getByRole("button", { name: "Vote for Beta" }));
    expect(onValueChange).toHaveBeenCalledWith("b");
    expect(group).toHaveAttribute("data-state", "voted");
    expect(screen.queryByRole("button", { name: /Vote for/ })).toBeNull();
    // 1 + 2 + 0 = 3 votes; percents add up to 100 (largest remainder): 33 / 67 / 0.
    expect(group).toHaveTextContent("Beta, Your vote");
    expect(group).toHaveTextContent("67%, 2 votes");
    expect(group).toHaveTextContent("33%, 1 vote");
    expect(group).toHaveTextContent("3 votes");
    expect(screen.getByRole("status")).toHaveTextContent("Voted for Beta. It leads with 67%.");
  });

  it("undoes a vote and shows live bars with results='always'", () => {
    render(<Poll question="Live" options={OPTIONS} results="always" defaultValue="a" />);
    expect(screen.getByRole("group")).toHaveTextContent("67%");
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Undo vote" }));
    });
    expect(screen.getByRole("status")).toHaveTextContent("Vote removed.");
    // Bars stay visible and are themselves the vote buttons.
    const bar = screen.getByRole("button", { name: /Gamma/ });
    expect(bar).toHaveTextContent("0%");
    fireEvent.click(bar);
    expect(screen.getByRole("group")).toHaveAttribute("data-state", "voted");
  });

  it("closes at closesAt, marks the top answer and hides Undo", () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    const { rerender } = render(<Poll question="Q" options={OPTIONS} closesAt={NOW + 2 * 86_400_000 + 3 * 3_600_000} />);
    expect(screen.getByRole("group")).toHaveTextContent("Ends in 2d 3h");
    rerender(<Poll question="Q" options={OPTIONS} defaultValue="a" closesAt={NOW - 1} />);
    const group = screen.getByRole("group");
    expect(group).toHaveAttribute("data-state", "closed");
    expect(group).toHaveTextContent("Final results");
    expect(group).toHaveTextContent("Top answer");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders on the server with final percents", () => {
    const html = renderToString(<Poll question="Server" options={OPTIONS} defaultValue="a" />);
    expect(html).toContain('data-state="voted"');
    expect(html).toContain("67%");
  });
});
