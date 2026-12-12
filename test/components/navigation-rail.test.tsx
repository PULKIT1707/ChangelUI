import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { NavigationRail } from "../../src/components/navigation-rail";

const items = [
  { id: "home", label: "Home", icon: "H" },
  { id: "inbox", label: "Inbox", icon: "I", badge: 120 },
  { id: "files", label: "Files", icon: "F", disabled: true },
];

describe("NavigationRail", () => {
  it("renders a labelled nav, marks the current page and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(<NavigationRail ref={ref} items={items} className="mt-4" />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(ref.current).toBe(nav);
    expect(nav.className).toContain("mt-4");
    expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Inbox, 99+ new" })).toHaveAttribute("tabindex", "-1");
  });

  it("selects, skips disabled items and toggles expanded", () => {
    const onValueChange = vi.fn();
    const onExpandedChange = vi.fn();
    render(<NavigationRail items={items} onValueChange={onValueChange} onExpandedChange={onExpandedChange} />);
    fireEvent.click(screen.getByRole("button", { name: /Inbox/ }));
    expect(onValueChange).toHaveBeenCalledWith("inbox");
    fireEvent.click(screen.getByRole("button", { name: "Files" }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Expand navigation" }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
  });

  it("renders on the server", () => {
    expect(renderToString(<NavigationRail items={items} />)).toContain("Inbox");
  });
});
