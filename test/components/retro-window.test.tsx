import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { RetroWindow } from "../../src/components/retro-window";
describe("RetroWindow", () => {
  it("renders a named section, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <RetroWindow ref={ref} title="Notes" className="w-80">
        Body
      </RetroWindow>,
    );
    const win = screen.getByRole("region", { name: "Notes" });
    expect(ref.current).toBe(win);
    expect(win.className).toContain("w-80");
  });
  it("minimizes with aria-expanded and closes (a11y)", () => {
    const onClose = vi.fn();
    render(
      <RetroWindow title="Notes" onClose={onClose}>
        Body
      </RetroWindow>,
    );
    const min = screen.getByRole("button", { name: "Minimize" });
    expect(min).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(min);
    expect(screen.getByRole("button", { name: "Restore" })).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });
  it("hides itself on close without a handler", () => {
    render(<RetroWindow title="Temp">Body</RetroWindow>);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText("Body")).toBeNull();
  });
  it("renders on the server", () => {
    expect(renderToString(<RetroWindow title="SSR">Hi</RetroWindow>)).toContain("SSR");
  });
});
