import { render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StrikeSwap } from "../../src/text/strike-swap";

describe("StrikeSwap", () => {
  it("renders the tag, merges className, forwards the ref and swaps in view", async () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<StrikeSwap ref={ref} as="p" from="$99" to="$49" className="mt-4" />);
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("P");
    expect(root.className).toContain("mt-4");
    await waitFor(() => expect(root).toHaveAttribute("data-state", "swapped"));
  });
  it("uses del and ins with spoken was and now (a11y)", () => {
    const { container } = render(<StrikeSwap trigger="mount" from="$99" to="$49" />);
    expect(container.querySelector("del")).toHaveTextContent("was $99");
    expect(container.querySelector("ins")).toHaveTextContent("now $49");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
  it("supports the above placement and custom words", () => {
    render(<StrikeSwap trigger="mount" placement="above" from="Basic" to="Starter" oldLabel="renamed from" newLabel="to" />);
    expect(screen.getByText("renamed from")).toBeInTheDocument();
  });
  it("is swapped at once under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <StrikeSwap from="a" to="b" />
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "swapped");
  });
  it("renders on the server", () => {
    const html = renderToString(<StrikeSwap from="$99" to="$49" />);
    expect(html).toContain("<del");
    expect(html).toContain('data-state="idle"');
  });
});
