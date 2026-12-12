import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { BottomSheet } from "../../src/components/bottom-sheet";

describe("BottomSheet", () => {
  it("renders a named modal dialog when open and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <BottomSheet ref={ref} defaultOpen title="Filters" description="Narrow the list">
        Content
      </BottomSheet>,
    );
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(ref.current).toBe(dialog);
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Narrow the list");
  });
  it("steps snap points from the keyboard (a11y)", () => {
    const onSnap = vi.fn();
    render(
      <BottomSheet defaultOpen title="Filters" snapPoints={[0.3, 0.6, 0.9]} onSnapIndexChange={onSnap}>
        Content
      </BottomSheet>,
    );
    const handle = screen.getByRole("button", { name: /Sheet height 30%/ });
    fireEvent.keyDown(handle, { key: "ArrowUp" });
    expect(onSnap).toHaveBeenLastCalledWith(1);
    fireEvent.keyDown(handle, { key: "End" });
    expect(onSnap).toHaveBeenLastCalledWith(2);
  });
  it("closes on ArrowDown from the lowest point", () => {
    const onOpenChange = vi.fn();
    render(
      <BottomSheet defaultOpen title="Filters" onOpenChange={onOpenChange}>
        Content
      </BottomSheet>,
    );
    fireEvent.keyDown(screen.getByRole("button", { name: /Sheet height/ }), { key: "ArrowDown" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
  it("renders nothing on the server while closed", () => {
    expect(renderToString(<BottomSheet title="Filters">Server</BottomSheet>)).not.toContain("Server");
  });
});
