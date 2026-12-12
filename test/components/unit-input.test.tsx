import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { UnitInput, unitPresets } from "../../src/components/unit-input";

describe("UnitInput", () => {
  it("converts the typed value when the unit changes and reports the base unit", () => {
    const ref = createRef<HTMLInputElement>();
    const onValueChange = vi.fn();
    render(<UnitInput ref={ref} aria-label="Height" units={unitPresets.length} onValueChange={onValueChange} />);
    fireEvent.change(ref.current!, { target: { value: "254" } });
    expect(onValueChange).toHaveBeenLastCalledWith(254);
    fireEvent.click(screen.getByRole("radio", { name: "inches" }));
    expect(ref.current).toHaveValue("100");
    expect(screen.getByText("= 8.33 ft")).toBeInTheDocument();
  });
  it("handles offset units such as temperature", () => {
    render(<UnitInput aria-label="Oven" units={unitPresets.temperature} defaultValue={100} defaultUnit="f" />);
    expect(screen.getByRole("textbox")).toHaveValue("212");
  });
  it("renders on the server", () => {
    expect(renderToString(<UnitInput aria-label="Weight" units={unitPresets.weight} defaultValue={2} />)).toContain("kg");
  });
});
