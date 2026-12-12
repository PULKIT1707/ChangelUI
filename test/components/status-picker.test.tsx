import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { StatusPicker } from "../../src/components/status-picker";
describe("StatusPicker", () => {
  it("opens, filters, picks with keys and restores focus", async () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<StatusPicker ref={ref} className="mt-4" defaultValue="todo" onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    const trigger = screen.getByRole("button", { name: "Status: Todo" });
    fireEvent.click(trigger);
    const input = screen.getByRole("combobox", { name: "Filter statuses" });
    expect(input).toHaveFocus();
    fireEvent.keyDown(input, { key: "5" });
    expect(onValueChange).toHaveBeenLastCalledWith("done");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Status: Done" }));
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "rev" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("in-review");
    expect(screen.getByRole("button", { name: "Status: In review" })).toHaveFocus();
  });
  it("renders on the server", () => {
    expect(renderToString(<StatusPicker defaultValue="in-progress" />)).toContain("In progress");
  });
});
