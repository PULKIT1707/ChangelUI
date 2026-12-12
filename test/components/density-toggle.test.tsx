import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DensityToggle } from "../../src/components/density-toggle";

describe("DensityToggle", () => {
  it("selects with click and arrow keys", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<DensityToggle ref={ref} className="mt-4" onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    const def = screen.getByRole("radio", { name: "Default" });
    expect(def).toHaveAttribute("aria-checked", "true");
    fireEvent.keyDown(def, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith("comfortable");
    expect(screen.getByRole("radio", { name: "Comfortable" })).toHaveFocus();
    fireEvent.click(screen.getByRole("radio", { name: "Compact" }));
    expect(onValueChange).toHaveBeenLastCalledWith("compact");
  });

  it("keeps names when icon-only (a11y)", () => {
    render(<DensityToggle iconOnly value="compact" />);
    expect(screen.getByRole("radiogroup", { name: "Row density" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Compact" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radio", { name: "Comfortable" })).toHaveAttribute("tabindex", "-1");
  });

  it("renders on the server", () => {
    expect(renderToString(<DensityToggle />)).toContain("Comfortable");
  });
});
