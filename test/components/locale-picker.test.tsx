import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { describeLocale, LocalePicker } from "../../src/components/locale-picker";

const locales = ["en-US", "de-DE", "ja-JP"];

describe("LocalePicker", () => {
  it("forwards the ref, merges className and names locales natively", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<LocalePicker ref={ref} locales={locales} className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(describeLocale("de-DE").nativeName).toContain("Deutsch");
  });

  it("filters and selects with the keyboard (a11y)", () => {
    const onValueChange = vi.fn();
    render(<LocalePicker locales={locales} onValueChange={onValueChange} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "german" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("de-DE");
    expect(screen.getByRole("option")).toHaveAttribute("aria-selected", "true");
  });

  it("renders on the server", () => {
    expect(renderToString(<LocalePicker locales={locales} />)).toContain("listbox");
  });
});
