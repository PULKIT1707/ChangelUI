import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TestimonialStack } from "../../src/effects/testimonial-stack";
const items = [
  { quote: "Shipped in a week.", name: "Ana Diaz", role: "CTO" },
  { quote: "Our users noticed.", name: "Ravi Rao" },
  { quote: "Dark mode just worked.", name: "Mei Lin" },
];
describe("TestimonialStack", () => {
  it("renders the front quote, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(<TestimonialStack ref={ref} items={items} className="mt-4" />);
    expect(ref.current?.tagName).toBe("SECTION");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText("Ana Diaz")).toBeVisible();
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
  });
  it("moves with buttons and arrow keys and reports the index (a11y)", () => {
    const onIndexChange = vi.fn();
    render(<TestimonialStack items={items} onIndexChange={onIndexChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Next testimonial" }));
    expect(screen.getByText("Ravi Rao")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("button", { name: "Next testimonial" }), { key: "ArrowLeft" });
    expect(screen.getByText("Ana Diaz")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous testimonial" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
  });
  it("shows the plain quote under reduced motion with no autoplay", () => {
    render(
      <MotionConfig reducedMotion="always">
        <TestimonialStack items={items} autoplay={3000} />
      </MotionConfig>,
    );
    expect(screen.getByText("“Shipped in a week.”")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
  });
  it("renders on the server", () => {
    expect(renderToString(<TestimonialStack items={items} />)).toContain("Ana Diaz");
  });
});
