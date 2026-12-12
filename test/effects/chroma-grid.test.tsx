import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ChromaGrid } from "../../src/effects/chroma-grid";

const items = [
  { title: "Ada Park", subtitle: "Design lead", href: "#ada", meta: "@ada" },
  { title: "Ben Ito", subtitle: "Engineer" },
];

describe("ChromaGrid", () => {
  it("renders a list of cards, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<ChromaGrid ref={ref} items={items} className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("renders links for items with href and keeps text readable (a11y)", () => {
    render(<ChromaGrid items={items} />);
    expect(screen.getByRole("link", { name: /Ada Park/ })).toHaveAttribute("href", "#ada");
    expect(screen.getByText("Engineer")).toBeVisible();
  });

  it("starts in grayscale and colours cards near the pointer", () => {
    render(<ChromaGrid items={items} />);
    const link = screen.getByRole("link", { name: /Ada Park/ });
    expect(link.style.filter).toContain("grayscale(1");
    fireEvent.pointerMove(link, { clientX: 0, clientY: 0 });
    expect(link.style.filter).toContain("grayscale(0.000)");
    fireEvent.pointerLeave(link.closest("ul")?.parentElement as HTMLElement);
    expect(link.style.filter).toContain("grayscale(1");
  });

  it("renders on the server", () => {
    expect(renderToString(<ChromaGrid items={items} />)).toContain("Ada Park");
  });
});
