import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ElasticDivider } from "../../src/effects/elastic-divider";
describe("ElasticDivider", () => {
  it("renders a separator, merges className and forwards the ref (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ElasticDivider ref={ref} className="mt-4" />);
    const sep = screen.getByRole("separator");
    expect(ref.current).toBe(sep);
    expect(sep.className).toContain("mt-4");
    expect(sep).toHaveAttribute("data-state", "rest");
  });
  it("draws a straight line at rest", () => {
    const { container } = render(<ElasticDivider height={40} />);
    expect(container.querySelector("path")?.getAttribute("d")).toBe("M0 20 Q500.0 20.0 1000 20");
  });
  it("renders on the server with a path", () => {
    expect(renderToString(<ElasticDivider />)).toContain('d="M0 32');
  });
});
