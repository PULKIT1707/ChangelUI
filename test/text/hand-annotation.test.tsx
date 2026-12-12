import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { annotationPaths, HandAnnotation } from "../../src/text/hand-annotation";
describe("HandAnnotation", () => {
  it("renders the tag, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <HandAnnotation ref={ref} type="box" className="mt-4">
        Note
      </HandAnnotation>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("SPAN");
    expect(root).toHaveAttribute("data-type", "box");
    expect(root.className).toContain("mt-4");
    expect(root.querySelectorAll("path")).toHaveLength(2);
  });
  it("keeps the text readable and hides the mark (a11y)", () => {
    const { container } = render(<HandAnnotation>Readable</HandAnnotation>);
    expect(screen.getByText("Readable")).toBeVisible();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
  it("draws seeded, valid paths for every type", () => {
    for (const t of ["underline", "circle", "box", "highlight", "strike", "cross", "bracket"] as const) {
      const paths = annotationPaths(t, 2, 3);
      expect(paths.length).toBeGreaterThan(0);
      for (const d of paths) expect(d).toMatch(/^M-?\d/);
      expect(annotationPaths(t, 2, 3)).toEqual(paths);
    }
    expect(annotationPaths("highlight", 3, 1)).toHaveLength(1);
  });
  it("shows the mark at once under reduced motion, and hides it with show=false", () => {
    const { container, rerender } = render(
      <MotionConfig reducedMotion="always">
        <HandAnnotation>Calm</HandAnnotation>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "shown");
    rerender(
      <MotionConfig reducedMotion="always">
        <HandAnnotation show={false}>Calm</HandAnnotation>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "hidden");
  });
  it("renders on the server", () => {
    expect(renderToString(<HandAnnotation type="circle">Server</HandAnnotation>)).toContain("Server");
  });
});
