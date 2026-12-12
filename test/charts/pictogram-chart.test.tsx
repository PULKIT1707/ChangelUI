import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PictogramChart, pictogramFills } from "../../src/charts/pictogram-chart";
const data = [
  { label: "Search", value: 250 },
  { label: "Social", value: 120 },
];
describe("PictogramChart", () => {
  it("renders a figure with icons per row, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<PictogramChart ref={ref} data={data} unit={100} className="max-w-sm" animation="never" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("FIGURE");
    expect(container.querySelectorAll("li")[0]?.querySelectorAll("svg")).toHaveLength(3);
    expect(container.querySelectorAll("clipPath").length).toBe(2);
  });
  it("summarises and walks rows with the keyboard (a11y)", () => {
    render(<PictogramChart data={data} unit={100} unitLabel="sign-ups" title="Sign-ups" animation="never" />);
    expect(screen.getByRole("group", { name: "Sign-ups" })).toHaveAccessibleDescription(/Largest: Search: 250/);
    const app = screen.getByRole("application");
    fireEvent.keyDown(app, { key: "ArrowDown" });
    expect(app.querySelector("li")?.className).toContain("bg-pui-muted");
  });
  it("cuts the last icon and fills shares out of a total", () => {
    expect(pictogramFills(250, 100)).toEqual([1, 1, 0.5]);
    expect(pictogramFills(3, 1, 5)).toEqual([1, 1, 1, 0, 0]);
    expect(pictogramFills(1e6, 1, undefined, 50)).toHaveLength(50);
  });
  it("renders on the server", () => {
    expect(renderToString(<PictogramChart data={data} />)).toContain("<svg");
  });
});
