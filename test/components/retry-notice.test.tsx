import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { RetryNotice } from "../../src/components/retry-notice";
describe("RetryNotice", () => {
  it("forwards the ref and retries automatically after the delay", async () => {
    vi.useFakeTimers();
    const ref = createRef<HTMLDivElement>();
    const onRetry = vi.fn(() => Promise.resolve());
    render(<RetryNotice ref={ref} className="mt-4" delays={[1]} onRetry={onRetry} />);
    expect(ref.current?.className).toContain("mt-4");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1100);
    });
    expect(onRetry).toHaveBeenCalledOnce();
    expect(ref.current).toHaveAttribute("data-state", "recovered");
    vi.useRealTimers();
  });
  it("stops on request and announces it (a11y)", () => {
    render(<RetryNotice onRetry={() => Promise.reject(new Error("x"))} />);
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(screen.getByRole("status")).toHaveTextContent("Automatic retries stopped.");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<RetryNotice onRetry={() => undefined} />)).toContain("Couldn");
  });
});
