import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CubeCarousel } from "../../src/effects/cube-carousel";

const faces = ["One", "Two", "Three", "Four"].map((t) => <p key={t}>{t}</p>);

describe("CubeCarousel", () => {
  it("renders a labelled carousel region, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <CubeCarousel ref={ref} label="Features" className="mt-4">
        {faces}
      </CubeCarousel>,
    );
    const region = screen.getByRole("region", { name: "Features" });
    expect(ref.current).toBe(region);
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
    expect(region.className).toContain("mt-4");
  });

  it("turns with buttons and arrow keys and announces the face (a11y)", () => {
    const seen: number[] = [];
    render(
      <MotionConfig reducedMotion="always">
        <CubeCarousel onIndexChange={(i) => seen.push(i)}>{faces}</CubeCarousel>
      </MotionConfig>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Next face" }));
    expect(screen.getByText("Face 2 of 4")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByLabelText(/use the arrow keys/), { key: "ArrowLeft" });
    fireEvent.keyDown(screen.getByLabelText(/use the arrow keys/), { key: "ArrowLeft" });
    expect(seen).toEqual([1, 0, 3]);
    expect(screen.getByRole("button", { name: "Go to face 4" })).toHaveAttribute("aria-current", "true");
  });

  it("renders on the server", () => {
    expect(renderToString(<CubeCarousel>{faces}</CubeCarousel>)).toContain("Face 1 of 4");
  });
});
