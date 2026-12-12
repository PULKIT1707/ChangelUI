import { render } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GradualBlur } from "../../src/effects/gradual-blur";
describe("GradualBlur", () => {
  it("stacks the requested layers, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<GradualBlur ref={ref} layers={4} className="mt-4" />);
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.children).toHaveLength(4);
    expect(root.className).toContain("mt-4");
    expect(root.style.height).toBe("6rem");
  });
  it("is decorative (a11y) and sizes by width on side edges", () => {
    const { container } = render(<GradualBlur position="left" size="40px" tint />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root.style.width).toBe("40px");
    expect(root.children).toHaveLength(7);
  });
  it("renders on the server", () => {
    expect(renderToString(<GradualBlur />)).toContain('data-position="bottom"');
  });
});
