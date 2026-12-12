import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { UploadQueue, type UploadItem } from "../../src/components/upload-queue";
const items: UploadItem[] = [
  { id: "a", name: "deck.pdf", size: 2_000_000, status: "uploading", progress: 0.5, speed: 500_000 },
  { id: "b", name: "photo.jpg", size: 1_000_000, status: "error", error: "Too large" },
  { id: "c", name: "notes.txt", size: 1_000, status: "done" },
];
describe("UploadQueue", () => {
  it("forwards the ref, summarises and shows progress", () => {
    const ref = createRef<HTMLDivElement>();
    render(<UploadQueue ref={ref} className="mt-4" items={items} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("status")).toHaveTextContent("Uploading 3 of 3");
    expect(screen.getByRole("progressbar", { name: "Uploading deck.pdf" })).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("Too large")).toBeInTheDocument();
  });
  it("names per-row actions and collapses (a11y)", () => {
    const onRetry = vi.fn();
    const onCancel = vi.fn();
    render(<UploadQueue items={items} onRetry={onRetry} onCancel={onCancel} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry photo.jpg" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel deck.pdf" }));
    expect(onRetry).toHaveBeenCalledWith("b");
    expect(onCancel).toHaveBeenCalledWith("a");
    const toggle = screen.getByRole("button", { name: "Hide uploads" });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
  it("renders on the server", () => {
    expect(renderToString(<UploadQueue items={items} />)).toContain("deck.pdf");
  });
});
