import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { OverflowToolbar } from "../../src/components/overflow-toolbar";

const actions = [
  { id: "a", label: "Alpha", priority: 2 },
  { id: "b", label: "Beta", pressed: true },
  { id: "c", label: "Gamma", priority: 1 },
];

describe("OverflowToolbar", () => {
  it("forwards the ref, merges className and renders a named toolbar", () => {
    const ref = createRef<HTMLDivElement>();
    render(<OverflowToolbar ref={ref} actions={actions} label="Format" className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("toolbar", { name: "Format" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Beta" })).toHaveAttribute("aria-pressed", "true");
  });

  it("calls onSelect and keeps one tab stop with arrow-key focus (a11y)", () => {
    const onSelect = vi.fn();
    render(<OverflowToolbar actions={[{ id: "a", label: "Alpha", onSelect }, ...actions.slice(1)]} />);
    const alpha = screen.getByRole("button", { name: "Alpha" });
    fireEvent.click(alpha);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(alpha).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("button", { name: "Beta" })).toHaveAttribute("tabindex", "-1");
    alpha.focus();
    fireEvent.keyDown(alpha, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Beta" })).toHaveFocus();
  });

  it("renders on the server", () => {
    expect(renderToString(<OverflowToolbar actions={actions} />)).toContain("Gamma");
  });
});
