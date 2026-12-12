import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TextPath } from "../../src/text/text-path";

describe("TextPath", () => {
  it("sets the text along a path, keeps one readable copy and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <TextPath ref={ref} shape="arc" className="mt-4">
        Hello
      </TextPath>,
    );
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Hello", { selector: ".sr-only" })).toBeInTheDocument();
    const id = container.querySelector("defs path")?.getAttribute("id");
    expect(container.querySelector("textPath")?.getAttribute("href")).toBe(`#${id}`);
    expect(container.querySelector("defs path")?.getAttribute("d")).toMatch(/^M /);
  });

  it("uses a custom path and draws the guide", () => {
    const { container } = render(
      <TextPath path="M 0 50 L 200 50" viewBox="0 0 200 100" showPath>
        Line
      </TextPath>,
    );
    expect(container.querySelectorAll("path[d='M 0 50 L 200 50']")).toHaveLength(2);
  });

  it("sits still under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <TextPath animate="flow">Calm</TextPath>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "none");
  });

  it("renders on the server", () => {
    expect(renderToString(<TextPath animate="scroll">Server</TextPath>)).toContain("Server");
  });
});
