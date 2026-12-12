import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FloatingReactions } from "../../src/effects/floating-reactions";
const R = [
  { id: "love", emoji: "❤️", label: "Love" },
  { id: "clap", emoji: "👏", label: "Applause" },
];
describe("FloatingReactions", () => {
  it("renders a div, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<FloatingReactions ref={ref} reactions={R} className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(container.firstElementChild?.className).toContain("mt-4");
  });
  it("counts taps, calls onReact and announces them (a11y)", () => {
    const onReact = vi.fn();
    render(<FloatingReactions reactions={R} defaultCounts={{ love: 4 }} onReact={onReact} />);
    expect(screen.getByRole("group", { name: "Reactions" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Love, 4" }));
    expect(screen.getByRole("button", { name: "Love, 5" })).toBeInTheDocument();
    expect(onReact).toHaveBeenCalledWith("love");
    expect(screen.getByRole("status")).toHaveTextContent("You reacted: Love");
  });
  it("floats nothing under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <FloatingReactions reactions={R} />
      </MotionConfig>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Applause, 0" }));
    expect(container.firstElementChild?.firstElementChild?.childElementCount).toBe(0);
  });
  it("renders on the server", () => {
    expect(renderToString(<FloatingReactions reactions={R} />)).toContain('aria-label="Love, 0"');
  });
});
