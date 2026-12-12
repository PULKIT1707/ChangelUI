import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SwipeActions } from "../../src/components/swipe-actions";
const trailing = [
  { id: "archive", label: "Archive", tone: "primary" as const },
  { id: "delete", label: "Delete", tone: "danger" as const },
];
describe("SwipeActions", () => {
  it("forwards the ref, merges className and hides closed actions", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SwipeActions ref={ref} className="mt-4" trailing={trailing}>
        Row
      </SwipeActions>,
    );
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-state", "closed");
    expect(screen.queryByRole("button", { name: "Archive" })).toBeNull();
  });
  it("opens with ArrowLeft and runs an action (a11y)", () => {
    const onAction = vi.fn();
    render(
      <SwipeActions trailing={trailing} onAction={onAction}>
        Row
      </SwipeActions>,
    );
    fireEvent.keyDown(screen.getByText("Row"), { key: "ArrowLeft" });
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onAction).toHaveBeenCalledWith("delete", "trailing");
  });
  it("renders on the server", () => {
    expect(renderToString(<SwipeActions trailing={trailing}>Server</SwipeActions>)).toContain("Server");
  });
});
