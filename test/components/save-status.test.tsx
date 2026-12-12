import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SaveStatus } from "../../src/components/save-status";

describe("SaveStatus", () => {
  it("shows the state, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SaveStatus ref={ref} state="saving" className="mt-4" />);
    expect(ref.current).toHaveAttribute("data-state", "saving");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("status")).toHaveTextContent("Saving…");
  });
  it("announces the error reason and retries (a11y)", () => {
    const onRetry = vi.fn();
    render(<SaveStatus state="error" error="Network timeout" onRetry={onRetry} />);
    expect(screen.getByRole("status")).toHaveTextContent("Couldn't save: Network timeout");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
  it("counts queued edits while offline", () => {
    render(<SaveStatus state="offline" pending={3} />);
    expect(screen.getByRole("status")).toHaveTextContent("3 pending");
  });
  it("renders on the server", () => {
    expect(renderToString(<SaveStatus state="saved" savedAt="2026-03-10T11:57:00Z" />)).toContain("Saved");
  });
});
