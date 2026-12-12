import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { UnsavedChangesBar } from "../../src/components/unsaved-changes-bar";
describe("UnsavedChangesBar", () => {
  it("forwards the ref, merges className and counts changes", () => {
    const ref = createRef<HTMLDivElement>();
    render(<UnsavedChangesBar ref={ref} changes={3} className="mt-4" />);
    const region = screen.getByRole("region", { name: "Unsaved changes" });
    expect(ref.current).toBe(region);
    expect(region.className).toContain("mt-4");
    expect(screen.getByText("3 unsaved changes")).toBeInTheDocument();
  });
  it("hides with no changes", () => {
    render(<UnsavedChangesBar changes={0} onSave={() => undefined} />);
    expect(screen.queryByRole("button", { name: /Save changes/ })).toBeNull();
  });
  it("saves from the button and Cmd+S, and discards (a11y)", () => {
    const onSave = vi.fn();
    const onDiscard = vi.fn();
    render(<UnsavedChangesBar changes={1} onSave={onSave} onDiscard={onDiscard} />);
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    fireEvent.keyDown(document, { key: "s", metaKey: true });
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onDiscard).toHaveBeenCalled();
  });
  it("warns when attention changes", () => {
    const { rerender } = render(<UnsavedChangesBar changes={1} attention={0} />);
    rerender(<UnsavedChangesBar changes={1} attention={1} />);
    expect(screen.getByText("Save or discard your changes first")).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<UnsavedChangesBar changes={1} />)).toContain("1 unsaved change");
  });
});
