import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LineItemsEditor, lineItemsTotals } from "../../src/components/line-items-editor";

const items = [
  { id: "1", description: "Design", quantity: 2, price: 100 },
  { id: "2", description: "Hosting", quantity: 1, price: 50 },
];

describe("LineItemsEditor", () => {
  it("forwards the ref and reports totals on edit", () => {
    const ref = createRef<HTMLDivElement>();
    const onItemsChange = vi.fn();
    render(<LineItemsEditor ref={ref} className="mt-4" defaultItems={items} onItemsChange={onItemsChange} />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.change(screen.getByRole("textbox", { name: "Quantity, row 2" }), { target: { value: "3" } });
    expect(onItemsChange.mock.calls[0]![1]).toMatchObject({ subtotal: 350, total: 350 });
  });

  it("labels cells and removes rows (a11y)", () => {
    render(<LineItemsEditor defaultItems={items} />);
    expect(screen.getByRole("table", { name: "Line items" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove Hosting" }));
    expect(screen.getByRole("status")).toHaveTextContent("Removed Hosting.");
  });

  it("computes totals and renders on the server", () => {
    expect(lineItemsTotals(items, 10, 10)).toEqual({ subtotal: 250, discount: 25, tax: 22.5, total: 247.5 });
    expect(renderToString(<LineItemsEditor defaultItems={items} />)).toContain("$250.00");
  });
});
