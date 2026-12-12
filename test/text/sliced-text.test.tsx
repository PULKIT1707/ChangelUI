import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SlicedText } from "../../src/text/sliced-text";
describe("SlicedText", () => {
  it("renders the tag, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <SlicedText ref={ref} as="h2" className="mt-4">
        Hello
      </SlicedText>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("H2");
    expect(root.className).toContain("mt-4");
  });
  it("keeps one readable copy and opens on focus (a11y)", () => {
    const { container } = render(
      <SlicedText trigger="mount" entrance={false}>
        Readable
      </SlicedText>,
    );
    const copies = screen.getAllByText("Readable");
    expect(copies.filter((el) => !el.closest("[aria-hidden='true']"))).toHaveLength(1);
    fireEvent.focus(container.firstElementChild as HTMLElement);
    expect(container.firstElementChild).toHaveAttribute("data-state", "apart");
  });
  it("renders on the server", () => {
    expect(renderToString(<SlicedText>Server</SlicedText>)).toContain("polygon(");
  });
});
