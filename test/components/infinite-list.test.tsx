import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { InfiniteList } from "../../src/components/infinite-list";

describe("InfiniteList", () => {
  it("renders a named list with a Load more fallback and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <InfiniteList ref={ref} hasMore auto={false} label="Orders" className="mt-4" onLoadMore={() => {}}>
        <li>One</li>
      </InfiniteList>,
    );
    expect(ref.current).toHaveAttribute("data-state", "more");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("list", { name: "Orders" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Load more" })).toBeInTheDocument();
  });
  it("loads once per click, marks the list busy and shows Retry on failure (a11y)", async () => {
    let reject: (e: Error) => void = () => {};
    const onLoadMore = vi.fn(() => new Promise<void>((_, r) => (reject = r)));
    render(
      <InfiniteList hasMore auto={false} onLoadMore={onLoadMore}>
        <li>One</li>
      </InfiniteList>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("list")).toHaveAttribute("aria-busy", "true");
    await act(async () => reject(new Error("Network down")));
    expect(screen.getByText("Network down")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });
  it("shows the end message when there is nothing more", () => {
    render(
      <InfiniteList hasMore={false}>
        <li>One</li>
      </InfiniteList>,
    );
    expect(screen.getByText("You're all caught up")).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(
      renderToString(
        <InfiniteList hasMore>
          <li>Server</li>
        </InfiniteList>,
      ),
    ).toContain("Server");
  });
});
