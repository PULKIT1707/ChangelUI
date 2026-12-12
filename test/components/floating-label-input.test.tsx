import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FloatingLabelInput } from "../../src/components/floating-label-input";

describe("FloatingLabelInput", () => {
  it("labels the input, links the error and forwards the ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(<FloatingLabelInput ref={ref} label="Email" error="Enter a valid email" className="x" />);
    const input = screen.getByLabelText("Email");
    expect(ref.current).toBe(input);
    expect(input.className).toContain("x");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter a valid email");
  });
  it("clears the value and calls onChange", () => {
    const onChange = vi.fn();
    const onClear = vi.fn();
    render(<FloatingLabelInput label="Search" clearable defaultValue="shoes" onChange={onChange} onClear={onClear} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByLabelText("Search")).toHaveValue("");
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalled();
  });
  it("renders on the server", () => {
    expect(renderToString(<FloatingLabelInput label="Name" />)).toContain("Name");
  });
});
