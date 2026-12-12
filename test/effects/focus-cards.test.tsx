import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FocusCards } from "../../src/effects/focus-cards";

const items = [
  { title: "Lisbon", description: "7 nights" },
  { title: "Kyoto", description: "5 nights", href: "#kyoto" },
  { title: "Oaxaca" },
];

describe("FocusCards", () => {
  it("renders a list, merges className and forwards the ref", () => {
    const ref = createRef<HTMLUListElement>();
    render(<FocusCards ref={ref} items={items} className="mt-4" />);
    const list = screen.getByRole("list");
    expect(ref.current).toBe(list);
    expect(list.className).toContain("box-border");
    expect(list.className).toContain("mt-4");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("tracks the focused card and clears when focus leaves (a11y)", () => {
    render(<FocusCards items={items} />);
    const list = screen.getByRole("list");
    const link = screen.getByRole("link", { name: /Kyoto/ });
    fireEvent.focus(link);
    expect(list).toHaveAttribute("data-active", "1");
    fireEvent.blur(link, { relatedTarget: null });
    expect(list).not.toHaveAttribute("data-active");
  });

  it("makes cards buttons when onSelect is set", () => {
    const onSelect = vi.fn();
    render(<FocusCards items={items} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: /Oaxaca/ }));
    expect(onSelect).toHaveBeenCalledWith(items[2], 2);
  });

  it("renders on the server", () => {
    expect(renderToString(<FocusCards items={items} />)).toContain("Lisbon");
  });
});
