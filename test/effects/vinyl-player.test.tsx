import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { VinylPlayer } from "../../src/effects/vinyl-player";

describe("VinylPlayer", () => {
  it("renders a div, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<VinylPlayer ref={ref} title="Song" className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(container.firstElementChild?.className).toContain("mt-4");
    expect(container.firstElementChild).toHaveAttribute("data-state", "paused");
  });
  it("plays with a pressed button and announces it (a11y)", () => {
    const onChange = vi.fn();
    render(<VinylPlayer title="Night Drive" artist="Lumen" onPlayingChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Play Night Drive by Lumen" }));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Pause Night Drive by Lumen" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Playing Night Drive by Lumen");
  });
  it("shows a seek bar with spoken time when given a duration", () => {
    const onSeek = vi.fn();
    render(<VinylPlayer title="Song" duration={200} onSeek={onSeek} />);
    const seek = screen.getByRole("slider", { name: "Seek Song" });
    expect(seek).toHaveAttribute("aria-valuetext", "0:00 of 3:20");
    fireEvent.change(seek, { target: { value: "65" } });
    expect(onSeek).toHaveBeenCalledWith(65);
    expect(seek).toHaveAttribute("aria-valuetext", "1:05 of 3:20");
  });
  it("still plays under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <VinylPlayer title="Calm" defaultPlaying />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "playing");
  });
  it("renders on the server", () => {
    expect(renderToString(<VinylPlayer title="Server" />)).toContain('aria-label="Play Server"');
  });
});
