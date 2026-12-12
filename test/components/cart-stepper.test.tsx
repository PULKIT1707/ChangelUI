import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CartStepper } from "../../src/components/cart-stepper";

describe("CartStepper", () => {
  it("opens, counts, respects max and folds back to Add", async () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<CartStepper ref={ref} className="mt-4" itemLabel="Avocado" max={2} onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("button", { name: "Add Avocado to cart" }));
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    const plus = screen.getByRole("button", { name: "Add one Avocado" });
    await waitFor(() => expect(plus).toHaveFocus());
    fireEvent.click(plus);
    expect(plus).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Remove one Avocado" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove Avocado from cart" }));
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    await waitFor(() => expect(screen.getByRole("button", { name: "Add Avocado to cart" })).toHaveFocus());
  });
  it("renders on the server", () => {
    expect(renderToString(<CartStepper itemLabel="Pears" defaultValue={3} />)).toContain("Pears in cart");
  });
});
