import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LollipopChart, lollipopReference } from "../../src/charts/lollipop-chart";
const data = [
  { label: "A", value: 10 },
  { label: "B", value: 40 },
  { label: "C", value: 25 },
];
describe("LollipopChart", () => {
  it("renders a figure sorted largest first, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<LollipopChart ref={ref} data={data} className="max-w-sm" animation="never" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("FIGURE");
    expect(root?.className).toContain("max-w-sm");
    const labels = [...container.querySelectorAll("svg text")].map((t) => t.textContent);
    expect(labels.indexOf("B")).toBeLessThan(labels.indexOf("C"));
    expect(labels.indexOf("C")).toBeLessThan(labels.indexOf("A"));
    expect(container.querySelectorAll("circle")).toHaveLength(3);
  });
  it("computes average, median and fixed references", () => {
    expect(lollipopReference([10, 40, 25], "average")).toBe(25);
    expect(lollipopReference([10, 40, 25, 30], "median")).toBe(27.5);
    expect(lollipopReference([1], 7)).toBe(7);
    expect(lollipopReference([1], null)).toBeNull();
    expect(lollipopReference([], "average")).toBeNull();
  });
  it("walks rows with the keyboard and reads them (a11y)", () => {
    render(<LollipopChart data={data} title="Scores" animation="never" />);
    expect(screen.getByRole("group", { name: "Scores" })).toBeInTheDocument();
    const app = screen.getByRole("application");
    fireEvent.keyDown(app, { key: "ArrowDown" });
    expect(screen.getByRole("table")).toBeInTheDocument();
  });
  it("renders on the server and copes with no data", () => {
    const html = renderToString(<LollipopChart data={data} />);
    expect(html).toContain("Average");
    expect(renderToString(<LollipopChart data={[]} />)).toContain("Lollipop chart: no data.");
  });
});
