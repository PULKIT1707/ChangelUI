import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { peaksFromSamples, WaveformPlayer } from "../../src/components/waveform-player";
describe("WaveformPlayer", () => {
  it("renders the play button, slider and duration, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<WaveformPlayer ref={ref} src="/clip.mp3" duration={75} className="mt-4" animate={false} />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("button", { name: "Play" })).toBeEnabled();
    expect(container.querySelector("[data-pui-wave-time]")).toHaveTextContent("1:15");
    const slider = screen.getByRole("slider", { name: "Seek" });
    expect(slider).toHaveAttribute("aria-valuemax", "75");
    expect(slider).toHaveAttribute("aria-valuetext", "0 seconds of 1 minute 15 seconds");
  });
  it("seeks with the keyboard and cycles the speed (a11y)", () => {
    render(<WaveformPlayer src="/clip.mp3" duration={60} step={5} animate={false} />);
    const slider = screen.getByRole("slider", { name: "Seek" });
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider).toHaveAttribute("aria-valuenow", "10");
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider).toHaveAttribute("aria-valuenow", "60");
    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider).toHaveAttribute("aria-valuenow", "0");
    const speed = screen.getByRole("button", { name: "Playback speed 1×" });
    fireEvent.click(speed);
    expect(screen.getByRole("button", { name: "Playback speed 1.5×" })).toBeInTheDocument();
  });
  it("draws one bar per slice and computes peaks from samples", () => {
    const { container } = render(<WaveformPlayer src="/a.mp3" bars={12} peaks={[0, 1, 0.5]} animate={false} />);
    expect(container.querySelectorAll("[role=slider] > div:first-child > span")).toHaveLength(12);
    expect(peaksFromSamples([0, 0.5, -1, 0.25], 2)).toEqual([0.5, 1]);
  });
  it("renders on the server", () => {
    expect(renderToString(<WaveformPlayer src="/a.mp3" duration={9} title="Voice note" />)).toContain("Voice note");
  });
});
