import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OutlineText } from "../../src/text/outline-text";
describe("OutlineText", () => {
  it("renders the text once for assistive tech, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <OutlineText ref={ref} as="h2" className="mt-4">
        Make it yours
      </OutlineText>,
    );
    expect(ref.current?.tagName).toBe("H2");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("heading", { name: "Make it yours" })).toBeInTheDocument();
    expect(ref.current).toHaveAttribute("data-state", "idle");
  });
  it("fills fully when asked or under reduced motion", () => {
    const { container, rerender } = render(<OutlineText filled>Hi</OutlineText>);
    expect(container.firstElementChild).toHaveAttribute("data-state", "filled");
    rerender(
      <MotionConfig reducedMotion="always">
        <OutlineText>Hi</OutlineText>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "filled");
  });
  it("renders on the server", () => {
    expect(renderToString(<OutlineText>Server</OutlineText>)).toContain('data-state="idle"');
  });
});
