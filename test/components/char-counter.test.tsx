import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CharCounter } from "../../src/components/char-counter";

describe("CharCounter", () => {
  it("counts emoji as one character and forwards the ref", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<CharCounter ref={ref} value={"hi 👋🏽"} max={10} />);
    expect(ref.current).toHaveAttribute("data-state", "ok");
    expect(screen.getByText("4 of 10 characters")).toBeInTheDocument();
  });
  it("warns near the limit and announces milestones", () => {
    const { rerender, container } = render(<CharCounter count={5} max={100} />);
    rerender(<CharCounter count={95} max={100} />);
    expect(container.firstElementChild).toHaveAttribute("data-state", "warn");
    expect(screen.getByText("5 characters left")).toBeInTheDocument();
    rerender(<CharCounter count={103} max={100} />);
    expect(container.firstElementChild).toHaveAttribute("data-state", "over");
    expect(screen.getByText("3 characters over the limit")).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<CharCounter count={3} max={280} variant="text" />)).toContain("280");
  });
});
