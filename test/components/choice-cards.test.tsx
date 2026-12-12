import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ChoiceCards } from "../../src/components/choice-cards";
const options = [
  { value: "std", label: "Standard" },
  { value: "exp", label: "Express" },
  { value: "pick", label: "Pickup", disabled: true },
];
describe("ChoiceCards", () => {
  it("is a radiogroup with one tab stop and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ChoiceCards ref={ref} aria-label="Shipping" options={options} defaultValue={["exp"]} className="mt-4" />);
    expect(screen.getByRole("radiogroup", { name: "Shipping" })).toBe(ref.current);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("radio", { name: /Express/ })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radio", { name: /Standard/ })).toHaveAttribute("tabindex", "-1");
  });
  it("arrow keys move and select, skipping disabled cards (a11y)", () => {
    const onValueChange = vi.fn();
    render(<ChoiceCards aria-label="Shipping" options={options} defaultValue={["exp"]} onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: /Express/ }), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(["std"]);
  });
  it("multiple mode toggles checkboxes", () => {
    const onValueChange = vi.fn();
    render(<ChoiceCards multiple aria-label="Add-ons" options={options} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("checkbox", { name: /Standard/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["std"]);
  });
  it("renders on the server", () => {
    expect(renderToString(<ChoiceCards aria-label="S" options={options} />)).toContain("Standard");
  });
});
