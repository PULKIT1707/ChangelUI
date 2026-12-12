import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PullToRefresh, PullToRefreshTrigger } from "../../src/components/pull-to-refresh";

const viewportOf = (root: HTMLElement) => root.querySelector<HTMLElement>("[data-pui-ptr-viewport]")!;

describe("PullToRefresh", () => {
  it("forwards the ref, merges className and refreshes from the built-in button (a11y)", async () => {
    const ref = createRef<HTMLDivElement>();
    let resolve: (value: string) => void = () => {};
    const onRefresh = vi.fn(() => new Promise<string>((r) => (resolve = r)));
    const { container } = render(
      <PullToRefresh ref={ref} className="h-96" onRefresh={onRefresh}>
        <p>Feed</p>
      </PullToRefresh>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.className).toContain("h-96");
    expect(root).toHaveAttribute("data-state", "idle");
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(onRefresh).toHaveBeenCalledOnce();
    expect(root).toHaveAttribute("data-state", "refreshing");
    expect(viewportOf(root)).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Refreshing…");
    await act(async () => resolve("3 new messages"));
    expect(root).toHaveAttribute("data-state", "done");
    expect(screen.getByRole("status")).toHaveTextContent("3 new messages");
  });

  it("refreshes after a touch pull past the threshold and shows the error state on rejection", async () => {
    const onRefresh = vi.fn(() => Promise.reject(new Error("offline")));
    const { container } = render(
      <PullToRefresh onRefresh={onRefresh}>
        <p>Feed</p>
      </PullToRefresh>,
    );
    const root = container.firstElementChild as HTMLElement;
    const viewport = viewportOf(root);
    fireEvent.touchStart(viewport, { touches: [{ clientX: 10, clientY: 10 }] });
    fireEvent.touchMove(viewport, { touches: [{ clientX: 10, clientY: 60 }] });
    expect(root).toHaveAttribute("data-state", "pulling");
    fireEvent.touchMove(viewport, { touches: [{ clientX: 12, clientY: 220 }] });
    expect(root).toHaveAttribute("data-state", "armed");
    await act(async () => {
      fireEvent.touchEnd(viewport, { touches: [] });
    });
    expect(onRefresh).toHaveBeenCalledOnce();
    expect(root).toHaveAttribute("data-state", "error");
    expect(screen.getByRole("status")).toHaveTextContent("Couldn't refresh");
  });

  it("does not refresh a short pull, and a trigger replaces the built-in button", () => {
    const onRefresh = vi.fn();
    const { container } = render(
      <PullToRefresh onRefresh={onRefresh}>
        <PullToRefreshTrigger>Reload</PullToRefreshTrigger>
      </PullToRefresh>,
    );
    const root = container.firstElementChild as HTMLElement;
    const viewport = viewportOf(root);
    fireEvent.touchStart(viewport, { touches: [{ clientX: 0, clientY: 0 }] });
    fireEvent.touchMove(viewport, { touches: [{ clientX: 0, clientY: 40 }] });
    fireEvent.touchEnd(viewport, { touches: [] });
    expect(onRefresh).not.toHaveBeenCalled();
    expect(root).toHaveAttribute("data-state", "idle");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(onRefresh).toHaveBeenCalledOnce();
  });

  it("renders on the server", () => {
    const html = renderToString(<PullToRefresh onRefresh={() => {}}>Server</PullToRefresh>);
    expect(html).toContain("Server");
    expect(html).toContain('data-state="idle"');
  });
});
