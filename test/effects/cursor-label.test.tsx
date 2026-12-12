import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CursorLabel } from "../../src/effects/cursor-label";
describe("CursorLabel", () => {
  it("renders children, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <CursorLabel ref={ref} className="mt-4">
        <button type="button">Open</button>
      </CursorLabel>,
    );
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-state", "idle");
    expect(screen.getByRole("button", { name: "Open" })).toBeVisible();
  });
  it("shows a marked child's label for mouse pointers only (a11y: pill is hidden)", () => {
    const { container } = render(
      <CursorLabel label={null}>
        <div data-cursor-label="Play">Video</div>
        <div>Plain</div>
      </CursorLabel>,
    );
    const root = container.firstElementChild!;
    fireEvent.pointerMove(screen.getByText("Video"), { pointerType: "mouse" });
    expect(root).toHaveAttribute("data-state", "active");
    expect(screen.getByText("Play").closest("[aria-hidden]")).not.toBeNull();
    fireEvent.pointerMove(screen.getByText("Plain"), { pointerType: "mouse" });
    expect(root).toHaveAttribute("data-state", "idle");
    fireEvent.pointerMove(screen.getByText("Video"), { pointerType: "touch" });
    expect(root).toHaveAttribute("data-state", "idle");
  });
  it("renders on the server", () => {
    expect(renderToString(<CursorLabel>Server</CursorLabel>)).toContain('data-state="idle"');
  });
});
