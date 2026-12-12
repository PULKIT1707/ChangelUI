import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SlugInput, slugify } from "../../src/components/slug-input";

describe("SlugInput", () => {
  it("follows the title, forwards the ref and unlinks on edit", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    const { rerender } = render(<SlugInput ref={ref} className="mt-4" source="Hello World" onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    const input = screen.getByLabelText("URL");
    expect(input).toHaveValue("hello-world");
    rerender(<SlugInput ref={ref} source="Hello World again" onValueChange={onValueChange} />);
    expect(onValueChange).toHaveBeenLastCalledWith("hello-world-again");
    fireEvent.change(input, { target: { value: "My Post" } });
    expect(input).toHaveValue("my-post");
    expect(screen.getByRole("button", { name: "Sync with title" })).toHaveAttribute("aria-pressed", "false");
  });

  it("describes the field with a status region (a11y)", () => {
    render(<SlugInput source="" defaultValue="" />);
    expect(screen.getByLabelText("URL")).toHaveAttribute("aria-describedby", screen.getByRole("status").id);
  });

  it("slugifies and renders on the server", () => {
    expect(slugify("Crème Brûlée & Co's Guide!")).toBe("creme-brulee-and-cos-guide");
    expect(renderToString(<SlugInput source="Launch day" prefix="acme.com/" />)).toContain("launch-day");
  });
});
