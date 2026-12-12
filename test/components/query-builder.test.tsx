import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { formatQuery, QueryBuilder, type QueryGroup } from "../../src/components/query-builder";

const fields = [
  { name: "plan", label: "Plan", type: "select" as const, options: [{ value: "pro", label: "Pro" }] },
  { name: "seats", label: "Seats", type: "number" as const },
];
const query: QueryGroup = {
  id: "root",
  combinator: "and",
  rules: [
    { id: "r1", field: "plan", operator: "eq", value: "pro" },
    { id: "g", combinator: "or", rules: [{ id: "r2", field: "seats", operator: "gt", value: "10" }, { id: "r3", field: "seats", operator: "lt", value: "2" }] },
  ],
};

describe("QueryBuilder", () => {
  it("formats nested groups as a sentence", () => {
    expect(formatQuery(query, fields)).toBe("Plan is Pro and (Seats is greater than 10 or Seats is less than 2)");
  });

  it("forwards the ref, merges className and shows the read-back", () => {
    const ref = createRef<HTMLDivElement>();
    render(<QueryBuilder ref={ref} fields={fields} defaultValue={query} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText(/Plan is Pro and/)).toBeInTheDocument();
  });

  it("adds, edits and removes rules with labelled controls (a11y)", () => {
    const onValueChange = vi.fn();
    render(<QueryBuilder fields={fields} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Add rule" }));
    expect(screen.getByRole("group", { name: "Rule 1" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Field for rule 1" }), { target: { value: "seats" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Value for rule 1" }), { target: { value: "5" } });
    expect(screen.getByText("Seats equals 5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "any" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove rule 1" }));
    expect(onValueChange).toHaveBeenLastCalledWith({ id: "root", combinator: "or", rules: [] });
  });

  it("renders on the server", () => {
    expect(renderToString(<QueryBuilder fields={fields} defaultValue={query} />)).toContain("Showing rows where");
  });
});
