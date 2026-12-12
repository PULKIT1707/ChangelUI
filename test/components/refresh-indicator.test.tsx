import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { RefreshIndicator } from "../../src/components/refresh-indicator";

describe("RefreshIndicator", () => {
  it("forwards the ref, merges className and shows the age", () => {
    const ref = createRef<HTMLDivElement>();
    render(<RefreshIndicator ref={ref} lastUpdated={Date.now() - 120_000} onRefresh={() => undefined} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("status")).toHaveTextContent(/Updated 2 min/);
  });

  it("marks stale data and shows Retry after a failure (a11y)", async () => {
    const onRefresh = vi.fn(() => Promise.reject(new Error("offline")));
    const { container } = render(<RefreshIndicator lastUpdated={Date.now() - 600_000} onRefresh={onRefresh} />);
    expect(container.firstElementChild).toHaveAttribute("data-state", "stale");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Refresh now" }));
    });
    expect(onRefresh).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Retry refresh" })).toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("data-state", "error");
  });

  it("renders on the server", () => {
    expect(renderToString(<RefreshIndicator lastUpdated={0} onRefresh={() => undefined} />)).toContain("Updated");
  });
});
