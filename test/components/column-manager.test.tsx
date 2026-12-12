import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ColumnManager, getVisibleColumns, normalizeColumnState, type ColumnState } from "../../src/components/column-manager";

const columns = [
  { id: "name", label: "Name", required: true },
  { id: "email", label: "Email" },
  { id: "plan", label: "Plan" },
  { id: "mrr", label: "MRR" },
];

describe("ColumnManager", () => {
  it("hides a column, counts what's shown and resets", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<ColumnManager ref={ref} inline columns={columns} onValueChange={onValueChange} className="mt-4" />);
    expect(ref.current).toHaveAttribute("role", "region");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText("4 of 4 shown")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
    fireEvent.click(screen.getByRole("switch", { name: "Show Plan" }));
    expect(onValueChange).toHaveBeenLastCalledWith({ order: ["name", "email", "plan", "mrr"], hidden: ["plan"], pinned: { left: [], right: [] } });
    expect(screen.getByText("3 of 4 shown")).toBeInTheDocument();
    expect(screen.getByText("Plan hidden. 3 of 4 shown.")).toHaveAttribute("role", "status");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByText("4 of 4 shown")).toBeInTheDocument();
  });

  it("locks required columns and pins to a side (a11y)", () => {
    render(<ColumnManager inline columns={columns} />);
    expect(screen.getByRole("switch", { name: "Show Name" })).toBeDisabled();
    const pin = screen.getByRole("button", { name: "Pin MRR to the right" });
    expect(pin).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(pin);
    expect(screen.getByRole("group", { name: "Pinned right" })).toHaveTextContent("MRR");
    expect(screen.getByRole("button", { name: "Pin MRR to the right" })).toHaveAttribute("aria-pressed", "true");
  });

  it("filters by search and normalizes stale state", () => {
    render(<ColumnManager inline columns={columns} />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search columns" }), { target: { value: "ma" } });
    expect(screen.getByRole("list", { name: "Columns matching ma" })).toHaveTextContent("Email");
    expect(screen.queryByText("Plan")).not.toBeInTheDocument();
    const stale: ColumnState = { order: ["mrr", "gone", "name"], hidden: ["name", "gone"], pinned: { left: ["email"], right: [] } };
    expect(normalizeColumnState(columns, stale)).toEqual({ order: ["mrr", "name", "email", "plan"], hidden: [], pinned: { left: ["email"], right: [] } });
    expect(getVisibleColumns(columns, stale).map((c) => `${c.column.id}:${c.pinned ?? "-"}`)).toEqual(["email:left", "mrr:-", "name:-", "plan:-"]);
  });

  it("renders the trigger on the server", () => {
    expect(renderToString(<ColumnManager columns={columns} defaultValue={{ order: [], hidden: ["plan"], pinned: { left: [], right: [] } }} />)).toContain("3 of 4 shown");
  });
});
