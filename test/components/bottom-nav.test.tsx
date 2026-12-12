import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { BottomNav } from "../../src/components/bottom-nav";

const items = [
  { id: "home", label: "Home", icon: "H" },
  { id: "inbox", label: "Inbox", icon: "I", badge: 120 },
  { id: "me", label: "Me", icon: "M", href: "/me", badge: true },
];

describe("BottomNav", () => {
  it("marks the active tab and switches on press", () => {
    const ref = createRef<HTMLElement>();
    const onValueChange = vi.fn();
    render(<BottomNav ref={ref} items={items} position="static" className="mt-4" onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(screen.getByRole("button", { name: "Inbox, 99+ new" }));
    expect(onValueChange).toHaveBeenCalledWith("inbox");
    expect(screen.getByRole("button", { name: "Inbox, 99+ new" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Me, new activity" })).toHaveAttribute("href", "/me");
  });
  it("renders on the server", () => {
    expect(renderToString(<BottomNav items={items} variant="bar" />)).toContain("Inbox");
  });
});
