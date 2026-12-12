import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { StaggeredMenu, staggeredMenuDelay } from "../../src/components/staggered-menu";
const items = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about", description: "Who we are" },
];
describe("StaggeredMenu", () => {
  it("renders the toggle, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<StaggeredMenu ref={ref} items={items} className="mt-4" />);
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.className).toContain("mt-4");
    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  });
  it("opens a labelled dialog, closes on Escape and on a link (a11y)", () => {
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    render(<StaggeredMenu items={items} onItemSelect={onSelect} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("link", { name: /About/ })).toHaveAttribute("href", "#about");
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    fireEvent.click(screen.getByRole("link", { name: /Work/ }));
    expect(onSelect).toHaveBeenCalledWith(items[0]);
  });
  it("staggers links after the colored panels", () => {
    expect(staggeredMenuDelay(2, 0)).toBe(0.26);
    expect(staggeredMenuDelay(2, 2)).toBe(0.36);
  });
  it("skips the colored panels under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <StaggeredMenu items={items} defaultOpen contained />
      </MotionConfig>,
    );
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-modal");
    expect(document.querySelectorAll("[data-pui-staggered-layer]")).toHaveLength(0);
  });
  it("renders only the toggle on the server", () => {
    const html = renderToString(<StaggeredMenu items={items} />);
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('role="dialog"');
  });
});
