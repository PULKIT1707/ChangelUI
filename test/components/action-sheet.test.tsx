import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ActionSheet } from "../../src/components/action-sheet";

describe("ActionSheet", () => {
  it("runs actions, arms destructive ones and closes", () => {
    const onShare = vi.fn();
    const onDelete = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <ActionSheet
        defaultOpen
        onOpenChange={onOpenChange}
        title="Photo"
        confirmDestructive
        actions={[
          { id: "share", label: "Share", onSelect: onShare },
          { id: "delete", label: "Delete", destructive: true, onSelect: onDelete },
        ]}
      />,
    );
    expect(screen.getByRole("dialog", { name: "Photo" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Delete/ }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Delete/ })).toHaveAttribute("data-armed");
    fireEvent.click(screen.getByRole("button", { name: /Delete/ }));
    expect(onDelete).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
  it("renders nothing on the server while closed", () => {
    expect(renderToString(<ActionSheet actions={[{ id: "a", label: "A" }]} />)).not.toContain("A</");
  });
});
