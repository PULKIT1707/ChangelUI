import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TaskTray } from "../../src/components/task-tray";
const tasks = [
  { id: "1", title: "report.pdf", status: "running" as const, progress: 40 },
  { id: "2", title: "photo.png", status: "error" as const, detail: "Network error" },
  { id: "3", title: "notes.txt", status: "done" as const },
];
describe("TaskTray", () => {
  it("forwards the ref, merges className and summarizes", () => {
    const ref = createRef<HTMLDivElement>();
    render(<TaskTray ref={ref} tasks={tasks} position="inline" className="mt-4" />);
    const region = screen.getByRole("region", { name: "Background tasks" });
    expect(ref.current).toBe(region);
    expect(region.className).toContain("mt-4");
    expect(screen.getByText("1 task in progress")).toBeInTheDocument();
  });
  it("cancels, retries and clears", () => {
    const onCancel = vi.fn();
    const onRetry = vi.fn();
    const onClear = vi.fn();
    render(<TaskTray tasks={tasks} onCancel={onCancel} onRetry={onRetry} onClear={onClear} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel report.pdf" }));
    fireEvent.click(screen.getByRole("button", { name: "Retry photo.png" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onCancel).toHaveBeenCalledWith("1");
    expect(onRetry).toHaveBeenCalledWith("2");
    expect(onClear).toHaveBeenCalled();
  });
  it("collapses with an expanded state (a11y)", () => {
    render(<TaskTray tasks={tasks} />);
    const toggle = screen.getByRole("button", { name: "Hide tasks" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Show tasks" })).toHaveAttribute("aria-expanded", "false");
  });
  it("renders on the server", () => {
    expect(renderToString(<TaskTray tasks={tasks} />)).toContain("report.pdf");
  });
});
