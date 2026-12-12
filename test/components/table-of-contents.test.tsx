import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TableOfContents } from "../../src/components/table-of-contents";

describe("TableOfContents", () => {
  it("marks the first item and focuses the heading on jump", () => {
    const onNavigate = vi.fn();
    render(
      <>
        <h2 id="one">One</h2>
        <h2 id="two">Two</h2>
        <TableOfContents items={[{ id: "one", label: "One" }, { id: "two", label: "Two" }]} onNavigate={onNavigate} />
      </>,
    );
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "One" })).toHaveAttribute("aria-current", "location");
    fireEvent.click(screen.getByRole("link", { name: "Two" }));
    expect(onNavigate).toHaveBeenCalledWith("two");
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Two" }));
  });
  it("renders on the server", () => {
    expect(renderToString(<TableOfContents items={[{ id: "x", label: "Intro" }]} />)).toContain("Intro");
  });
});
