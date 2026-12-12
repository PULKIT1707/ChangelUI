import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Flipbook, spreadCount, spreadPages } from "../../src/effects/flipbook";

const pages = ["Cover", "Contents", "Coats", "Knits", "Boots"].map((t) => <p key={t}>{t}</p>);

describe("Flipbook", () => {
  it("renders a book region, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<Flipbook ref={ref} pages={pages} className="mt-4" label="Lookbook" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("aria-roledescription", "book");
    expect(root).toHaveAttribute("aria-label", "Lookbook");
    expect(root?.className).toContain("mt-4");
    expect(screen.getByText("Page 1 of 5")).toBeInTheDocument();
  });
  it("turns with the arrow keys and hides pages off the spread (a11y)", () => {
    const onSpreadChange = vi.fn();
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <Flipbook pages={pages} onSpreadChange={onSpreadChange} />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-spread", "0");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    fireEvent.keyDown(screen.getAllByRole("button", { name: "Next page" }).at(-1) as Element, { key: "ArrowRight" });
    expect(onSpreadChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByText("Pages 2–3 of 5")).toBeInTheDocument();
    expect(screen.getByText("Cover").closest("[aria-hidden='true']")).not.toBeNull();
    expect(screen.getByText("Coats").closest("[aria-hidden='true']")).toBeNull();
    fireEvent.keyDown(screen.getAllByRole("button", { name: "Next page" }).at(-1) as Element, { key: "End" });
    expect(screen.getByText("Pages 4–5 of 5")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });
  it("maps spreads to pages", () => {
    expect(spreadCount(5)).toBe(3);
    expect(spreadCount(4)).toBe(3);
    expect(spreadPages(0, 5)).toEqual([0, 1]);
    expect(spreadPages(2, 4)).toEqual([4, 0]);
  });
  it("turns forward from the page corner, which is tabbable without the buttons", () => {
    const { container } = render(<Flipbook pages={pages} controls={false} />);
    const corner = screen.getByRole("button", { name: "Next page" });
    expect(corner).toHaveAttribute("tabindex", "0");
    fireEvent.click(corner);
    expect(container.firstElementChild).toHaveAttribute("data-spread", "1");
  });
  it("renders on the server", () => {
    const html = renderToString(<Flipbook pages={pages} />);
    expect(html).toContain("Cover");
    expect(html).toContain('data-spread="0"');
  });
});
