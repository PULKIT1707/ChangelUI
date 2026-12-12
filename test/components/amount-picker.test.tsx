import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AmountPicker, parseAmount } from "../../src/components/amount-picker";
describe("AmountPicker", () => {
  it("forwards the ref, merges className and selects a preset", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<AmountPicker ref={ref} className="mt-4" presets={[5, 10, 20]} onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("radio", { name: "$10" }));
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    expect(screen.getByRole("radio", { name: "$10" })).toHaveAttribute("aria-checked", "true");
  });
  it("validates the custom amount and moves with arrow keys (a11y)", () => {
    const onValueChange = vi.fn();
    render(<AmountPicker presets={[5, 10]} min={2} max={500} onValueChange={onValueChange} defaultValue={5} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "$5" }), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    fireEvent.change(screen.getByLabelText("Other amount"), { target: { value: "900" } });
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByLabelText("Other amount")).toHaveAttribute("aria-invalid", "true");
    expect(parseAmount("$1,250.50")).toBe(1250.5);
  });
  it("renders on the server", () => {
    expect(renderToString(<AmountPicker presets={[5]} />)).toContain("$5");
  });
});
