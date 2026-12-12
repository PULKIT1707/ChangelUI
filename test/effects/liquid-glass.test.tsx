import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LiquidGlass } from "../../src/effects/liquid-glass";
describe("LiquidGlass", () => {
  it("renders a div, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <LiquidGlass ref={ref} className="mt-4">
        Glass
      </LiquidGlass>,
    );
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("DIV");
    expect(root?.className).toContain("box-border");
    expect(root?.className).toContain("mt-4");
  });
  it("keeps interactive children reachable (a11y)", () => {
    render(
      <LiquidGlass>
        <button type="button">Go</button>
      </LiquidGlass>,
    );
    expect(screen.getByRole("button", { name: "Go" })).toBeVisible();
  });
  it("falls back to plain frosted glass where SVG backdrop filters are unsupported", () => {
    const { container } = render(<LiquidGlass refraction={1}>Frost</LiquidGlass>);
    expect(container.firstElementChild).toHaveAttribute("data-refraction", "off");
    expect(container.querySelector("filter")).toBeNull();
  });
  it("renders on the server without the filter", () => {
    const html = renderToString(<LiquidGlass>Server</LiquidGlass>);
    expect(html).toContain('data-refraction="off"');
    expect(html).toContain("Server");
  });
});
