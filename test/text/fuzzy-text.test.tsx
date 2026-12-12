import { render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FuzzyText } from "../../src/text/fuzzy-text";

describe("FuzzyText", () => {
  it("renders the requested tag, merges className, forwards the ref and enters in view", async () => {
    const ref = createRef<HTMLElement>();
    render(
      <FuzzyText ref={ref} as="h2" className="mt-4">
        Hello
      </FuzzyText>,
    );
    const root = screen.getByText("Hello");
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("H2");
    expect(root.className).toContain("box-border");
    expect(root.className).toContain("mt-4");
    await waitFor(() => expect(root).toHaveAttribute("data-state", "visible"));
  });

  it("keeps the text in the accessibility tree (a11y)", () => {
    render(<FuzzyText trigger="mount">Readable</FuzzyText>);
    const text = screen.getByText("Readable");
    expect(text.closest("[aria-hidden='true']")).toBeNull();
    expect(text).toHaveAttribute("data-state", "visible");
  });

  it("shows the final state at once under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <FuzzyText>Calm</FuzzyText>
      </MotionConfig>,
    );
    const text = screen.getByText("Calm");
    expect(text).toHaveAttribute("data-state", "visible");
    expect(text.style.opacity).toBe("1");
    expect(text.style.filter).toBe("");
  });

  it("applies the turbulence filter when motion is allowed", () => {
    render(<FuzzyText trigger="mount">Buzz</FuzzyText>);
    const text = screen.getByText("Buzz");
    expect(text.style.filter).toContain("#pui-fuzz-");
    expect(text.querySelector("feDisplacementMap, fedisplacementmap")).not.toBeNull();
  });

  it("renders the hidden pre-trigger state on the server", () => {
    const html = renderToString(<FuzzyText>Server</FuzzyText>);
    expect(html).toContain("Server");
    expect(html).toContain('data-state="hidden"');
  });
});
