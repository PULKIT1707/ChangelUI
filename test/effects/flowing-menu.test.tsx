import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FlowingMenu } from "../../src/effects/flowing-menu";
const items = [
  { label: "Work", href: "#work", meta: "12" },
  { label: "About", href: "#about" },
];
describe("FlowingMenu", () => {
  it("renders a labelled nav of links, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(<FlowingMenu ref={ref} className="mt-4" items={items} label="Site" />);
    expect(ref.current?.tagName).toBe("NAV");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("navigation", { name: "Site" })).toHaveAttribute("data-state", "animated");
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });
  it("keeps the label as the link name and hides the strip (a11y)", () => {
    render(<FlowingMenu items={items} />);
    const link = screen.getByRole("link", { name: /Work/ });
    fireEvent.focus(link);
    expect(link.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
  it("is static under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <FlowingMenu items={items} />
      </MotionConfig>,
    );
    expect(screen.getByRole("navigation")).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    expect(renderToString(<FlowingMenu items={items} />)).toContain("About");
  });
});
