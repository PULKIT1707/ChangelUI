import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { codePoint, glyphStep, TypeSpecimen } from "../../src/text/type-specimen";
describe("TypeSpecimen", () => {
  it("renders an article named by the typeface, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(<TypeSpecimen ref={ref} name="Inter" className="mt-4" />);
    const root = screen.getByRole("article", { name: "Inter" });
    expect(ref.current).toBe(root);
    expect(root.className).toContain("mt-4");
  });
  it("walks the glyph grid with arrow keys and toggles weights (a11y)", () => {
    render(<TypeSpecimen glyphs="ABCDEFGH" columns={4} weights={[400, 700]} />);
    const a = screen.getByRole("button", { name: "A U+0041" });
    expect(a).toHaveAttribute("tabindex", "0");
    a.focus();
    fireEvent.keyDown(a, { key: "ArrowDown" });
    const e = screen.getByRole("button", { name: "E U+0045" });
    expect(e).toHaveAttribute("aria-pressed", "true");
    expect(document.activeElement).toBe(e);
    fireEvent.click(screen.getByRole("button", { name: "700" }));
    expect(screen.getByRole("button", { name: "700" })).toHaveAttribute("aria-pressed", "true");
  });
  it("computes code points and grid steps", () => {
    expect(codePoint("é")).toBe("U+00E9");
    expect(glyphStep("ArrowUp", 1, 8, 4)).toBe(1);
    expect(glyphStep("End", 0, 8, 4)).toBe(7);
    expect(glyphStep("x", 0, 8, 4)).toBeNull();
  });
  it("renders on the server", () => {
    expect(renderToString(<TypeSpecimen name="Server" />)).toContain("Server");
  });
});
