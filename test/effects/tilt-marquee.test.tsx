import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TiltMarquee } from "../../src/effects/tilt-marquee";
const rows = [
  ["Acme", "Globex"],
  ["Initech", "Umbrella"],
];
describe("TiltMarquee", () => {
  it("renders rows, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<TiltMarquee ref={ref} rows={rows} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-state", "running");
  });
  it("exposes one copy of each row to assistive tech (a11y)", () => {
    render(<TiltMarquee rows={rows} />);
    expect(screen.getAllByRole("list")).toHaveLength(2);
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });
  it("becomes a still grid under reduced motion", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MotionConfig reducedMotion="always">
        <TiltMarquee ref={ref} rows={rows} />
      </MotionConfig>,
    );
    expect(ref.current).toHaveAttribute("data-state", "static");
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });
  it("renders on the server", () => {
    expect(renderToString(<TiltMarquee rows={rows} />)).toContain("Initech");
  });
});
