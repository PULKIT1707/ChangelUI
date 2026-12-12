import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TransferList } from "../../src/components/transfer-list";
const items = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma", disabled: true },
];
describe("TransferList", () => {
  it("forwards the ref, merges className and splits the items", () => {
    const ref = createRef<HTMLDivElement>();
    render(<TransferList ref={ref} items={items} defaultValue={["b"]} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("listbox", { name: "Available" })).toHaveTextContent("Alpha");
    expect(screen.getByRole("listbox", { name: "Selected" })).toHaveTextContent("Beta");
  });
  it("moves marked items across", () => {
    const onValueChange = vi.fn();
    render(<TransferList items={items} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("option", { name: "Alpha" }));
    fireEvent.click(screen.getByRole("button", { name: "Move marked to selected" }));
    expect(onValueChange).toHaveBeenCalledWith(["a"]);
  });
  it("moves all but disabled items, and supports keyboard moves (a11y)", () => {
    const onValueChange = vi.fn();
    render(<TransferList items={items} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Move all to selected" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["a", "b"]);
    const list = screen.getByRole("listbox", { name: "Available" });
    fireEvent.focus(list);
    fireEvent.keyDown(list, { key: "Enter" });
    expect(screen.getByRole("listbox", { name: "Selected" })).toHaveTextContent("Alpha");
  });
  it("renders on the server", () => {
    expect(renderToString(<TransferList items={items} />)).toContain("Available");
  });
});
