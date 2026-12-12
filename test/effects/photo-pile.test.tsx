import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PhotoPile } from "../../src/effects/photo-pile";
const photos = [
  { src: "a.png", alt: "Beach", caption: "Summer" },
  { src: "b.png", alt: "Hills" },
  { src: "c.png", alt: "City" },
];
describe("PhotoPile", () => {
  it("renders a labelled list of photos, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<PhotoPile ref={ref} photos={photos} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-layout", "pile");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("listitem", { name: "Beach" })).toHaveAttribute("tabindex", "0");
  });
  it("tidies into a grid and brings a photo forward with Enter (a11y)", () => {
    const onLayoutChange = vi.fn();
    const { container } = render(<PhotoPile photos={photos} onLayoutChange={onLayoutChange} />);
    const city = screen.getByRole("listitem", { name: "City" });
    const beach = screen.getByRole("listitem", { name: "Beach" });
    fireEvent.keyDown(beach, { key: "Enter" });
    expect(Number(beach.style.zIndex)).toBeGreaterThan(Number(city.style.zIndex));
    fireEvent.click(screen.getByRole("button", { name: "Tidy up" }));
    expect(container.firstElementChild).toHaveAttribute("data-layout", "grid");
    expect(onLayoutChange).toHaveBeenCalledWith("grid");
  });
  it("starts as a grid under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <PhotoPile photos={photos} />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-layout", "grid");
  });
  it("renders on the server", () => {
    expect(renderToString(<PhotoPile photos={photos} />)).toContain('data-layout="pile"');
  });
});
