import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CardNav, cardNavAccent } from "../../src/components/card-nav";
const groups = [
  { title: "Product", links: [{ label: "Pricing", href: "#pricing" }] },
  { title: "Docs", links: [{ label: "Guides", href: "#guides" }], color: "red" },
];
describe("CardNav", () => {
  it("renders a nav, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(<CardNav ref={ref} groups={groups} className="mt-4" />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(ref.current).toBe(nav);
    expect(nav.className).toContain("mt-4");
  });
  it("expands into cards and closes on Escape back to the toggle (a11y)", () => {
    render(<CardNav groups={groups} />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("list", { name: "Docs" })).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Pricing/ });
    link.focus();
    fireEvent.keyDown(link, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(toggle);
  });
  it("cycles accents unless a group sets its own", () => {
    expect(cardNavAccent({}, 0)).toBe("var(--pui-chart-1)");
    expect(cardNavAccent({}, 4)).toBe("var(--pui-chart-2)");
    expect(cardNavAccent({ color: "red" }, 1)).toBe("red");
  });
  it("opens without the height animation under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <CardNav groups={groups} defaultOpen />
      </MotionConfig>,
    );
    expect(screen.getByRole("link", { name: /Guides/ })).toBeInTheDocument();
  });
  it("server-renders collapsed", () => {
    const html = renderToString(<CardNav groups={groups} />);
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("Pricing");
  });
});
