import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { VideoChapters } from "../../src/components/video-chapters";
const chapters = [
  { start: 60, title: "Setup" },
  { start: 0, title: "Intro" },
  { start: 150, title: "Deploy" },
];
describe("VideoChapters", () => {
  it("renders a div, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<VideoChapters ref={ref} className="mt-4" chapters={chapters} duration={240} />);
    expect(ref.current).toBe(container.firstChild);
    expect(ref.current?.tagName).toBe("DIV");
    expect(ref.current).toHaveAttribute("data-tone", "primary");
    expect(ref.current?.className).toContain("box-border");
    expect(ref.current?.className).toContain("mt-4");
  });
  it("sorts chapters and exposes a chapter-aware slider (a11y)", () => {
    render(<VideoChapters chapters={chapters} duration={240} />);
    const slider = screen.getByRole("slider", { name: "Seek" });
    expect(slider).toHaveAttribute("aria-valuetext", "Chapter 1 of 3, Intro: 0 seconds of 4 minutes 0 seconds");
    const items = screen.getByRole("navigation", { name: "Chapters" }).querySelectorAll("li");
    expect([...items].map((li) => li.textContent)).toEqual(["1Intro0:00 · 1 min", "2Setup1:00 · 2 min", "3Deploy2:30 · 2 min"]);
  });
  it("jumps between chapters with Page Up / Page Down and the list", () => {
    const onChapterChange = vi.fn();
    render(<VideoChapters chapters={chapters} duration={240} onChapterChange={onChapterChange} />);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "PageUp" });
    expect(slider).toHaveAttribute("aria-valuenow", "60");
    expect(onChapterChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: /Deploy/ }));
    expect(slider).toHaveAttribute("aria-valuenow", "150");
    expect(screen.getByRole("button", { name: /Deploy/ })).toHaveAttribute("aria-current", "true");
    fireEvent.keyDown(slider, { key: "PageDown" });
    expect(slider).toHaveAttribute("aria-valuenow", "60");
  });
  it("renders the overlay with playback state and hides the list", () => {
    render(<VideoChapters chapters={chapters} duration={240} list="none">{(s) => <p>Slide {s.chapter?.title}</p>}</VideoChapters>);
    expect(screen.getByText("Slide Intro")).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).toBeNull();
  });
  it("renders on the server", () => {
    expect(renderToString(<VideoChapters chapters={chapters} duration={240} />)).toContain("Deploy");
  });
});
