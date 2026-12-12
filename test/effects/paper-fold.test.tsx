import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PaperFold } from "../../src/effects/paper-fold";

describe("PaperFold", () => {
  it("renders folded, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <PaperFold ref={ref} className="mt-4">
        Receipt
      </PaperFold>,
    );
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-state", "folded");
  });

  it("is a disclosure that controls the content (a11y)", () => {
    const calls: boolean[] = [];
    const onOpenChange = (open: boolean) => calls.push(open);
    render(<PaperFold onOpenChange={onOpenChange}>Receipt</PaperFold>);
    const button = screen.getByRole("button", { name: "Unfold" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById(button.getAttribute("aria-controls")!)).toHaveTextContent("Receipt");
    fireEvent.click(button);
    expect(calls).toEqual([true]);
    expect(screen.getByRole("button", { name: "Fold up" })).toHaveAttribute("aria-expanded", "true");
  });

  it("opens flat in one step under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <PaperFold>Still</PaperFold>
      </MotionConfig>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(container.firstElementChild).toHaveAttribute("data-state", "open");
  });

  it("renders on the server", () => {
    expect(renderToString(<PaperFold defaultOpen>Server</PaperFold>)).toContain("Server");
  });
});
