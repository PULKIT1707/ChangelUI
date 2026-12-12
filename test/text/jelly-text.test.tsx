import { render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JellyText, jellyKeyframes } from "../../src/text/jelly-text";

describe("JellyText", () => {
  it("renders the requested tag, merges className, forwards the ref and enters in view", async () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <JellyText ref={ref} as="h2" className="mt-4">
        Hi there
      </JellyText>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("H2");
    expect(root.className).toContain("mt-4");
    expect(root).toHaveAttribute("data-letters", "7");
    expect(root.querySelectorAll("[data-jelly-char]")).toHaveLength(7);
    await waitFor(() => expect(root).toHaveAttribute("data-state", "visible"));
  });
  it("gives screen readers the whole text once (a11y)", () => {
    const { container } = render(<JellyText trigger="mount">Readable</JellyText>);
    expect(screen.getByText("Readable")).toHaveClass("sr-only");
    expect(container.querySelector("[aria-hidden='true']")?.textContent).toBe("Readable");
  });
  it("shows the text at once under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <JellyText>Calm</JellyText>
      </MotionConfig>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-state", "visible");
    expect(root.className).not.toContain("opacity-0");
  });
  it("scales the wobble keyframes and returns to rest", () => {
    const frames = jellyKeyframes(1);
    expect(frames[0]?.transform).toBe("scale(1.000, 1.000)");
    expect(frames[1]?.transform).toBe("scale(1.300, 0.700)");
    expect(frames.at(-1)?.transform).toBe("scale(1.000, 1.000)");
    expect(jellyKeyframes(0)[1]?.transform).toBe("scale(1.000, 1.000)");
  });
  it("renders hidden before the trigger on the server", () => {
    const html = renderToString(<JellyText>Server</JellyText>);
    expect(html).toContain("Server");
    expect(html).toContain('data-state="hidden"');
  });
});
