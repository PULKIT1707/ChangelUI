import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Cascader } from "../../src/components/cascader";

const options = [
  {
    value: "eu",
    label: "Europe",
    children: [
      { value: "pt", label: "Portugal", children: [{ value: "lis", label: "Lisbon" }, { value: "opo", label: "Porto" }] },
      { value: "fr", label: "France", children: [{ value: "par", label: "Paris" }] },
    ],
  },
  { value: "as", label: "Asia", children: [{ value: "jp", label: "Japan", children: [{ value: "tyo", label: "Tokyo" }] }] },
];

describe("Cascader", () => {
  it("walks columns and selects a leaf path", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<Cascader ref={ref} className="mt-4" options={options} onValueChange={onValueChange} searchable={false} />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("button", { name: "Choose an option" }));
    fireEvent.click(screen.getByRole("option", { name: "Asia" }));
    fireEvent.click(screen.getByRole("option", { name: "Japan" }));
    fireEvent.click(screen.getByRole("option", { name: "Tokyo" }));
    expect(onValueChange).toHaveBeenCalledWith(["as", "jp", "tyo"]);
  });

  it("searches every leaf path from a combobox (a11y)", () => {
    const onValueChange = vi.fn();
    render(<Cascader options={options} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button"));
    const search = screen.getByRole("combobox", { name: "Search all levels" });
    fireEvent.change(search, { target: { value: "porto" } });
    expect(screen.getByRole("option", { name: /Porto/ })).toBeInTheDocument();
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith(["eu", "pt", "opo"]);
  });

  it("renders the selected path on the server", () => {
    expect(renderToString(<Cascader options={options} defaultValue={["eu", "pt", "lis"]} />)).toContain("Lisbon");
  });
});
