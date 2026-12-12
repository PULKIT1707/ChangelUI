import { render } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { fitFontSize, StretchText } from "../../src/text/stretch-text";
describe("StretchText", () => {
  it("renders the tag, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <StretchText ref={ref} as="h2" className="mt-4">
        Hello
      </StretchText>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("H2");
    expect(root.className).toContain("mt-4");
    expect(root.querySelectorAll("[aria-hidden='true'] > span")).toHaveLength(5);
  });
  it("is labelled with the plain text (a11y)", () => {
    const { container } = render(<StretchText trigger="mount">Sale</StretchText>);
    expect(container.firstElementChild).toHaveAttribute("aria-label", "Sale");
  });
  it("fits the font size to the width, clamped", () => {
    expect(fitFontSize(64, 320, 640, 16, 320)).toBe(128);
    expect(fitFontSize(64, 320, 6400, 16, 320)).toBe(320);
    expect(fitFontSize(64, 320, 320.2, 16, 320)).toBeNull();
    expect(fitFontSize(64, 0, 320, 16, 320)).toBeNull();
  });
  it("shows the final state at once under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <StretchText>Calm</StretchText>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "shown");
  });
  it("renders on the server at the initial size", () => {
    const html = renderToString(<StretchText initialSize={40}>Server</StretchText>);
    expect(html).toContain('aria-label="Server"');
    expect(html).toContain("font-size:40px");
  });
});
