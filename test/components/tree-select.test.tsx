import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TreeSelect } from "../../src/components/tree-select";

const nodes = [
  { value: "eu", label: "Europe", children: [{ value: "fr", label: "France" }, { value: "de", label: "Germany" }] },
  { value: "jp", label: "Japan" },
];

describe("TreeSelect", () => {
  it("opens a tree, filters with a highlight and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<TreeSelect ref={ref} nodes={nodes} label="Region" className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("combobox", { name: /Region/ }));
    expect(screen.getByRole("tree", { name: "Region" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Search region" }), { target: { value: "germ" } });
    expect(screen.getByRole("treeitem", { name: /Germany/ })).toBeInTheDocument();
    expect(screen.queryByRole("treeitem", { name: /Japan/ })).toBeNull();
  });

  it("cascades checks in multiple mode and shows a mixed parent", () => {
    const onValueChange = vi.fn();
    render(<TreeSelect nodes={nodes} multiple defaultValue={["fr"]} defaultExpanded={["eu"]} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("combobox", { name: /Select/ }));
    expect(screen.getByRole("treeitem", { name: /Europe/ })).toHaveAttribute("aria-checked", "mixed");
    fireEvent.click(screen.getByRole("treeitem", { name: /Europe/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(expect.arrayContaining(["fr", "de"]));
  });

  it("renders on the server", () => {
    expect(renderToString(<TreeSelect nodes={nodes} defaultValue={["jp"]} />)).toContain("Japan");
  });
});
