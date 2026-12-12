import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CoverFlow } from "../../src/effects/cover-flow";
const items = [{ title: "Blue" }, { title: "Kind" }, { title: "Abbey" }, { title: "Rumours" }];
describe("CoverFlow", () => {
  it("renders a carousel region, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<CoverFlow ref={ref} aria-label="Albums" items={items} className="mt-4" />);
    expect(ref.current).toBe(screen.getByRole("region", { name: "Albums" }));
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-index", "1");
  });
  it("moves with arrow keys and keeps one tab stop (a11y)", () => {
    const onIndexChange = vi.fn();
    render(<CoverFlow items={items} defaultIndex={0} onIndexChange={onIndexChange} />);
    const first = screen.getByRole("button", { name: "Blue" });
    expect(first).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("button", { name: "Kind" })).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByRole("button", { name: "Kind" })).toHaveAttribute("aria-current", "true");
    fireEvent.keyDown(screen.getByRole("button", { name: "Kind" }), { key: "End" });
    expect(onIndexChange).toHaveBeenLastCalledWith(3);
  });
  it("centers a side cover on click and selects the centered one", () => {
    const onSelect = vi.fn();
    render(<CoverFlow items={items} index={2} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Abbey" }));
    expect(onSelect).toHaveBeenCalledWith(items[2], 2);
    fireEvent.click(screen.getByRole("button", { name: "Blue" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
  it("renders on the server", () => {
    expect(renderToString(<CoverFlow items={items} />)).toContain('data-index="1"');
  });
});
