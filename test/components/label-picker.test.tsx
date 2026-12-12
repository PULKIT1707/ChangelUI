import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LabelPicker } from "../../src/components/label-picker";

const options = [
  { id: "bug", name: "bug", color: "var(--pui-danger)" },
  { id: "docs", name: "documentation", color: "var(--pui-info)" },
];

describe("LabelPicker", () => {
  it("filters, toggles with Enter and creates labels", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<LabelPicker ref={ref} className="mt-4" options={options} onValueChange={onValueChange} onCreate={() => undefined} />);
    expect(ref.current?.className).toContain("mt-4");
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "doc" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith(["docs"]);
    fireEvent.change(input, { target: { value: "perf" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith(["docs", "new-perf"]);
  });

  it("is a multi-select listbox with selected options (a11y)", () => {
    render(<LabelPicker options={options} defaultValue={["bug"]} />);
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
    expect(screen.getByRole("option", { name: "bug" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("button", { name: "Remove bug" })).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(<LabelPicker options={options} />)).toContain("documentation");
  });
});
