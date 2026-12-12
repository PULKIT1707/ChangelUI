import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { QuadrantChart, quadrantOf } from "../../src/charts/quadrant-chart";

const data = [
  { label: "Dark mode", x: 2, y: 8 },
  { label: "SSO", x: 8, y: 9 },
  { label: "Emoji", x: 1, y: 1 },
];
const names = ["Quick wins", "Big bets", "Fill-ins", "Money pits"] as const;

describe("QuadrantChart", () => {
  it("renders a figure, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<QuadrantChart ref={ref} data={data} className="max-w-sm" animation="never" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("FIGURE");
    expect(root?.className).toContain("max-w-sm");
    expect(container.querySelectorAll("circle")).toHaveLength(3);
  });
  it("assigns quadrants with ties going right and up", () => {
    expect(quadrantOf(1, 9, 5, 5)).toBe(0);
    expect(quadrantOf(5, 5, 5, 5)).toBe(1);
    expect(quadrantOf(1, 1, 5, 5)).toBe(2);
    expect(quadrantOf(9, 1, 5, 5)).toBe(3);
  });
  it("walks points by keyboard and names the quadrant (a11y)", async () => {
    render(<QuadrantChart data={data} xLabel="Effort" yLabel="Impact" quadrants={names} title="Roadmap" animation="never" />);
    const app = screen.getByRole("application");
    fireEvent.keyDown(app, { key: "ArrowRight" });
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Dark mode: Effort 2, Impact 8, in Quick wins."));
  });
  it("moves the selected point with Shift + arrows when editable", () => {
    const onPointChange = vi.fn();
    render(<QuadrantChart data={data} editable onPointChange={onPointChange} animation="never" />);
    const app = screen.getByRole("application");
    fireEvent.keyDown(app, { key: "ArrowRight" });
    fireEvent.keyDown(app, { key: "ArrowUp", shiftKey: true });
    expect(onPointChange).toHaveBeenCalledWith("Dark mode-0", { x: 2, y: 8.5 });
  });
  it("renders on the server and copes with no data", () => {
    expect(renderToString(<QuadrantChart data={data} quadrants={names} />)).toContain("Quick wins");
    expect(renderToString(<QuadrantChart data={[]} />)).toContain("Quadrant chart: no data.");
  });
});
