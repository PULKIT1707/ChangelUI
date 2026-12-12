import { render, screen, fireEvent } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BookCover } from "../../src/effects/book-cover";
describe("BookCover", () => {
  it("renders a named image, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(<BookCover ref={ref} title="Field Notes" author="A. Lee" className="m-2" />);
    const book = screen.getByRole("img", { name: "Field Notes by A. Lee" });
    expect(ref.current).toBe(book);
    expect(book.className).toContain("m-2");
  });
  it("is one link with href and lifts on focus (a11y)", () => {
    render(<BookCover title="Guide" href="/guide" />);
    const link = screen.getByRole("link", { name: "Guide" });
    fireEvent.focus(link);
    expect(link).toHaveAttribute("data-state", "lifted");
  });
  it("renders on the server", () => {
    expect(renderToString(<BookCover title="SSR" />)).toContain("SSR");
  });
});
