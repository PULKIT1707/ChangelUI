import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { buildSpanRows, criticalPath, TraceViewer, type TraceSpan } from "../../src/components/trace-viewer";

const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
const spans: TraceSpan[] = [
  { id: "r", name: "GET /", start: 0, end: 100 },
  { id: "a", parentId: "r", name: "fast", start: 5, end: 30 },
  { id: "b", parentId: "r", name: "slow", start: 10, end: 95, status: "error", attributes: { retries: 2 } },
  { id: "c", parentId: "b", name: "db", start: 12, end: 90 },
];

describe("TraceViewer", () => {
  it("renders a tree of spans, forwards the ref and className", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<TraceViewer ref={ref} spans={spans} className="mt-4" label="Req" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("tree", { name: "Req" })).toBeInTheDocument();
    expect(screen.getAllByRole("treeitem")).toHaveLength(4);
  });
  it("selects with the keyboard, folds and shows attributes (a11y)", () => {
    const onSelect = vi.fn();
    wrap(<TraceViewer spans={spans} onSelect={onSelect} />);
    const slow = screen.getByRole("treeitem", { name: /slow.*failed.*critical path/ });
    fireEvent.keyDown(slow, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("b");
    expect(screen.getByText("retries")).toBeInTheDocument();
    fireEvent.keyDown(slow, { key: "ArrowLeft" });
    expect(slow).toHaveAttribute("aria-expanded", "false");
    expect(screen.getAllByRole("treeitem")).toHaveLength(3);
  });
  it("orders rows and finds the critical path", () => {
    expect(buildSpanRows(spans).map((r) => `${r.span.id}${r.depth}`)).toEqual(["r0", "a1", "b1", "c2"]);
    expect([...criticalPath(spans)]).toEqual(["r", "b", "c"]);
  });
  it("renders on the server", () => {
    expect(renderToString(<TraceViewer spans={spans} />)).toContain("GET /");
  });
});
