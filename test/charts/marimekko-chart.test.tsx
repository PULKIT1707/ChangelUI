import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MarimekkoChart, marimekkoColumns } from "../../src/charts/marimekko-chart";
const data = [
  { label: "North", values: { A: 30, B: 10 } },
  { label: "South", values: { A: 20, B: 40 } },
];
describe("MarimekkoChart", () => {
  it("renders a figure of cells, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<MarimekkoChart ref={ref} data={data} className="max-w-sm" animation="never" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("FIGURE");
    expect(root?.className).toContain("max-w-sm");
    expect(container.querySelectorAll("rect")).toHaveLength(4);
  });
  it("sizes columns by their totals", () => {
    expect(marimekkoColumns([40, 60])).toEqual([
      { x0: 0, x1: 0.4 },
      { x0: 0.4, x1: 1 },
    ]);
  });
  it("walks cells with the keyboard and pins series (a11y)", () => {
    render(<MarimekkoChart data={data} title="Mix" animation="never" />);
    expect(screen.getByRole("group", { name: "Mix" })).toBeInTheDocument();
    const plot = screen.getByRole("application", { name: /Arrow keys/ });
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    const chip = screen.getByRole("button", { name: "B" });
    fireEvent.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");
  });
  it("renders on the server", () => {
    expect(renderToString(<MarimekkoChart data={data} />)).toContain("<rect");
  });
});
