import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MenuToggle } from "../../src/components/menu-toggle";

describe("MenuToggle", () => {
  it("toggles aria-expanded", () => {
    const ref = createRef<HTMLButtonElement>();
    const onOpenChange = vi.fn();
    render(<MenuToggle ref={ref} className="mt-4" controls="nav" onOpenChange={onOpenChange} />);
    const button = screen.getByRole("button", { name: "Menu" });
    expect(ref.current).toBe(button);
    expect(button.className).toContain("mt-4");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-controls", "nav");
    fireEvent.click(button);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(button).toHaveAttribute("aria-expanded", "true");
  });
  it("shows a visible label", () => {
    render(<MenuToggle showLabel label="Browse" variant="arrow" />);
    expect(screen.getByRole("button", { name: "Browse" })).toHaveTextContent("Browse");
  });
  it("renders on the server", () => {
    expect(renderToString(<MenuToggle defaultOpen />)).toContain('aria-expanded="true"');
  });
});
