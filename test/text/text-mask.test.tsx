import { render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TextMask } from "../../src/text/text-mask";

describe("TextMask", () => {
  it("renders the requested tag, merges className, forwards the ref and enters in view", async () => {
    const ref = createRef<HTMLElement>();
    render(
      <TextMask ref={ref} as="h2" className="mt-4" src="/a.png">
        Hello
      </TextMask>,
    );
    const root = screen.getByRole("heading", { name: "Hello" });
    expect(ref.current).toBe(root);
    expect(root.className).toContain("mt-4");
    expect(root.style.backgroundImage).toContain("a.png");
    await waitFor(() => expect(root).toHaveAttribute("data-state", "visible"));
    expect(root).toHaveAttribute("data-pan");
  });
  it("holds still under reduced motion and keeps the text readable (a11y)", () => {
    render(
      <MotionConfig reducedMotion="always">
        <TextMask>Readable</TextMask>
      </MotionConfig>,
    );
    const text = screen.getByText("Readable");
    expect(text).toHaveAttribute("data-state", "visible");
    expect(text).not.toHaveAttribute("data-pan");
  });
  it("renders on the server", () => {
    expect(renderToString(<TextMask>Server</TextMask>)).toContain("Server");
  });
});
