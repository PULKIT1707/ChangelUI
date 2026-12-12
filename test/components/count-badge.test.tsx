import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CountBadge } from "../../src/components/count-badge";
describe("CountBadge", () => {
  it("caps at max, labels for screen readers and forwards the ref", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <CountBadge ref={ref} count={120} className="x">
        <button type="button">Inbox</button>
      </CountBadge>,
    );
    expect(ref.current?.className).toContain("x");
    expect(ref.current?.querySelector("[data-count]")).toHaveAttribute("data-count", "99+");
    expect(screen.getByText("120 unread")).toHaveClass("sr-only");
  });
  it("hides at zero and supports a dot", () => {
    const { container, rerender } = render(<CountBadge count={0} />);
    expect(container.querySelector("[data-count]")).toBeNull();
    rerender(<CountBadge dot />);
    expect(screen.getByText("New")).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<CountBadge count={3} />)).toContain("3 unread");
  });
});
