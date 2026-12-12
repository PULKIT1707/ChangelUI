import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MasonryGrid, planMasonry } from "../../src/components/masonry-grid";

describe("MasonryGrid", () => {
  it("renders a grid before measuring, forwards the ref and className", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MasonryGrid ref={ref} className="mt-4" aria-label="Photos">
        <div key="a">One</div>
        <div key="b">Two</div>
      </MasonryGrid>,
    );
    expect(ref.current).toHaveAttribute("data-layout", "grid");
    expect(ref.current?.className).toContain("mt-4");
  });

  it("is a list in source order (a11y)", () => {
    render(
      <MasonryGrid aria-label="Photos">
        <div key="a">One</div>
        <div key="b">Two</div>
        <div key="c">Three</div>
      </MasonryGrid>,
    );
    const items = screen.getAllByRole("listitem");
    expect(screen.getByRole("list", { name: "Photos" })).toBeInTheDocument();
    expect(items.map((el) => el.textContent)).toEqual(["One", "Two", "Three"]);
  });

  it("places each item into the shortest column", () => {
    const plan = planMasonry([100, 50, 80, 30], 316, 3, 8);
    expect(plan.columnWidth).toBe(100);
    expect(plan.places).toEqual([
      { x: 0, y: 0 },
      { x: 108, y: 0 },
      { x: 216, y: 0 },
      { x: 108, y: 58 },
    ]);
    expect(plan.height).toBe(100);
  });

  it("renders on the server", () => {
    expect(renderToString(<MasonryGrid><div>Server</div></MasonryGrid>)).toContain("Server");
  });
});
