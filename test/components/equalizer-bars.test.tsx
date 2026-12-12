import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EqualizerBars } from "../../src/components/equalizer-bars";

describe("EqualizerBars", () => {
  it("renders labelled bars and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<EqualizerBars ref={ref} bars={5} className="mt-4" />);
    const img = screen.getByRole("img", { name: "Now playing" });
    expect(ref.current).toBe(img);
    expect(img).toHaveAttribute("data-state", "playing");
    expect(container.querySelectorAll("span[aria-hidden] > span")).toHaveLength(5);
  });
  it("becomes a pressed toggle with onPlayingChange", () => {
    const onPlayingChange = vi.fn();
    render(<EqualizerBars label="Lo-fi radio" onPlayingChange={onPlayingChange} />);
    const button = screen.getByRole("button", { name: "Lo-fi radio" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button);
    expect(onPlayingChange).toHaveBeenCalledWith(false);
  });
  it("announces paused and stays still under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <EqualizerBars playing={false} />
      </MotionConfig>,
    );
    expect(screen.getByRole("img", { name: "Now playing (paused)" })).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    expect(renderToString(<EqualizerBars />)).toContain('data-state="playing"');
  });
});
