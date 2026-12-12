import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SpiralChart, slotMeans, spiralLayout, spiralPath } from "../../src/charts/spiral-chart";
const DAYS = ["Mon", "Tue", "Wed"];
const data = [1, 2, 9, 2, 3, 8].map((value, i) => ({ label: `W${Math.floor(i / 3) + 1} ${DAYS[i % 3]}`, value }));
describe("SpiralChart", () => {
  it("renders a figure with a guide path and dots, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<SpiralChart ref={ref} data={data} period={3} periodLabels={DAYS} className="max-w-sm" animation="never" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("FIGURE");
    expect(root?.className).toContain("max-w-sm");
    expect(container.querySelector("path")?.getAttribute("d")).toMatch(/^M[\d.]+ [\d.]+C/);
    expect(container.querySelectorAll("circle")).toHaveLength(6);
  });
  it("summarises the busiest slot and walks turns with the keyboard (a11y)", () => {
    render(<SpiralChart data={data} period={3} periodLabels={DAYS} title="Orders" animation="never" />);
    expect(screen.getByRole("group", { name: "Orders" })).toHaveAccessibleDescription(/Highest on average: Wed/);
    const app = screen.getByRole("application");
    fireEvent.keyDown(app, { key: "ArrowRight" });
    fireEvent.keyDown(app, { key: "ArrowDown" });
    expect(app.querySelector("text.tabular-nums")?.textContent).toBe("2");
  });
  it("lays out deterministic points and copes with no data", () => {
    const pts = spiralLayout([1, 2, 3, 4], 2, 400, 10);
    expect(pts[0]).toMatchObject({ slot: 0, turn: 0 });
    expect(pts[2]).toMatchObject({ slot: 0, turn: 1 });
    expect(Math.abs(pts[0]!.x - pts[2]!.x)).toBeLessThan(0.001);
    expect(spiralPath([])).toBe("M0 0");
    expect(slotMeans([1, 3, 3, 5], 2)).toEqual([2, 4]);
  });
  it("renders on the server", () => {
    expect(renderToString(<SpiralChart data={data} period={3} />)).toContain("<circle");
    expect(renderToString(<SpiralChart data={[]} />)).toContain("Spiral chart: no data.");
  });
});
