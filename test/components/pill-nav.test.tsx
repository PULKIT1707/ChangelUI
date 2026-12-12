import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PillNav } from "../../src/components/pill-nav";

const items = [
  { value: "home", label: "Home" },
  { value: "work", label: "Work" },
  { value: "about", label: "About", href: "#about" },
];

describe("PillNav", () => {
  it("renders a labelled nav landmark, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(<PillNav ref={ref} items={items} className="mt-4" aria-label="Site" />);
    const nav = screen.getByRole("navigation", { name: "Site" });
    expect(ref.current).toBe(nav);
    expect(nav.className).toContain("mt-4");
  });

  it("marks the first item current and moves it on click (a11y)", () => {
    const onValueChange = vi.fn();
    render(<PillNav items={items} onValueChange={onValueChange} />);
    expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(screen.getByRole("button", { name: "Work" }));
    expect(onValueChange).toHaveBeenCalledWith("work");
    expect(screen.getByRole("button", { name: "Work" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Home" })).not.toHaveAttribute("aria-current");
  });

  it("renders links for items with href and respects a controlled value", () => {
    render(<PillNav items={items} value="about" />);
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
  });

  it("renders on the server", () => {
    expect(renderToString(<PillNav items={items} />)).toContain('aria-current="page"');
  });
});
