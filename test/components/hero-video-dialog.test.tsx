import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HeroVideoDialog } from "../../src/components/hero-video-dialog";

describe("HeroVideoDialog", () => {
  it("renders a thumbnail button, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<HeroVideoDialog ref={ref} src="/intro.mp4" title="Product tour" className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("box-border");
    expect(ref.current?.className).toContain("mt-4");
    const play = screen.getByRole("button", { name: "Play video: Product tour" });
    expect(play).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector("video")).toBeNull();
  });

  it("opens a named dialog with the player only after pressing play (a11y)", () => {
    render(<HeroVideoDialog src="/intro.mp4" title="Product tour" />);
    fireEvent.click(screen.getByRole("button", { name: "Play video: Product tour" }));
    expect(screen.getByRole("dialog", { name: "Product tour" })).toBeInTheDocument();
    expect(document.querySelector("video")).toHaveAttribute("src", "/intro.mp4");
    expect(screen.getByRole("button", { name: "Close video" })).toBeInTheDocument();
  });

  it("uses an iframe for embed URLs", () => {
    render(<HeroVideoDialog src="https://player.example.com/embed/42" title="Keynote" defaultOpen />);
    expect(document.querySelector("iframe")).toHaveAttribute("title", "Keynote");
  });

  it("renders on the server without the player", () => {
    const html = renderToString(<HeroVideoDialog src="/intro.mp4" title="Server" />);
    expect(html).toContain("Server");
    expect(html).not.toContain("<video");
  });
});
