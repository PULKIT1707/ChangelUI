import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EditorTabs, type EditorTab } from "../../src/components/editor-tabs";
const tabs: EditorTab[] = [
  { id: "a", title: "index.ts" },
  { id: "b", title: "app.tsx", dirty: true },
  { id: "c", title: "README.md" },
];
describe("EditorTabs", () => {
  it("renders a tablist with a panel, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <EditorTabs ref={ref} tabs={tabs} defaultValue="b" className="mt-4">
        Panel
      </EditorTabs>,
    );
    expect(ref.current).toBe(container.firstChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("tab", { name: "app.tsx, unsaved changes" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel");
  });
  it("moves with arrows and closes with Delete, activating the neighbor (a11y)", () => {
    const onValueChange = vi.fn();
    const onClose = vi.fn();
    render(<EditorTabs tabs={tabs} defaultValue="a" onValueChange={onValueChange} onClose={onClose} />);
    const first = screen.getByRole("tab", { name: "index.ts" });
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith("b");
    fireEvent.keyDown(screen.getByRole("tab", { name: "app.tsx, unsaved changes" }), { key: "Delete" });
    expect(onValueChange).toHaveBeenLastCalledWith("c");
    expect(onClose).toHaveBeenCalledWith("b", tabs[1]);
  });
  it("renders on the server", () => {
    expect(renderToString(<EditorTabs tabs={tabs} />)).toContain("README.md");
  });
});
