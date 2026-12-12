import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ReturnRequest } from "../../src/components/return-request";
const items = [
  { id: "a", name: "Sweater", price: 80, quantity: 1 },
  { id: "b", name: "Tote", price: 20, quantity: 1, notReturnable: "Final sale" },
];
describe("ReturnRequest", () => {
  it("requires a reason, waives fees and submits the refund", () => {
    const ref = createRef<HTMLFormElement>();
    const onSubmit = vi.fn();
    render(
      <ReturnRequest
        ref={ref}
        items={items}
        reasons={["Too small", "Arrived damaged"]}
        methods={[{ id: "pickup", label: "Pickup", fee: 5 }]}
        feeFreeReasons={["Arrived damaged"]}
        locale="en-US"
        onSubmit={onSubmit}
      />,
    );
    expect(ref.current?.tagName).toBe("FORM");
    expect(screen.getByRole("checkbox", { name: /Tote/ })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: /Sweater/ }));
    fireEvent.click(screen.getByRole("button", { name: "Start return" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Pick a reason to continue.")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Reason for returning Sweater"), { target: { value: "Too small" } });
    expect(screen.getByText("$75.00")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Reason for returning Sweater"), { target: { value: "Arrived damaged" } });
    fireEvent.click(screen.getByRole("button", { name: "Start return" }));
    expect(onSubmit).toHaveBeenCalledWith({ items: [{ id: "a", quantity: 1, reason: "Arrived damaged" }], method: "pickup", refund: 80 });
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<ReturnRequest items={items} reasons={["Too small"]} />)).toContain("Start return");
  });
});
