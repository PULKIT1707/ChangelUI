import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ElasticSlider } from "../../src/components/elastic-slider";
describe("ElasticSlider", () => {
  it("exposes slider semantics and forwards the ref (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ElasticSlider ref={ref} label="Volume" defaultValue={40} formatValue={(v) => `${v}%`} className="mt-4" />);
    const slider = screen.getByRole("slider", { name: "Volume" });
    expect(slider).toHaveAttribute("aria-valuenow", "40");
    expect(slider).toHaveAttribute("aria-valuetext", "40%");
    expect(ref.current?.className).toContain("mt-4");
  });
  it("moves with the keyboard, clamps at the ends and commits", () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(<ElasticSlider label="Zoom" defaultValue={98} step={1} onValueChange={onValueChange} onValueCommit={onValueCommit} />);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider).toHaveAttribute("aria-valuenow", "99");
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider).toHaveAttribute("aria-valuenow", "100");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider).toHaveAttribute("aria-valuenow", "100");
    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider).toHaveAttribute("aria-valuenow", "0");
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    expect(onValueCommit).toHaveBeenCalledTimes(3);
  });
  it("ignores input when disabled", () => {
    render(<ElasticSlider label="Off" defaultValue={10} disabled />);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider).toHaveAttribute("aria-valuenow", "10");
    expect(slider).toHaveAttribute("tabindex", "-1");
  });
  it("renders on the server", () => {
    expect(renderToString(<ElasticSlider label="Server" defaultValue={5} />)).toContain('aria-valuenow="5"');
  });
});
