import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PageDots } from "../../src/components/page-dots";

describe("PageDots", () => {
  it("renders labelled dots with a sliding window and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<PageDots ref={ref} count={20} defaultValue={10} maxVisible={5} className="mt-4" />);
    expect(ref.current).toBe(screen.getByRole("group", { name: "Pages" }));
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getAllByRole("button")).toHaveLength(5);
    expect(screen.getByRole("button", { name: "Page 11 of 20" })).toHaveAttribute("aria-current", "true");
  });

  it("moves with arrow keys and clicks", () => {
    const onValueChange = vi.fn();
    render(<PageDots count={4} onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Page 1 of 4" }), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Page 4 of 4" }));
    expect(onValueChange).toHaveBeenLastCalledWith(3);
  });

  it("renders on the server", () => {
    expect(renderToString(<PageDots count={3} />)).toContain("Page 1 of 3");
  });
});
