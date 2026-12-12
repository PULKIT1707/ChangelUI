import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MoodSlider, moodColor } from "../../src/components/mood-slider";
describe("MoodSlider", () => {
  it("renders a labelled group, merges className, forwards the ref and starts in the middle", () => {
    const ref = createRef<HTMLDivElement>();
    render(<MoodSlider ref={ref} className="mt-4" />);
    const group = screen.getByRole("group", { name: "How did it go?" });
    expect(ref.current).toBe(group);
    expect(group.className).toContain("mt-4");
    expect(group).toHaveAttribute("data-value", "2");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Okay");
  });
  it("is a native range with mood value text (a11y)", () => {
    const onValueChange = vi.fn();
    render(<MoodSlider label="Rate your order" name="csat" onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider", { name: "Rate your order" });
    fireEvent.change(slider, { target: { value: "4" } });
    expect(onValueChange).toHaveBeenCalledWith(4);
    expect(slider).toHaveAttribute("aria-valuetext", "Great");
    expect(slider).toHaveAttribute("name", "csat");
  });
  it("blends danger to success", () => {
    expect(moodColor(0)).toContain("var(--pui-danger)");
    expect(moodColor(1)).toContain("var(--pui-success) 100%");
  });
  it("works under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <MoodSlider defaultValue={0} />
      </MotionConfig>,
    );
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Awful");
  });
  it("renders on the server", () => {
    expect(renderToString(<MoodSlider defaultValue={3} />)).toContain('data-value="3"');
  });
});
