import { render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ReceiptPrinter, stepFeed } from "../../src/effects/receipt-printer";
describe("ReceiptPrinter", () => {
  it("renders the receipt, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <ReceiptPrinter ref={ref} className="mt-4" label="Cafe">
        Total 8.40
      </ReceiptPrinter>,
    );
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText("Total 8.40")).toBeInTheDocument();
  });
  it("is printed at once under reduced motion and reports it (a11y)", async () => {
    const onPrinted = vi.fn();
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <ReceiptPrinter onPrinted={onPrinted}>Calm</ReceiptPrinter>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "printed");
    expect(container.firstElementChild).not.toHaveAttribute("aria-busy");
    await waitFor(() => expect(onPrinted).toHaveBeenCalledTimes(1));
  });
  it("feeds in monotonic steps that end at 1", () => {
    const f = stepFeed(4);
    const xs = Array.from({ length: 41 }, (_, i) => f(i / 40));
    expect(xs.every((v, i) => i === 0 || v >= xs[i - 1]!)).toBe(true);
    expect(f(1)).toBe(1);
    expect(f(0)).toBe(0);
  });
  it("renders the idle state on the server", () => {
    const html = renderToString(<ReceiptPrinter>Server</ReceiptPrinter>);
    expect(html).toContain("Server");
    expect(html).toContain('data-state="idle"');
  });
});
