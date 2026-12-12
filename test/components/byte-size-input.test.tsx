import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ByteSizeInput, formatByteSize, parseByteSize } from "../../src/components/byte-size-input";

const GiB = 1024 ** 3;

describe("ByteSizeInput", () => {
  it("parses typed units, tidies on commit and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<ByteSizeInput ref={ref} className="mt-4" defaultValue={512 * 1024 ** 2} onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    const input = screen.getByLabelText("Size");
    expect(input).toHaveValue("512");
    expect(screen.getByLabelText("Unit")).toHaveValue("M");
    fireEvent.change(input, { target: { value: "2048" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith(2 * GiB);
    expect(input).toHaveValue("2");
    expect(screen.getByLabelText("Unit")).toHaveValue("G");
  });

  it("flags values over max and offers Use max (a11y)", () => {
    render(<ByteSizeInput defaultValue={GiB} max={2 * GiB} />);
    const input = screen.getByLabelText("Size");
    fireEvent.change(input, { target: { value: "3 GB" } });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Max is 2 GiB")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Use max" }));
    expect(input).toHaveValue("2");
  });

  it("parses, formats and renders on the server", () => {
    expect(parseByteSize("1.5 GB")).toBe(1.5 * GiB);
    expect(parseByteSize("250 mb", 1000)).toBe(250_000_000);
    expect(parseByteSize("lots")).toBeNull();
    expect(formatByteSize(1536, 1024)).toBe("1.5 KiB");
    expect(renderToString(<ByteSizeInput defaultValue={GiB} />)).toContain("1,073,741,824 bytes");
  });
});
