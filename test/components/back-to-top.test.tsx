import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { BackToTop } from "../../src/components/back-to-top";

describe("BackToTop", () => {
  it("starts hidden and out of the tab order, forwarding the ref and className", () => {
    const ref = createRef<HTMLButtonElement>();
    const { container } = render(<BackToTop ref={ref} className="mt-4" />);
    const button = container.querySelector("button");
    expect(button).toHaveAttribute("aria-label", "Back to top");
    expect(ref.current).toBe(button);
    expect(button?.className).toContain("mt-4");
    expect(button).toHaveAttribute("data-state", "hidden");
    expect(button).toHaveAttribute("tabindex", "-1");
  });

  it("scrolls the container to the top and focuses the target", () => {
    const box = document.createElement("div");
    box.innerHTML = "<h1>Title</h1>";
    document.body.appendChild(box);
    box.scrollTo = vi.fn();
    render(<BackToTop container={{ current: box }} label="Top" />);
    fireEvent.click(screen.getByLabelText("Top"));
    expect(box.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    expect(document.activeElement?.textContent).toBe("Title");
    box.remove();
  });

  it("renders on the server", () => {
    expect(renderToString(<BackToTop />)).toContain('data-state="hidden"');
  });
});
