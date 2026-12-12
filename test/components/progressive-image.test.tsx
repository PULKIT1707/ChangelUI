import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ProgressiveImage } from "../../src/components/progressive-image";

describe("ProgressiveImage", () => {
  it("reserves the aspect ratio, forwards the ref and className", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ProgressiveImage ref={ref} className="mt-4" alt="Lake" width={800} height={600} />);
    expect(ref.current).toHaveAttribute("data-state", "loading");
    expect(ref.current?.style.aspectRatio).toBe("800 / 600");
    expect(ref.current?.className).toContain("mt-4");
  });

  it("is a labelled image that reports loaded (a11y)", () => {
    const onStateChange = vi.fn();
    const { container } = render(<ProgressiveImage src="/lake.jpg" alt="Lake at dawn" width={4} height={3} onStateChange={onStateChange} />);
    const root = screen.getByRole("img", { name: "Lake at dawn" });
    expect(root).toHaveAttribute("aria-busy", "true");
    fireEvent.load(container.querySelector('img[src="/lake.jpg"]')!);
    expect(root).toHaveAttribute("data-state", "loaded");
    expect(onStateChange).toHaveBeenCalledWith("loaded");
  });

  it("shows an error with Retry that tries again", () => {
    const { container } = render(<ProgressiveImage src="/missing.jpg" alt="Missing" width={4} height={3} />);
    fireEvent.error(container.querySelector('img[src="/missing.jpg"]')!);
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load image");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(container.firstElementChild).toHaveAttribute("data-state", "loading");
    expect(container.querySelector('img[src="/missing.jpg"]')).not.toBeNull();
  });

  it("renders on the server", () => {
    expect(renderToString(<ProgressiveImage src="/a.jpg" alt="Server" width={1} height={1} />)).toContain("Server");
  });
});
