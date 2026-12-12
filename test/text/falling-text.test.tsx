import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FallingText } from "../../src/text/falling-text";
describe("FallingText", () => {
  it("renders the requested tag, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <FallingText ref={ref} as="h2" className="mt-4">
        Page not found
      </FallingText>,
    );
    expect(ref.current?.tagName).toBe("H2");
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current).toHaveAttribute("data-state", "idle");
  });
  it("keeps one readable copy of the text and falls on Enter (a11y)", () => {
    const ref = createRef<HTMLElement>();
    render(<FallingText ref={ref}>Nothing here yet</FallingText>);
    const copy = screen.getByText("Nothing here yet");
    expect(copy.closest("[aria-hidden='true']")).toBeNull();
    expect(ref.current).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(ref.current!, { key: "Enter" });
    expect(ref.current).toHaveAttribute("data-state", "fallen");
  });
  it("resets when resetKey changes", () => {
    const ref = createRef<HTMLElement>();
    const { rerender } = render(<FallingText ref={ref} resetKey={0}>Drop me</FallingText>);
    fireEvent.click(ref.current!);
    expect(ref.current).toHaveAttribute("data-state", "fallen");
    rerender(<FallingText ref={ref} resetKey={1}>Drop me</FallingText>);
    expect(ref.current).toHaveAttribute("data-state", "idle");
  });
  it("stays still under reduced motion", () => {
    const ref = createRef<HTMLElement>();
    render(
      <MotionConfig reducedMotion="always">
        <FallingText ref={ref}>Calm</FallingText>
      </MotionConfig>,
    );
    fireEvent.click(ref.current!);
    expect(ref.current).toHaveAttribute("data-state", "static");
  });
  it("renders on the server", () => {
    const html = renderToString(<FallingText>Server words</FallingText>);
    expect(html).toContain('data-state="idle"');
    expect(html).toContain("Server words");
  });
});
