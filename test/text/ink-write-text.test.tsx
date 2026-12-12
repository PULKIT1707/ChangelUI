import { render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { estimateInkWidth, InkWriteText } from "../../src/text/ink-write-text";
describe("InkWriteText", () => {
  it("renders the requested tag, merges className, forwards the ref and writes in view", async () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <InkWriteText ref={ref} as="h2" className="mt-4">
        Hello
      </InkWriteText>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("H2");
    expect(root.className).toContain("box-border");
    expect(root.className).toContain("mt-4");
    expect(root.querySelector("svg text")?.textContent).toBe("Hello");
    await waitFor(() => expect(root).toHaveAttribute("data-state", "visible"));
  });
  it("keeps the words readable and the drawing hidden (a11y)", () => {
    const { container } = render(<InkWriteText trigger="mount">Readable</InkWriteText>);
    expect(screen.getByText("Readable", { selector: "span" }).closest("[aria-hidden='true']")).toBeNull();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
  it("shows the inked words at once under reduced motion, without a nib", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <InkWriteText>Calm</InkWriteText>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "visible");
    expect(container.querySelector("circle")).toBeNull();
  });
  it("renders the hidden pre-trigger state on the server with an estimated width", () => {
    const html = renderToString(<InkWriteText>Server</InkWriteText>);
    expect(html).toContain("Server");
    expect(html).toContain('data-state="hidden"');
    expect(estimateInkWidth("abcd")).toBeGreaterThan(estimateInkWidth("ab"));
  });
});
