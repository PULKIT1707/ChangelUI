import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { undoable, UndoToaster } from "../../src/components/undo-toast";

let n = 0;
const nextScope = () => `test-${++n}`;

async function flush() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe("UndoToaster", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("commits when the window ends", async () => {
    const scope = nextScope();
    const ref = createRef<HTMLElement>();
    const commit = vi.fn();
    const undo = vi.fn();
    render(<UndoToaster ref={ref} scope={scope} hotkey={false} />);
    expect(ref.current).toHaveAttribute("aria-label", "Undo");
    act(() => {
      undoable({ scope, label: "Archived 1 thread", commit, undo, durationMs: 4000 });
    });
    expect(screen.getByText("Archived 1 thread")).toBeInTheDocument();
    expect(commit).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    await flush();
    expect(commit).toHaveBeenCalledTimes(1);
    expect(undo).not.toHaveBeenCalled();
  });

  it("undoes with the button and never commits", () => {
    const scope = nextScope();
    const commit = vi.fn();
    const undo = vi.fn();
    render(<UndoToaster scope={scope} hotkey={false} />);
    act(() => {
      undoable({ scope, label: "Deleted “Q3 plan”", commit, undo });
    });
    fireEvent.click(screen.getByRole("button", { name: /Undo/ }));
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(undo).toHaveBeenCalledTimes(1);
    expect(commit).not.toHaveBeenCalled();
  });

  it("merges a group into one toast with a fresh window", async () => {
    const scope = nextScope();
    const commits = [vi.fn(), vi.fn(), vi.fn()];
    render(<UndoToaster scope={scope} hotkey={false} />);
    for (const commit of commits) {
      act(() => {
        undoable({ scope, group: "files", label: (count) => `Deleted ${count} ${count === 1 ? "file" : "files"}`, commit, undo: () => {}, durationMs: 3000 });
        vi.advanceTimersByTime(2000);
      });
    }
    expect(screen.getByText("Deleted 3 files")).toBeInTheDocument();
    expect(commits[0]).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    await flush();
    for (const commit of commits) expect(commit).toHaveBeenCalledTimes(1);
  });

  it("rolls back and says so when the commit fails", async () => {
    const scope = nextScope();
    const undo = vi.fn();
    render(<UndoToaster scope={scope} hotkey={false} />);
    act(() => {
      undoable({ scope, label: "Removed Ada", commit: () => Promise.reject(new Error("offline")), undo, errorLabel: "Couldn't remove Ada. She's back." });
    });
    fireEvent.click(screen.getByRole("button", { name: "Dismiss and keep the change" }));
    await flush();
    expect(undo).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Couldn't remove Ada. She's back.")).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(() => renderToString(<UndoToaster strategy="absolute" scope="ssr" />)).not.toThrow();
  });
});
