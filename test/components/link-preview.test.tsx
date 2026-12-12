import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LinkPreview } from "../../src/components/link-preview";

describe("LinkPreview", () => {
  it("renders a link, defaults the text to the host and forwards the ref", () => {
    const ref = createRef<HTMLAnchorElement>();
    render(<LinkPreview ref={ref} href="https://www.example.com/a" className="mt-4" />);
    const link = screen.getByRole("link", { name: "example.com" });
    expect(ref.current).toBe(link);
    expect(link.className).toContain("mt-4");
  });
  it("loads metadata once on hover and shows it", async () => {
    vi.useFakeTimers();
    const fetchMeta = vi.fn(() => Promise.resolve({ title: "Release notes", description: "What changed" }));
    render(
      <LinkPreview href="https://example.org/notes" fetchMeta={fetchMeta} openDelayMs={10}>
        notes
      </LinkPreview>,
    );
    fireEvent.pointerEnter(screen.getByRole("link", { name: "notes" }), { pointerType: "mouse" });
    await act(async () => {
      vi.advanceTimersByTime(20);
    });
    vi.useRealTimers();
    expect(await screen.findByText("Release notes")).toBeInTheDocument();
    expect(fetchMeta).toHaveBeenCalledTimes(1);
  });
  it("renders on the server", () => {
    expect(renderToString(<LinkPreview href="https://example.com">Server</LinkPreview>)).toContain("Server");
  });
});
