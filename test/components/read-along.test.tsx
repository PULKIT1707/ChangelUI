import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { estimateWordTimings, ReadAlong } from "../../src/components/read-along";

const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
const cues = [
  { start: 0, end: 4, text: "Welcome back to the show.", speaker: "Ana" },
  { start: 4, end: 8, text: "Today we talk about sleep.", speaker: "Ana" },
];

describe("ReadAlong", () => {
  it("forwards the ref and className and marks the active cue", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<ReadAlong ref={ref} className="mt-4" cues={cues} time={5} />);
    expect(ref.current).toHaveAttribute("data-active-cue", "1");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getAllByText("Ana")).toHaveLength(1);
  });

  it("is a labelled region whose cues seek (a11y)", () => {
    const onSeek = vi.fn();
    wrap(<ReadAlong cues={cues} time={1} onSeek={onSeek} />);
    expect(screen.getByRole("region", { name: "Transcript" })).toBeInTheDocument();
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[1]!);
    expect(onSeek).toHaveBeenCalledWith(4);
    fireEvent.click(screen.getByText("sleep."));
    expect(onSeek.mock.calls[1]![0]).toBeGreaterThan(4);
  });

  it("estimates word timings across the cue", () => {
    const words = estimateWordTimings({ start: 2, end: 6, text: "a bb ccc" });
    expect(words).toHaveLength(3);
    expect(words[0]!.start).toBe(2);
    expect(words[2]!.end).toBeCloseTo(6);

  });

  it("renders on the server", () => {
    expect(renderToString(<ReadAlong cues={cues} time={0} />)).toContain("Welcome");
  });
});
