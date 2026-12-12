import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SelectionToolbar } from "../../src/components/selection-toolbar";

/** Selects the whole text of `node` and lets the debounced selection check run. */
function selectText(node: Node) {
  const range = document.createRange();
  range.selectNodeContents(node);
  // jsdom has no layout: give the range a box so the toolbar has something to anchor to.
  range.getBoundingClientRect = () => ({ x: 100, y: 200, top: 200, left: 100, bottom: 220, right: 300, width: 200, height: 20, toJSON: () => ({}) });
  const selection = document.getSelection()!;
  selection.removeAllRanges();
  selection.addRange(range);
  act(() => {
    document.dispatchEvent(new Event("selectionchange"));
    vi.advanceTimersByTime(120);
  });
}

afterEach(() => {
  document.getSelection()?.removeAllRanges();
  vi.useRealTimers();
});

describe("SelectionToolbar", () => {
  it("wraps the region, merges className and forwards the ref; the toolbar starts closed", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SelectionToolbar ref={ref} className="mt-4" actions={[{ id: "quote", label: "Quote", onSelect: () => {} }]}>
        <p>Content</p>
      </SelectionToolbar>,
    );
    expect(ref.current).toHaveAttribute("data-pui-selection-region");
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-state", "closed");
    expect(document.querySelector("[data-pui-selection-toolbar]")).toHaveAttribute("data-state", "closed");
  });

  it("opens over a selection inside the region and runs an action with the text (a11y)", () => {
    vi.useFakeTimers();
    const onQuote = vi.fn();
    const onChange = vi.fn();
    render(
      <SelectionToolbar actions={[{ id: "quote", label: "Quote", onSelect: ({ text }) => onQuote(text) }, { id: "copy", label: "Copy link", onSelect: () => {} }]} onSelectionChange={onChange}>
        <p>Pricing scales with seats.</p>
      </SelectionToolbar>,
    );
    selectText(screen.getByText("Pricing scales with seats.").firstChild!);
    const toolbar = screen.getByRole("toolbar", { name: "Selection actions" });
    expect(toolbar).toHaveAttribute("data-state", "open");
    expect(onChange).toHaveBeenLastCalledWith("Pricing scales with seats.");
    expect(screen.getByRole("status")).toHaveTextContent("Press Alt+F10");
    fireEvent.click(screen.getByRole("button", { name: "Quote" }));
    expect(onQuote).toHaveBeenCalledWith("Pricing scales with seats.");
    expect(toolbar).toHaveAttribute("data-state", "closed");
    expect(document.getSelection()?.isCollapsed).toBe(true);
  });

  it("ignores selections outside the region and reaches the toolbar with Alt+F10, roving with arrows", () => {
    vi.useFakeTimers();
    render(
      <>
        <p>Outside text</p>
        <SelectionToolbar actions={[{ id: "a", label: "First", onSelect: () => {} }, { id: "b", label: "Second", onSelect: () => {} }]}>
          <p>Inside text</p>
        </SelectionToolbar>
      </>,
    );
    selectText(screen.getByText("Outside text").firstChild!);
    expect(document.querySelector("[data-pui-selection-toolbar]")).toHaveAttribute("data-state", "closed");
    selectText(screen.getByText("Inside text").firstChild!);
    fireEvent.keyDown(document, { key: "F10", altKey: true });
    expect(screen.getByRole("button", { name: "First" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("button", { name: "First" }), { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Second" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("button", { name: "Second" }), { key: "Escape" });
    expect(document.querySelector("[data-pui-selection-toolbar]")).toHaveAttribute("data-state", "closed");
    expect(document.getSelection()?.toString()).toBe("Inside text");
  });

  it("renders the region on the server without the floating toolbar", () => {
    const html = renderToString(
      <SelectionToolbar actions={[{ id: "quote", label: "Quote", onSelect: () => {} }]}>
        <p>Server</p>
      </SelectionToolbar>,
    );
    expect(html).toContain("data-pui-selection-region");
    expect(html).not.toContain("data-pui-selection-toolbar");
  });
});
