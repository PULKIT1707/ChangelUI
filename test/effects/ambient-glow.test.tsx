import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AmbientGlow } from "../../src/effects/ambient-glow";
describe("AmbientGlow", () => {
  it("builds the glow from the image child, keeps it out of the a11y tree and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <AmbientGlow ref={ref} className="rounded-pui-xl" blur={24}>
        <figure>
          <img src="/cover.jpg" alt="Album cover" />
        </figure>
      </AmbientGlow>,
    );
    expect(ref.current).toHaveAttribute("data-mode", "image");
    expect(ref.current?.className).toContain("rounded-pui-xl");
    expect(screen.getAllByRole("img")).toHaveLength(1);
    const glow = container.querySelector('[aria-hidden="true"] img');
    expect(glow).toHaveAttribute("src", "/cover.jpg");
    expect(glow).toHaveAttribute("alt", "");
  });
  it("uses a canvas for video and colors for other content", () => {
    const { container, rerender } = render(
      <AmbientGlow>
        <video src="/clip.mp4" muted aria-label="Clip" />
      </AmbientGlow>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-mode", "video");
    expect(container.querySelector("canvas")).not.toBeNull();
    rerender(
      <AmbientGlow colors={["red", "blue"]}>
        <p>Live UI</p>
      </AmbientGlow>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-mode", "colors");
  });
  it("lights on hover or focus only with trigger hover", () => {
    const { container } = render(
      <AmbientGlow trigger="hover" src="/a.jpg">
        <button type="button">Open</button>
      </AmbientGlow>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-state", "idle");
    fireEvent.focus(screen.getByRole("button", { name: "Open" }));
    expect(root).toHaveAttribute("data-state", "lit");
  });
  it("renders on the server with the image glow", () => {
    const html = renderToString(
      <AmbientGlow>
        <img src="/x.jpg" alt="X" />
      </AmbientGlow>,
    );
    expect(html).toContain('data-mode="image"');
    expect(html.match(/src="\/x\.jpg"/g)).toHaveLength(2);
  });
});
