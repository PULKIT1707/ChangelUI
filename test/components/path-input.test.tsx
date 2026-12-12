import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PathInput, type PathFolder } from "../../src/components/path-input";

const tree: PathFolder[] = [
  { name: "Projects", children: [{ name: "Website" }, { name: "Mobile" }] },
  { name: "Archive" },
];

describe("PathInput", () => {
  it("renders a named group with crumbs and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<PathInput ref={ref} folders={tree} defaultValue={["Projects"]} className="mt-4" />);
    const group = screen.getByRole("group", { name: "Folder path" });
    expect(ref.current).toBe(group);
    expect(group.className).toContain("mt-4");
    expect(screen.getByRole("button", { name: "Edit Projects" })).toBeInTheDocument();
  });
  it("autocompletes the current folder and accepts with Enter (a11y)", () => {
    const onChange = vi.fn();
    render(<PathInput folders={tree} defaultValue={["Projects"]} onValueChange={onChange} />);
    const input = screen.getByRole("combobox", { name: "Folder path" });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "mob" } });
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("option", { name: "Mobile" })).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(["Projects", "Mobile"]);
  });
  it("steps back with Backspace and marks new folders", () => {
    const onChange = vi.fn();
    render(<PathInput folders={tree} defaultValue={["Projects", "Draft"]} onValueChange={onChange} />);
    expect(screen.getByRole("button", { name: "Edit Draft" })).toHaveAttribute("data-new");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith(["Projects"]);
    expect(screen.getByRole("combobox")).toHaveValue("Draft");
  });
  it("renders on the server", () => {
    expect(renderToString(<PathInput folders={tree} defaultValue={["Archive"]} />)).toContain("Archive");
  });
});
