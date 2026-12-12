import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { OptimisticList, type OptimisticItem } from "../../src/components/optimistic-list";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const seed: OptimisticItem[] = [
  { id: "1", text: "Book the venue" },
  { id: "2", text: "Send invites", done: true },
];

describe("OptimisticList", () => {
  it("shows a new row at once and keeps it when saved", async () => {
    const ref = createRef<HTMLDivElement>();
    const request = deferred<OptimisticItem>();
    const onItemsChange = vi.fn();
    render(<OptimisticList ref={ref} label="Tasks" defaultItems={seed} onCreate={() => request.promise} onItemsChange={onItemsChange} />);
    expect(ref.current?.tagName).toBe("DIV");
    fireEvent.change(screen.getByRole("textbox", { name: "Add an item" }), { target: { value: "Order snacks" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    const row = screen.getByText("Order snacks").closest("li");
    expect(row).toHaveAttribute("data-status", "creating");
    expect(row).toHaveAttribute("aria-busy", "true");
    await act(async () => request.resolve({ id: "3", text: "Order snacks" }));
    expect(screen.getByText("Order snacks").closest("li")).toHaveAttribute("data-status", "idle");
    expect(onItemsChange).toHaveBeenLastCalledWith([...seed, { id: "3", text: "Order snacks" }]);
  });

  it("turns a failed add red with Retry and Discard", async () => {
    const onCreate = vi.fn(() => Promise.reject(new Error("Network error")));
    render(<OptimisticList defaultItems={seed} onCreate={onCreate} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Add an item" }), { target: { value: "Hire a DJ" } });
    await act(async () => {
      fireEvent.submit(screen.getByRole("textbox", { name: "Add an item" }).closest("form") as HTMLFormElement);
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Not added: Network error");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Retry" })));
    expect(onCreate).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    await waitFor(() => expect(screen.queryByText("Hire a DJ")).not.toBeInTheDocument());
  });

  it("brings a row back when the delete fails", async () => {
    const onDelete = vi.fn(() => Promise.reject(new Error("Forbidden")));
    render(<OptimisticList defaultItems={seed} onDelete={onDelete} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Delete: Book the venue" })));
    expect(screen.getByText("Book the venue").closest("li")).toHaveAttribute("data-status", "failed");
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't delete: Forbidden");
    fireEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(screen.getByText("Book the venue").closest("li")).toHaveAttribute("data-status", "idle");
  });

  it("checks optimistically and ignores late responses", async () => {
    const first = deferred<OptimisticItem | void>();
    const second = deferred<OptimisticItem | void>();
    const onUpdate = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    const onItemsChange = vi.fn();
    render(<OptimisticList defaultItems={seed} onUpdate={onUpdate} onItemsChange={onItemsChange} />);
    const box = screen.getByRole("checkbox", { name: "Done: Book the venue" });
    fireEvent.click(box);
    expect(box).toHaveAttribute("aria-checked", "true");
    fireEvent.click(box);
    expect(box).toHaveAttribute("aria-checked", "false");
    await act(async () => second.resolve());
    await act(async () => first.resolve());
    expect(onItemsChange).toHaveBeenCalledTimes(1);
    expect(onItemsChange).toHaveBeenLastCalledWith([{ ...seed[0], done: false }, seed[1]]);
  });

  it("renders on the server", () => {
    expect(renderToString(<OptimisticList defaultItems={seed} />)).toContain("Book the venue");
  });
});
