import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EchoText } from "../../src/text/echo-text";
describe("EchoText", () => {
  it("renders the tag, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <EchoText ref={ref} as="h2" layers={3} className="mt-4">
        Hello
      </EchoText>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("H2");
    expect(root.className).toContain("mt-4");
    expect(root.querySelectorAll("[aria-hidden='true']")).toHaveLength(3);
  });
  it("keeps one readable copy (a11y)", () => {
    render(<EchoText trigger="mount">Readable</EchoText>);
    const copies = screen.getAllByText("Readable");
    expect(copies.filter((el) => !el.closest("[aria-hidden='true']"))).toHaveLength(1);
  });
  it("shows the final state at once under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <EchoText>Calm</EchoText>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "shown");
  });
  it("renders on the server", () => {
    expect(renderToString(<EchoText>Server</EchoText>)).toContain("Server");
  });
});
