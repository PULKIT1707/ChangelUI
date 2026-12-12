import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SortBuilder } from "../../src/components/sort-builder";

const columns = [
  { id: "name", label: "Name" },
  { id: "due", label: "Due", kind: "date" as const },
];

describe("SortBuilder", () => {
  it("adds, flips and reorders rules", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<SortBuilder ref={ref} className="mt-4" columns={columns} defaultValue={[{ id: "name", desc: false }]} onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("button", { name: "Add sort" }));
    expect(onValueChange).toHaveBeenLastCalledWith([{ id: "name", desc: false }, { id: "due", desc: true }]);
    fireEvent.click(screen.getByRole("button", { name: /^Name: A → Z/ }));
    expect(onValueChange).toHaveBeenLastCalledWith([{ id: "name", desc: true }, { id: "due", desc: true }]);
    fireEvent.click(screen.getByRole("button", { name: "Move Due up" }));
    expect(onValueChange).toHaveBeenLastCalledWith([{ id: "due", desc: true }, { id: "name", desc: true }]);
    expect(screen.getByRole("button", { name: "Add sort" })).toBeDisabled();
  });

  it("is a labelled ordered list and removes rules (a11y)", () => {
    render(<SortBuilder columns={columns} defaultValue={[{ id: "due", desc: false }]} />);
    expect(screen.getByRole("list", { name: "Sort rules" }).tagName).toBe("OL");
    fireEvent.click(screen.getByRole("button", { name: "Remove sort by Due" }));
    expect(screen.getByText(/No sort applied/)).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(<SortBuilder columns={columns} defaultValue={[{ id: "name", desc: false }]} />)).toContain("Sort by");
  });
});
