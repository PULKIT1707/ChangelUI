import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ButterflyChart, butterflyValues } from "../../src/charts/butterfly-chart";

const data = [
  { label: "18-24", left: 10, right: 20 },
  { label: "25-34", left: 30, right: 25 },
  { label: "35-44", left: 20, right: 20 },
];

describe("ButterflyChart", () => {
  it("renders a figure, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<ButterflyChart ref={ref} data={data} className="max-w-sm" animation="never" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("FIGURE");
    expect(root?.className).toContain("max-w-sm");
    expect(container.querySelectorAll("rect[stroke-dasharray]")).toHaveLength(6);
  });
  it("computes shares of each side's total", () => {
    const v = butterflyValues(data, true);
    expect(v[1]!.l).toBeCloseTo(50);
    expect(v[0]!.r).toBeCloseTo(100 * (20 / 65));
    expect(butterflyValues([{ label: "x", left: Number.NaN, right: -3 }], false)[0]).toMatchObject({ l: 0, r: 0 });
  });
  it("walks rows by keyboard with both values and the gap (a11y)", async () => {
    render(<ButterflyChart data={data} leftLabel="Free" rightLabel="Paid" title="Users by age" animation="never" />);
    const app = screen.getByRole("application");
    fireEvent.keyDown(app, { key: "ArrowDown" });
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("18-24: Free 10, Paid 20, Paid ahead by 10."));
    fireEvent.keyDown(app, { key: "End" });
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("35-44: Free 20, Paid 20, even."));
  });
  it("renders on the server and copes with no data", () => {
    expect(renderToString(<ButterflyChart data={data} />)).toContain("<svg");
    expect(renderToString(<ButterflyChart data={[]} />)).toContain("Butterfly chart: no data.");
  });
});
