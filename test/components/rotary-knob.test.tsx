import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { RotaryKnob } from "../../src/components/rotary-knob";

describe("RotaryKnob", () => {
  it("is a labelled slider with value text, keys and reset (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(<RotaryKnob ref={ref} className="m-2" label="Volume" defaultValue={40} unit="%" onValueChange={onValueChange} onValueCommit={onValueCommit} />);
    expect(ref.current?.className).toContain("m-2");
    const slider = screen.getByRole("slider", { name: "Volume" });
    expect(slider).toHaveAttribute("aria-valuenow", "40");
    expect(slider).toHaveAttribute("aria-valuetext", "40%");
    fireEvent.keyDown(slider, { key: "ArrowUp" });
    expect(slider).toHaveAttribute("aria-valuenow", "41");
    fireEvent.keyDown(slider, { key: "ArrowRight", shiftKey: true });
    expect(slider).toHaveAttribute("aria-valuenow", "51");
    fireEvent.keyDown(slider, { key: "PageUp" });
    expect(slider).toHaveAttribute("aria-valuenow", "61");
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider).toHaveAttribute("aria-valuenow", "100");
    expect(onValueCommit).toHaveBeenLastCalledWith(100);
    fireEvent.keyDown(slider, { key: "Delete" });
    expect(slider).toHaveAttribute("aria-valuenow", "40");
    fireEvent.keyDown(slider, { key: "Home" });
    fireEvent.doubleClick(slider);
    expect(onValueChange).toHaveBeenLastCalledWith(40);
  });

  it("formats bipolar values, snaps to step and clamps", () => {
    render(<RotaryKnob label="Pan" min={-50} max={50} bipolar format={(v) => (v === 0 ? "C" : v < 0 ? `L ${-v}` : `R ${v}`)} />);
    const slider = screen.getByRole("slider", { name: "Pan" });
    expect(slider).toHaveAttribute("aria-valuetext", "C");
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(slider).toHaveAttribute("aria-valuetext", "L 1");
    fireEvent.keyDown(slider, { key: "Home" });
    fireEvent.keyDown(slider, { key: "ArrowDown" });
    expect(slider).toHaveAttribute("aria-valuenow", "-50");
  });

  it("ignores input when disabled", () => {
    render(<RotaryKnob label="Locked" defaultValue={10} disabled />);
    const slider = screen.getByRole("slider", { name: "Locked" });
    expect(slider).toHaveAttribute("tabindex", "-1");
    expect(slider).toHaveAttribute("aria-disabled", "true");
    fireEvent.keyDown(slider, { key: "ArrowUp" });
    expect(slider).toHaveAttribute("aria-valuenow", "10");
  });

  it("renders on the server with a valid arc path", () => {
    const html = renderToString(<RotaryKnob label="Server" defaultValue={0} name="gain" />);
    expect(html).toContain('role="slider"');
    expect(html).not.toContain('d="undefined"');
    expect(html).toContain('name="gain"');
  });
});
