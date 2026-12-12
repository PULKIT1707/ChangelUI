import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { IndexScrubber } from "../../src/components/index-scrubber";
describe("IndexScrubber", () => {
  it("is a labelled slider and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<IndexScrubber ref={ref} onSelect={() => {}} value="C" className="h-80" />);
    const slider = screen.getByRole("slider", { name: "Jump to section" });
    expect(ref.current).toBe(slider);
    expect(slider).toHaveAttribute("aria-valuetext", "Section C");
    expect(slider.className).toContain("h-80");
  });
  it("skips missing sections with arrows and jumps by typing", () => {
    const onSelect = vi.fn();
    render(<IndexScrubber onSelect={onSelect} letters={["A", "B", "C", "D"]} available={["A", "C", "D"]} value="A" />);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "ArrowDown" });
    expect(onSelect).toHaveBeenLastCalledWith("C");
    fireEvent.keyDown(slider, { key: "b" });
    expect(onSelect).toHaveBeenLastCalledWith("C");
    fireEvent.keyDown(slider, { key: "End" });
    expect(onSelect).toHaveBeenLastCalledWith("D");
  });
  it("renders on the server", () => {
    expect(renderToString(<IndexScrubber onSelect={() => {}} />)).toContain("Jump to section");
  });
});
