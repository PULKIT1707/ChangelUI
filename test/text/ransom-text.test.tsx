import { render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RansomText, ransomCuts } from "../../src/text/ransom-text";

describe("RansomText", () => {
  it("renders the requested tag, merges className, forwards the ref and pastes in", async () => {
    const ref = createRef<HTMLElement>();
    render(
      <RansomText ref={ref} as="h2" className="mt-4">
        Hi you
      </RansomText>,
    );
    const root = screen.getByRole("heading", { name: "Hi you" });
    expect(ref.current).toBe(root);
    expect(root.className).toContain("mt-4");
    expect(root.querySelectorAll("[aria-hidden='true']")).toHaveLength(2);
    await waitFor(() => expect(root).toHaveAttribute("data-state", "visible"));
  });
  it("reads as the plain text, with the cut-outs hidden (a11y)", () => {
    render(<RansomText trigger="mount">Sale now</RansomText>);
    const el = screen.getByLabelText("Sale now");
    expect(el.querySelector("[aria-hidden='true']")?.textContent?.toLowerCase()).toBe("sale");
  });
  it("is deterministic and never repeats a swatch twice in a row", () => {
    const a = ransomCuts("hello world", 3, 8, 8);
    expect(ransomCuts("hello world", 3, 8, 8)).toEqual(a);
    for (let i = 1; i < a.length; i++) expect(a[i]!.swatch).not.toBe(a[i - 1]!.swatch);
    expect(a.every((c) => Math.abs(c.rotate) <= 8)).toBe(true);
  });
  it("shows every letter at once under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <RansomText>Calm</RansomText>
      </MotionConfig>,
    );
    expect(screen.getByLabelText("Calm")).toHaveAttribute("data-state", "visible");
  });
  it("renders on the server", () => {
    const html = renderToString(<RansomText>Server</RansomText>);
    expect(html).toContain('aria-label="Server"');
    expect(html).toContain('data-state="hidden"');
  });
});
