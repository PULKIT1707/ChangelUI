import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AttachmentList } from "../../src/components/attachment-list";
describe("AttachmentList", () => {
  it("renders sizes, progress, errors and actions", () => {
    const ref = createRef<HTMLDivElement>();
    const onRemove = vi.fn();
    const onRetry = vi.fn();
    render(
      <AttachmentList
        ref={ref}
        className="mt-4"
        onRemove={onRemove}
        onRetry={onRetry}
        attachments={[
          { id: "a", name: "report.pdf", size: 2048 },
          { id: "b", name: "clip.mp4", progress: 40 },
          { id: "c", name: "big.zip", error: "Too large" },
        ]}
      />,
    );
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText("2.0 KB")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Uploading clip.mp4" })).toHaveAttribute("aria-valuenow", "40");
    fireEvent.click(screen.getByRole("button", { name: "Retry big.zip" }));
    expect(onRetry).toHaveBeenCalledWith("c");
    fireEvent.click(screen.getByRole("button", { name: "Remove report.pdf" }));
    expect(onRemove).toHaveBeenCalledWith("a");
  });
  it("renders on the server", () => {
    expect(renderToString(<AttachmentList attachments={[{ id: "a", name: "notes.txt" }]} />)).toContain("notes");
  });
});
