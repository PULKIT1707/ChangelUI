import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { BulkEditForm } from "../../src/components/bulk-edit-form";

const rows = [
  { status: "todo", owner: "Ana" },
  { status: "done", owner: "Ana" },
  { status: "todo", owner: "Ana" },
];
const fields = [
  { id: "status", label: "Status", type: "select" as const, options: [{ value: "todo", label: "To do" }, { value: "done", label: "Done" }] },
  { id: "owner", label: "Owner" },
];

describe("BulkEditForm", () => {
  it("shows mixed values and applies only opted-in fields", () => {
    const ref = createRef<HTMLDivElement>();
    const onApply = vi.fn();
    render(<BulkEditForm ref={ref} className="mt-4" rows={rows} fields={fields} noun="tasks" onApply={onApply} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText("Mixed (2 values)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apply" })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Change status" }));
    fireEvent.change(screen.getByLabelText("New status for all 3 tasks"), { target: { value: "done" } });
    expect(screen.getByRole("status")).toHaveTextContent("2 of 3 tasks will change");
    fireEvent.click(screen.getByRole("button", { name: "Apply 1 change" }));
    expect(onApply).toHaveBeenCalledWith({ status: "done" }, rows);
  });

  it("describes each checkbox with the current value (a11y)", () => {
    render(<BulkEditForm rows={rows} fields={fields} onApply={() => {}} />);
    expect(screen.getByRole("checkbox", { name: "Change owner" })).toHaveAccessibleDescription("Ana");
    expect(screen.getByRole("form", { name: "Edit 3 items" })).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(<BulkEditForm rows={rows} fields={fields} onApply={() => {}} />)).toContain("Mixed (2 values)");
  });
});
