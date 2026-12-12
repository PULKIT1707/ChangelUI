import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PinPad } from "../../src/components/pin-pad";

describe("PinPad", () => {
  it("collects digits, rejects and clears, then accepts", async () => {
    const ref = createRef<HTMLDivElement>();
    const onComplete = vi.fn((pin: string) => pin === "1234");
    render(<PinPad ref={ref} className="mt-4" onComplete={onComplete} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("group", { name: "Enter PIN" })).toBeInTheDocument();
    for (const d of ["1", "2", "3", "9"]) fireEvent.click(screen.getByRole("button", { name: d }));
    expect(onComplete).toHaveBeenCalledWith("1239");
    await waitFor(() => expect(screen.getByText("Wrong PIN. Try again.")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole("button", { name: "Delete last digit" })).toBeDisabled());
    const one = screen.getByRole("button", { name: "1" });
    one.focus();
    for (const key of ["1", "2", "9", "Backspace", "3", "4"]) fireEvent.keyDown(one, { key });
    expect(onComplete).toHaveBeenLastCalledWith("1234");
    await waitFor(() => expect(screen.getByText("Unlocked")).toBeInTheDocument());
  });
  it("announces progress (a11y)", () => {
    render(<PinPad length={6} />);
    fireEvent.click(screen.getByRole("button", { name: "5" }));
    expect(screen.getByText("1 of 6 digits entered")).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<PinPad scramble />)).toContain("0 of 4 digits entered");
  });
});
