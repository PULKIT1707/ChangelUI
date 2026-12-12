import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RoseChart, roseRadius, wedgePath } from "../../src/charts/rose-chart";
const data = [
  { label: "Jan", value: 10 },
  { label: "Feb", value: 40 },
  { label: "Mar", value: 0 },
  { label: "Apr", value: 25 },
];
describe("RoseChart", () => {
  it("renders a figure with one wedge per datum, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<RoseChart ref={ref} data={data} className="max-w-sm" animation="never" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("FIGURE");
    expect(root?.className).toContain("max-w-sm");
    const paths = [...container.querySelectorAll("svg path")];
    expect(paths).toHaveLength(4);
    for (const p of paths) expect(p.getAttribute("d")).toMatch(/^M-?\d/);
  });
  it("keeps wedge area proportional to the value", () => {
    expect(roseRadius(100, 100, 0, 10)).toBe(10);
    expect(roseRadius(25, 100, 0, 10)).toBe(5);
    expect(roseRadius(0, 100, 2, 10)).toBe(2);
    expect(wedgePath(0, 10, 0, 90)).toContain("A10.00 10.00 0 0 1");
  });
  it("walks wedges with the keyboard and shows the value in the center (a11y)", () => {
    render(<RoseChart data={data} title="Rentals" animation="never" />);
    expect(screen.getByRole("group", { name: "Rentals" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("application"), { key: "ArrowRight" });
    expect(screen.getByRole("application").textContent).toContain("Jan");
  });
  it("renders on the server and copes with no data", () => {
    expect(renderToString(<RoseChart data={data} />)).toContain("Total");
    expect(renderToString(<RoseChart data={[]} />)).toContain("Rose chart: no data.");
  });
});
