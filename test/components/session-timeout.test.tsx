import { act, fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SessionTimeout } from "../../src/components/session-timeout";
const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
describe("SessionTimeout", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  it("forwards the ref and className and starts active", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<SessionTimeout ref={ref} variant="inline" channel={null} className="mt-4" />);
    expect(ref.current).toHaveAttribute("data-state", "active");
    expect(ref.current?.className).toContain("mt-4");
  });
  it("warns before the end and extends on Stay signed in (a11y)", () => {
    const onExtend = vi.fn();
    wrap(<SessionTimeout variant="inline" channel={null} timeoutMs={10_000} warningMs={4_000} onExtend={onExtend} />);
    act(() => {
      vi.advanceTimersByTime(6_500);
    });
    expect(screen.getByRole("alertdialog", { name: "Are you still there?" })).toHaveTextContent("seconds");
    fireEvent.click(screen.getByRole("button", { name: "Stay signed in" }));
    expect(onExtend).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
  it("runs the save hook, then times out", async () => {
    const calls: string[] = [];
    wrap(<SessionTimeout variant="inline" channel={null} timeoutMs={3_000} warningMs={1_000} onBeforeTimeout={() => void calls.push("save")} onTimeout={(reason) => void calls.push(reason)} />);
    await act(async () => {
      vi.advanceTimersByTime(3_500);
    });
    expect(calls).toEqual(["save", "idle"]);
    expect(screen.getByRole("status")).toHaveTextContent("signed out");
  });
  it("renders on the server", () => {
    expect(renderToString(<SessionTimeout variant="inline" />)).toContain('data-state="active"');
  });
});
