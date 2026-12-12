import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { InlineConfirm } from "../../src/components/inline-confirm";
describe("InlineConfirm", () => {
  it("forwards the ref, expands in place and confirms", async () => {
    const ref = createRef<HTMLDivElement>();
    const onConfirm = vi.fn();
    render(
      <InlineConfirm ref={ref} className="mt-4" onConfirm={onConfirm}>
        Delete
      </InlineConfirm>,
    );
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const group = screen.getByRole("group", { name: "Are you sure?" });
    fireEvent.click(within(group).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledOnce());
  });
  it("focuses Cancel and backs out on Escape (a11y)", () => {
    const onCancel = vi.fn();
    render(<InlineConfirm onCancel={onCancel}>Remove</InlineConfirm>);
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    const cancel = screen.getByRole("button", { name: "Cancel" });
    expect(cancel).toHaveFocus();
    fireEvent.keyDown(cancel, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledOnce();
  });
  it("renders on the server", () => {
    expect(renderToString(<InlineConfirm>Delete</InlineConfirm>)).toContain("Delete");
  });
});
