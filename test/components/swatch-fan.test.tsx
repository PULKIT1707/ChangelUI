import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SwatchFan, type SwatchFanItem } from "../../src/components/swatch-fan";

const swatches: SwatchFanItem[] = [
  { value: "a", label: "Alpha", colors: ["red", "blue"] },
  { value: "b", label: "Beta", colors: ["green"], disabled: true },
  { value: "c", label: "Gamma", colors: ["black"] },
];

describe("SwatchFan", () => {
  it("is a radiogroup that selects the first swatch and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SwatchFan ref={ref} aria-label="Theme" swatches={swatches} className="mt-4" />);
    const group = screen.getByRole("radiogroup", { name: "Theme" });
    expect(ref.current).toBe(group);
    expect(group.className).toContain("mt-4");
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radio", { name: "Gamma" })).toHaveAttribute("tabindex", "-1");
  });

  it("moves with arrow keys, skipping disabled swatches", () => {
    const onValueChange = vi.fn();
    render(<SwatchFan aria-label="Theme" swatches={swatches} onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "Alpha" }), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("c");
    const gamma = screen.getByRole("radio", { name: "Gamma" });
    expect(gamma).toHaveAttribute("aria-checked", "true");
    expect(gamma).toHaveFocus();
    fireEvent.keyDown(gamma, { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("aria-checked", "true");
  });

  it("renders on the server", () => {
    expect(renderToString(<SwatchFan aria-label="Theme" swatches={swatches} />)).toContain("Alpha");
  });
});
