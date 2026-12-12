import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { GlowInput } from "../../src/components/glow-input";

describe("GlowInput", () => {
  it("forwards the ref to the input and merges className", () => {
    const ref = createRef<HTMLInputElement>();
    render(<GlowInput ref={ref} aria-label="Search" className="mt-4" />);
    const input = screen.getByRole("textbox", { name: "Search" });
    expect(ref.current).toBe(input);
    expect(input.className).toContain("mt-4");
  });

  it("glows on focus and submits on Enter", () => {
    const onSubmitValue = vi.fn();
    const { container } = render(<GlowInput aria-label="Search" defaultValue="charts" onSubmitValue={onSubmitValue} />);
    const input = screen.getByRole("textbox");
    fireEvent.focus(input);
    expect(container.firstElementChild).toHaveAttribute("data-state", "focused");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSubmitValue).toHaveBeenCalledWith("charts");
    fireEvent.blur(input);
    expect(container.firstElementChild).toHaveAttribute("data-state", "idle");
  });

  it("marks invalid fields (a11y)", () => {
    render(<GlowInput aria-label="Email" invalid />);
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute("aria-invalid", "true");
  });

  it("renders on the server", () => {
    expect(renderToString(<GlowInput aria-label="Server" />)).toContain("Server");
  });
});
