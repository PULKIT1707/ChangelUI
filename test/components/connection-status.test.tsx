import { act, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ConnectionStatus } from "../../src/components/connection-status";
const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
describe("ConnectionStatus", () => {
  it("renders nothing visible while online, forwards the ref and className", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<ConnectionStatus ref={ref} position="inline" className="mt-4" online />);
    expect(ref.current).toHaveAttribute("data-state", "online");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("status")).toHaveTextContent("");
  });
  it("announces offline with the queued count and offers Retry now (a11y)", () => {
    const onRetry = vi.fn();
    wrap(<ConnectionStatus position="inline" online={false} pending={3} onRetry={onRetry} />);
    expect(screen.getByRole("status")).toHaveTextContent("You're offline. 3 changes saved on this device.");
    screen.getByRole("button", { name: "Retry now" }).click();
    expect(onRetry).toHaveBeenCalledOnce();
  });
  it("confirms the sync when the connection returns, then folds away", () => {
    vi.useFakeTimers();
    const { rerender, container } = wrap(<ConnectionStatus position="inline" reachable={false} pending={2} confirmMs={1000} />);
    expect(container.firstElementChild).toHaveAttribute("data-state", "unreachable");
    rerender(
      <MotionConfig reducedMotion="always">
        <ConnectionStatus position="inline" reachable pending={0} syncedCount={2} confirmMs={1000} />
      </MotionConfig>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Back online. 2 changes synced.");
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(container.firstElementChild).toHaveAttribute("data-state", "online");
    vi.useRealTimers();
  });
  it("renders on the server", () => {
    expect(renderToString(<ConnectionStatus position="inline" online={false} />)).toContain("offline");
  });
});
